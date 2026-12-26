import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Profile photo used on the About page and in the generated social preview
 * (OG) images. Pages import it as an asset; the OG endpoints read the file
 * directly, because Satori needs the raw bytes.
 */
export const PROFILE_PHOTO_PATH = "src/assets/images/giacomo-lamonaco.jpg";

let dataUri: Promise<string> | undefined;

/** The profile photo as a base64 data URI, for <img> nodes in Satori. */
export function getProfilePhotoDataUri(): Promise<string> {
  dataUri ??= readFile(path.resolve(process.cwd(), PROFILE_PHOTO_PATH)).then(
    buffer => `data:image/jpeg;base64,${buffer.toString("base64")}`
  );
  return dataUri;
}

/** A round, black-bordered avatar node matching the OG card frame. */
export function profilePhotoNode(src: string, size: number) {
  const border = 4;
  return {
    type: "div",
    props: {
      style: {
        display: "flex",
        flexShrink: 0,
        boxSizing: "border-box",
        width: size,
        height: size,
        border: `${border}px solid #000`,
        borderRadius: "9999px",
        overflow: "hidden",
      },
      children: {
        type: "img",
        props: {
          src,
          width: size - border * 2,
          height: size - border * 2,
          style: { objectFit: "cover" },
        },
      },
    },
  };
}
