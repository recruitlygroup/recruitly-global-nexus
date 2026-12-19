// Sign-ready bilingual PDF (Nepali page + English page) for one ward-office letter or declaration. Runs in the browser; nothing is uploaded.
// Fonts are passed in as bytes: the browser loads bundled files (fonts.browser.ts), tests read them from node_modules.
import "regenerator-runtime/runtime"; // fontkit's Indic shaper needs this global
import { PDFDocument, PDFFont, PDFPage, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { Block, FontBytes, TemplateVars, WardTemplate } from "./types";
import type { Lang } from "../types";

const A4: [number, number] = [595.28, 841.89];
const M = 54;
const DEVA = /[\u0900-\u097F\u200c\u200d]+/g;
const DOTS = "…………………………";

/** Replace {{key}} with a value; an empty or missing value becomes a dotted line to write on by hand. */
export function fill(text: string, scalars: Record<string, string>): string {
  return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k: string) => (scalars[k] && scalars[k].trim() ? scalars[k].trim() : DOTS));
}

export interface WardPdfOptions {
  template: WardTemplate;
  vars: { en: TemplateVars; ne: TemplateVars };
  /** Footer notes, per language. */
  footer: { en: string; ne: string };
  /** Words used on the page: "Ref. No.", "Date" etc. */
  labels: Record<Lang, { ref: string; date: string; to: string; name: string; photo: string; stamp: string; page: string }>;
}

class Cursor {
  constructor(public doc: PDFDocument, public page: PDFPage, public y: number) {}
}

interface Fonts { latin: PDFFont; latinBold: PDFFont; deva: PDFFont; devaBold: PDFFont }

/** Split a word into script runs so each run uses a font that has its glyphs. */
function runs(word: string): { text: string; deva: boolean }[] {
  const out: { text: string; deva: boolean }[] = []; let last = 0; let m: RegExpExecArray | null;
  DEVA.lastIndex = 0;
  while ((m = DEVA.exec(word))) {
    if (m.index > last) out.push({ text: word.slice(last, m.index), deva: false });
    out.push({ text: m[0], deva: true }); last = m.index + m[0].length;
  }
  if (last < word.length) out.push({ text: word.slice(last), deva: false });
  return out;
}

function widthOf(word: string, f: Fonts, size: number, bold: boolean): number {
  return runs(word).reduce((t, r) => t + (r.deva ? (bold ? f.devaBold : f.deva) : bold ? f.latinBold : f.latin).widthOfTextAtSize(r.text, size), 0);
}

function drawWord(page: PDFPage, word: string, x: number, y: number, f: Fonts, size: number, bold: boolean, color = rgb(0.07, 0.09, 0.15)) {
  let cx = x;
  for (const r of runs(word)) {
    const font = r.deva ? (bold ? f.devaBold : f.deva) : bold ? f.latinBold : f.latin;
    page.drawText(r.text, { x: cx, y, size, font, color });
    cx += font.widthOfTextAtSize(r.text, size);
  }
  return cx - x;
}

function wrap(text: string, f: Fonts, size: number, bold: boolean, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean); const lines: string[] = []; let cur = "";
  const space = f.latin.widthOfTextAtSize(" ", size);
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && widthOf(test, f, size, bold) + space * 0 > maxW) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawLines(c: Cursor, lines: string[], f: Fonts, size: number, bold: boolean, lead: number, x = M, align: "left" | "center" = "left") {
  for (const line of lines) {
    const w = widthOf(line, f, size, bold);
    const px = align === "center" ? (A4[0] - w) / 2 : x;
    // draw word by word so mixed-script lines keep spaces from the Latin font
    let cx = px;
    const space = f.latin.widthOfTextAtSize(" ", size);
    for (const word of line.split(/\s+/)) { cx += drawWord(c.page, word, cx, c.y, f, size, bold) + space; }
    c.y -= lead;
  }
}

