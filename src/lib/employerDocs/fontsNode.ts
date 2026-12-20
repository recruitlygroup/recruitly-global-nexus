// Test and script helper: reads the bundled font files from node_modules.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { FontBytes } from "./types";
const req = createRequire(import.meta.url);
const read = (file: string) => new Uint8Array(readFileSync(req.resolve(`@fontsource/noto-sans/files/${file}`)));
export function loadFontsNode(): FontBytes {
  return { latin: read("noto-sans-latin-400-normal.woff"), latinBold: read("noto-sans-latin-700-normal.woff"), ext: read("noto-sans-latin-ext-400-normal.woff"), extBold: read("noto-sans-latin-ext-700-normal.woff") };
}
