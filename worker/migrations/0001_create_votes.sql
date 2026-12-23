-- One row per (post, voter): a voter has at most one vote per post.
-- IF NOT EXISTS: safe to run even if the table was created from the dashboard.
CREATE TABLE IF NOT EXISTS votes (
  slug TEXT NOT NULL,
  voter TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (-1, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (slug, voter)
) WITHOUT ROWID;
