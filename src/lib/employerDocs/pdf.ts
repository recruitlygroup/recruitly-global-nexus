// Small PDF writer for the Slovenia employer documents: A4, Noto Sans (Latin plus Latin Extended for Slovenian letters), automatic page breaks.
// Runs in the browser; fonts are passed in as bytes so tests can load them from node_modules.
import { PDFDocument, PDFFont, PDFPage, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { FontBytes } from "./types";

export const A4: [number, number] = [595.28, 841.89];
const INK = rgb(0.07, 0.09, 0.15), GREY = rgb(0.38, 0.4, 0.46), RULE = rgb(0.2, 0.2, 0.25);

interface Fonts { latin: PDFFont; latinBold: PDFFont; ext: PDFFont; extBold: PDFFont; latinSet: Set<number>; extSet: Set<number> }
export interface TextStyle { size?: number; bold?: boolean; grey?: boolean; indent?: number; after?: number; align?: "left" | "center" }

export class Writer {
  doc!: PDFDocument; f!: Fonts; page!: PDFPage; y = 0; pageNo = 0; footerText = ""; readonly M = 56;
  static async create(bytes: FontBytes, title: string, footerText: string): Promise<Writer> {
    const w = new Writer(); w.doc = await PDFDocument.create(); w.doc.registerFontkit(fontkit);
    const latin = await w.doc.embedFont(bytes.latin, { subset: true }), latinBold = await w.doc.embedFont(bytes.latinBold, { subset: true });
    const ext = await w.doc.embedFont(bytes.ext, { subset: true }), extBold = await w.doc.embedFont(bytes.extBold, { subset: true });
    w.f = { latin, latinBold, ext, extBold, latinSet: new Set(latin.getCharacterSet()), extSet: new Set(ext.getCharacterSet()) };
    w.doc.setTitle(title); w.doc.setCreator("Recruitly Group free employer documents tool"); w.doc.setProducer("pdf-lib");
    w.footerText = footerText; w.newPage(); return w;
  }
  get width() { return A4[0] - 2 * this.M; }
  newPage() { this.page = this.doc.addPage(A4); this.pageNo++; this.y = A4[1] - this.M; }

  /** Split text into runs so each character uses a font that has its glyph (Slovenian č š ž are in the extended set). */
  private runs(text: string, bold: boolean): { t: string; font: PDFFont }[] {
    const base = bold ? this.f.latinBold : this.f.latin, ext = bold ? this.f.extBold : this.f.ext; const out: { t: string; font: PDFFont }[] = [];
    for (const ch of text) {
      const cp = ch.codePointAt(0)!; const font = this.f.latinSet.has(cp) || !this.f.extSet.has(cp) ? base : ext;
      const last = out[out.length - 1]; if (last && last.font === font) last.t += ch; else out.push({ t: ch, font });
    }
    return out;
  }
  width_(text: string, size: number, bold: boolean) { return this.runs(text, bold).reduce((s, r) => s + r.font.widthOfTextAtSize(this.safe(r.font, r.t), size), 0); }
  /** Drop characters no font can draw instead of crashing (the form already restricts most input). */
  private safe(font: PDFFont, t: string) { const set = new Set(font.getCharacterSet()); return [...t].filter((c) => set.has(c.codePointAt(0)!) || c === " ").join(""); }
  private drawRuns(text: string, x: number, y: number, size: number, bold: boolean, color = INK) {
    let cx = x; for (const r of this.runs(text, bold)) { const s = this.safe(r.font, r.t); if (s) this.page.drawText(s, { x: cx, y, size, font: r.font, color }); cx += r.font.widthOfTextAtSize(s, size); }
  }
  wrap(text: string, size: number, bold: boolean, maxW: number): string[] {
    const lines: string[] = [];
    for (const para of text.split("\n")) {
      let cur = ""; for (const word of para.split(/\s+/).filter(Boolean)) { const test = cur ? `${cur} ${word}` : word; if (cur && this.width_(test, size, bold) > maxW) { lines.push(cur); cur = word; } else cur = test; }
      lines.push(cur);
    }
    return lines;
  }
  ensure(h: number) { if (this.y - h < this.M + 20) { this.newPage(); } }
  text(t: string, o: TextStyle = {}) {
    const size = o.size ?? 10.5, lead = size * 1.45, indent = o.indent ?? 0; const lines = this.wrap(t, size, !!o.bold, this.width - indent);
    for (const line of lines) {
      this.ensure(lead); const w = this.width_(line, size, !!o.bold); const x = o.align === "center" ? (A4[0] - w) / 2 : this.M + indent;
      this.drawRuns(line, x, this.y - size, size, !!o.bold, o.grey ? GREY : INK); this.y -= lead;
    }
    this.y -= o.after ?? 4;
  }
  gap(h: number) { this.y -= h; }
  rule() { this.ensure(10); this.page.drawLine({ start: { x: this.M, y: this.y }, end: { x: A4[0] - this.M, y: this.y }, thickness: 0.6, color: RULE }); this.y -= 8; }
  /** Slovenian paragraph followed by its English version in grey. */
  pair(sl: string, en: string, o: { bold?: boolean; indent?: number } = {}) { this.text(sl, { bold: o.bold, indent: o.indent, after: 1 }); this.text(en, { grey: true, size: 9.5, bold: o.bold, indent: o.indent, after: 6 }); }
  signature(label: string, sub: string, x: number, width = 200) {
    this.page.drawLine({ start: { x, y: this.y }, end: { x: x + width, y: this.y }, thickness: 0.7, color: RULE });
    this.drawRuns(label, x, this.y - 12, 9.5, false); this.drawRuns(sub, x, this.y - 24, 8.5, false, GREY);
  }
  async save(): Promise<Uint8Array> {
    const n = this.doc.getPageCount();
    this.doc.getPages().forEach((p, i) => { this.page = p; if (this.footerText) this.drawRuns(this.footerText, this.M, 26, 7.5, false, GREY); const t = `${i + 1} / ${n}`; this.drawRuns(t, A4[0] - this.M - this.width_(t, 7.5, false), 26, 7.5, false, GREY); });
    return this.doc.save();
  }
}
