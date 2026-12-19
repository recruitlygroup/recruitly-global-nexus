// Loads the bundled fonts in the browser. The files are served from our own site (nothing from Google), and only when a PDF is made.
import latinUrl from "@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff?url";
import latinBoldUrl from "@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff?url";
import devaUrl from "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff?url";
import devaBoldUrl from "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff?url";
import type { FontBytes } from "./types";

let cache: Promise<FontBytes> | null = null;
const get = async (u: string) => new Uint8Array(await (await fetch(u)).arrayBuffer());
export function loadFonts(): Promise<FontBytes> {
  cache ??= Promise.all([get(latinUrl), get(latinBoldUrl), get(devaUrl), get(devaBoldUrl)]).then(([latin, latinBold, deva, devaBold]) => ({ latin, latinBold, deva, devaBold }));
  return cache;
}
