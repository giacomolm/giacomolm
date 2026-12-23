/**
 * Blog Worker. Static pages are served from ./dist by the assets binding; only
 * /api/* reaches this code (see `run_worker_first` in wrangler.jsonc).
 *
 *   GET  /api/votes/<post-slug>                          -> { up, down, mine }
 *   POST /api/votes/<post-slug>  { "vote": 1 | -1 | 0 }  -> { up, down, mine }
 *
 * A voter is a random id kept in an HttpOnly cookie, set on their first vote.
 * Each voter has at most one vote per post: posting 1 or -1 sets it, 0 clears it.
 */

type Vote = -1 | 0 | 1;
type Tally = { up: number; down: number; mine: Vote };

const VOTER_COOKIE = "voter";
const VOTER_MAX_AGE = 60 * 60 * 24 * 365 * 2; // two years
const SLUG_PATTERN =
  /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const TALLY_SQL = `
  SELECT
    COALESCE(SUM(value = 1), 0) AS up,
    COALESCE(SUM(value = -1), 0) AS down,
    COALESCE(MAX(CASE WHEN voter = ?2 THEN value END), 0) AS mine
  FROM votes
  WHERE slug = ?1`;

const UPSERT_SQL = `
  INSERT INTO votes (slug, voter, value) VALUES (?1, ?2, ?3)
  ON CONFLICT (slug, voter)
  DO UPDATE SET value = excluded.value, updated_at = datetime('now')`;

const DELETE_SQL = "DELETE FROM votes WHERE slug = ?1 AND voter = ?2";

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const match = /^\/api\/votes\/(.+?)\/?$/.exec(url.pathname);
    if (!match) return json({ error: "Not found" }, 404);

    const slug = match[1];
    if (slug.length > 200 || !SLUG_PATTERN.test(slug)) {
      return json({ error: "Invalid post" }, 400);
    }

    const voter = readVoter(request);

    if (request.method === "GET") {
      return json(await tally(env.DB, slug, voter));
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, {
        Allow: "GET, POST",
      });
    }

    // Votes only come from the blog's own pages. Requiring JSON also forces a
    // CORS preflight for cross-site fetches, which this Worker never approves.
    const origin = request.headers.get("Origin");
    if (origin !== null && origin !== url.origin) {
      return json({ error: "Forbidden" }, 403);
    }
    if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
      return json({ error: "Expected application/json" }, 415);
    }

    const vote = await readVote(request);
    if (vote === null) {
      return json({ error: "vote must be 1, -1 or 0" }, 400);
    }

    // Clearing a vote that was never cast: nothing to store, no cookie to set.
    if (vote === 0 && voter === null) {
      return json(await tally(env.DB, slug, null));
    }

    // Keep the table to real posts: the page must exist in the static build.
    if (!(await postExists(env, url, slug))) {
      return json({ error: "Unknown post" }, 404);
    }

    const id = voter ?? crypto.randomUUID();
    const write =
      vote === 0
        ? env.DB.prepare(DELETE_SQL).bind(slug, id)
        : env.DB.prepare(UPSERT_SQL).bind(slug, id, vote);
    const [, read] = await env.DB.batch<Tally>([
      write,
      env.DB.prepare(TALLY_SQL).bind(slug, id),
    ]);

    const headers: Record<string, string> = voter
      ? {}
      : { "Set-Cookie": voterCookie(id, url) };
    return json(toTally(read.results[0]), 200, headers);
  },
} satisfies ExportedHandler<Env>;

async function tally(
  db: D1Database,
  slug: string,
  voter: string | null
): Promise<Tally> {
  const row = await db.prepare(TALLY_SQL).bind(slug, voter).first<Tally>();
  return toTally(row);
}

function toTally(row: Tally | null | undefined): Tally {
  return {
    up: Number(row?.up ?? 0),
    down: Number(row?.down ?? 0),
    mine: (Number(row?.mine ?? 0) as Vote) || 0,
  };
}

async function postExists(env: Env, url: URL, slug: string): Promise<boolean> {
  const res = await env.ASSETS.fetch(new URL(`/posts/${slug}/`, url.origin), {
    method: "HEAD",
  });
  return res.ok;
}

async function readVote(request: Request): Promise<Vote | null> {
  try {
    const body = await request.json<{ vote?: unknown }>();
    const vote = body?.vote;
    return vote === 1 || vote === -1 || vote === 0 ? vote : null;
  } catch {
    return null;
  }
}

function readVoter(request: Request): string | null {
  const cookies = request.headers.get("Cookie") ?? "";
  for (const part of cookies.split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === VOTER_COOKIE && value && UUID_PATTERN.test(value)) {
      return value;
    }
  }
  return null;
}

function voterCookie(id: string, url: URL): string {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${VOTER_COOKIE}=${id}; Path=/api/; Max-Age=${VOTER_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`;
}

function json(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}