function langPage(doc: PDFDocument, f: Fonts, o: WardPdfOptions, lang: Lang, pageNo: number, pages: number) {
  const page = doc.addPage(A4); const c = new Cursor(doc, page, A4[1] - M);
  const L = o.labels[lang]; const vars = o.vars[lang]; const t = o.template;
  const maxW = A4[0] - 2 * M;
  const V = (s: string) => fill(s, vars.scalars);
  const size = 11.5; const lead = size * 1.6;

  // Header: ward identity (the ward prints this on its own letterhead if it prefers; this keeps the page sign-ready on its own).
  const sc = vars.scalars;
  if (t.issuer === "ward") {
    const head = lang === "ne"
      ? `${sc["ward.municipality"] || DOTS} ${sc["ward.type"]}, वडा नं. ${sc["ward.no"] || DOTS}`
      : `${sc["ward.municipality"] || DOTS} ${sc["ward.type"]}, Ward No. ${sc["ward.no"] || DOTS}`;
    drawLines(c, [head], f, 14, true, 18, M, "center");
    drawLines(c, [`${sc["ward.district"] || DOTS}, ${sc["ward.province"] || DOTS}, ${lang === "ne" ? "नेपाल" : "Nepal"}`], f, 11, false, 22, M, "center");
  } else {
    drawLines(c, [`${sc["ward.municipality"] || DOTS} ${sc["ward.type"]}, ${lang === "ne" ? "वडा नं." : "Ward No."} ${sc["ward.no"] || DOTS}, ${sc["ward.district"] || DOTS}, ${lang === "ne" ? "नेपाल" : "Nepal"}`], f, 11, false, 22, M, "center");
  }
  const title = lang === "ne" ? t.title.ne ?? t.title.en : t.title.en;
  drawLines(c, [title], f, 16, true, 26, M, "center");
  if (t.issuer === "ward") drawLines(c, [`${L.ref}: ……………………        ${L.date}: ……………………`], f, 10.5, false, lead);
  else drawLines(c, [`${L.date}: ……………………`], f, 10.5, false, lead);
  c.y -= 4;
  drawLines(c, [`${L.to}`], f, size, true, lead);
  drawLines(c, wrap(sc["addressee"] || DOTS, f, size, false, maxW), f, size, false, lead);
  c.y -= 8;

  for (const b of t.body[lang]) {
    if ("if" in b && b.if && !(sc[b.if] || (vars.lists[b.if]?.length ?? 0) > 0)) continue;
    if ("p" in b) { drawLines(c, wrap(V(b.p), f, size, false, maxW), f, size, false, lead); c.y -= 5; }
    else {
      const items = vars.lists[b.list] ?? [];
      for (const it of items.length ? items : [DOTS]) {
        const ls = wrap(it, f, size, false, maxW - 16);
        c.page.drawText("•", { x: M + 4, y: c.y, size, font: f.latin });
        drawLines(c, ls, f, size, false, lead, M + 16);
      }
      c.y -= 5;
    }
  }

  // Photo boxes (relationship certificate): the family pastes passport-size photos here before printing.
  if (t.photoBoxes) {
    const n = Math.min(Math.max(vars.lists["family.lines"]?.length ?? 0, 1) + 1, 6);
    const w = 70; const h = 86; const gap = 14;
    if (c.y - h - 60 > 150) {
      c.y -= 6; const y0 = c.y - h;
      for (let i = 0; i < n; i++) {
        c.page.drawRectangle({ x: M + i * (w + gap), y: y0, width: w, height: h, borderColor: rgb(0.45, 0.45, 0.5), borderWidth: 0.8 });
        drawWord(c.page, L.photo, M + i * (w + gap) + 8, y0 + h / 2 - 3, f, 8, false, rgb(0.45, 0.45, 0.5));
      }
      c.y = y0 - 16;
    }
  }

  // Signature block
  c.y -= 18;
  for (const sg of t.signers) {
    const label = lang === "ne" ? sg.label.ne ?? sg.label.en : sg.label.en;
    drawLines(c, [`${L.name}: ${(sg.nameVar && sc[sg.nameVar]) || DOTS}`], f, size, false, lead);
    c.y -= 22;
    c.page.drawLine({ start: { x: M, y: c.y + 14 }, end: { x: M + 230, y: c.y + 14 }, thickness: 0.7, color: rgb(0.2, 0.2, 0.25) });
    drawLines(c, wrap(label, f, 10, false, 300), f, 10, false, 13);
    if (t.issuer === "ward") { drawWord(c.page, L.stamp, A4[0] - M - 100, c.y + 66, f, 9, false, rgb(0.45, 0.45, 0.5)); c.page.drawCircle({ x: A4[0] - M - 70, y: c.y + 18, size: 38, borderColor: rgb(0.7, 0.7, 0.75), borderWidth: 0.6 }); }
    c.y -= 10;
  }

  // Footer
  const foot = wrap(o.footer[lang], f, 8, false, maxW);
  let fy = M - 12;
  for (const line of foot.reverse()) { let cx = M; for (const w of line.split(/\s+/)) cx += drawWord(page, w, cx, fy, f, 8, false, rgb(0.4, 0.4, 0.45)) + f.latin.widthOfTextAtSize(" ", 8); fy += 10.5; }
  { let px = A4[0] - M - 48; for (const w of `${L.page} ${pageNo}/${pages}`.split(' ')) px += drawWord(page, w, px, M - 12, f, 8, false, rgb(0.4, 0.4, 0.45)) + 3; }
  return c.y;
}

export async function buildWardPdf(o: WardPdfOptions, bytes: FontBytes): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const f: Fonts = {
    latin: await doc.embedFont(bytes.latin, { subset: true }), latinBold: await doc.embedFont(bytes.latinBold, { subset: true }),
    deva: await doc.embedFont(bytes.deva, { subset: true }), devaBold: await doc.embedFont(bytes.devaBold, { subset: true }),
  };
  doc.setTitle(`${o.template.title.en} / ${o.template.title.ne ?? ""}`);
  doc.setCreator("Recruitly Group free financial documents tool"); doc.setProducer("pdf-lib");
  const ne = langPage(doc, f, o, "ne", 1, 2); const en = langPage(doc, f, o, "en", 2, 2);
  if (Math.min(ne, en) < 40) throw new Error("The letter does not fit on one page. Shorten the text.");
  return doc.save();
}
