// Loads the bundled fonts in the browser from our own site (nothing from Google), only when a PDF is made.
import latinUrl from "@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff?url";
import latinBoldUrl from "@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff?url";
import extUrl from "@fontsource/noto-sans/files/noto-sans-latin-ext-400-normal.woff?url";
import extBoldUrl from "@fontsource/noto-sans/files/noto-sans-latin-ext-700-normal.woff?url";
import type { FontBytes } from "./types";

let cache: Promise<FontBytes> | null = null;
const get = async (u: string) => new Uint8Array(await (await fetch(u)).arrayBuffer());
export function loadFonts(): Promise<FontBytes> {
  cache ??= Promise.all([get(latinUrl), get(latinBoldUrl), get(extUrl), get(extBoldUrl)]).then(([latin, latinBold, ext, extBold]) => ({ latin, latinBold, ext, extBold }));
  return cache;
}
