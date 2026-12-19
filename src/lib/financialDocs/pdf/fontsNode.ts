// Test and script helper: reads the same font files from node_modules.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { FontBytes } from "./types";
const req = createRequire(import.meta.url);
const read = (pkg: string, file: string) => new Uint8Array(readFileSync(req.resolve(`${pkg}/files/${file}`)));
export function loadFontsNode(): FontBytes {
  return {
    latin: read("@fontsource/noto-sans", "noto-sans-latin-400-normal.woff"), latinBold: read("@fontsource/noto-sans", "noto-sans-latin-700-normal.woff"),
    deva: read("@fontsource/noto-sans-devanagari", "noto-sans-devanagari-devanagari-400-normal.woff"), devaBold: read("@fontsource/noto-sans-devanagari", "noto-sans-devanagari-devanagari-700-normal.woff"),
  };
}
