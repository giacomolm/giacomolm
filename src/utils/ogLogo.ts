import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * The site logo (GLM 22 monogram, dark tile) shown on the generated social
 * preview (OG) images. It is the same file as the favicon and header logo.
 */
export const LOGO_PATH = "public/favicon.svg";

/** Rasterised once at this width; cards show it at up to half that. */
const RASTER_SIZE = 640;

let dataUri: Promise<string> | undefined;

/** The logo as a PNG data URI, for <img> nodes in Satori. */
export function getLogoDataUri(): Promise<string> {
  dataUri ??= readFile(path.resolve(process.cwd(), LOGO_PATH))
    .then(svg =>
      sharp(svg, { density: 300 })
        .resize(RASTER_SIZE, RASTER_SIZE)
        .png()
        .toBuffer()
    )
    .then(png => `data:image/png;base64,${png.toString("base64")}`);
  return dataUri;
}

/** The logo tile as a Satori node; its rounded corners come with the image. */
export function logoNode(src: string, size: number) {
  return {
    type: "img",
    props: {
      src,
      width: size,
      height: size,
      style: { flexShrink: 0 },
    },
  };
}
