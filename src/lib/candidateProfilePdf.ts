// One A4 page per candidate, built only from the published video card: no surname, passport, phone or birth date.
import { PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { TRADES } from "@/data/candidateVideos";
import { yearsLabel, type CandidateVideo } from "@/lib/candidateVideos";

const NAVY = rgb(0.04, 0.1, 0.18), GREY = rgb(0.4, 0.44, 0.5), BLUE = rgb(0.11, 0.31, 0.85), WHITE = rgb(1, 1, 1);

/** The built-in PDF fonts only cover Latin-1, so anything else is dropped. */
const clean = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim();

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const next = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && font.widthOfTextAtSize(next, size) <= width) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}

function link(doc: PDFDocument, page: PDFPage, url: string, x: number, y: number, w: number, h: number) {
  const ref = doc.context.register(doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [x, y, x + w, y + h], Border: [0, 0, 0], A: { Type: "Action", S: "URI", URI: PDFString.of(url) } }));
  const annots = page.node.lookup(PDFName.of("Annots"));
  if (annots) (annots as unknown as { push(r: unknown): void }).push(ref);
  else page.node.set(PDFName.of("Annots"), doc.context.obj([ref]));
}

export async function candidateProfilePdf(videos: CandidateVideo[], preparedFor = ""): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  doc.setTitle("Recruitly Group candidate profiles");

  for (const v of videos) {
    const page = doc.addPage([595, 842]);
    const text = (s: string, x: number, y: number, size: number, f = font, color = NAVY) => page.drawText(s, { x, y, size, font: f, color });
    page.drawRectangle({ x: 0, y: 752, width: 595, height: 90, color: NAVY });
    text("Recruitly Group", 48, 800, 20, bold, WHITE);
    text("Candidate profile", 48, 778, 11, font, WHITE);
    const company = clean(preparedFor).slice(0, 60);
    let y = 712;
    if (company) { text(`Prepared for ${company}`, 48, y, 11, font, GREY); y -= 34; }

    const trade = TRADES.find((t) => t.slug === v.trade);
    text(clean(v.first_name) || v.candidate_code, 48, y, 30, bold); y -= 24;
    text(`${trade?.singular ?? v.trade}  |  ID ${v.candidate_code}`, 48, y, 13, font, GREY); y -= 42;

    const skills = v.specialties.map((s) => trade?.specialties.find((x) => x.value === s)?.label ?? s.replace(/-/g, " ")).join(", ");
    for (const [label, value] of [["Experience", yearsLabel(v.experience_years)], ["Skills", skills], ["Status", v.availability === "available" ? "Available" : "Placed"]]) {
      if (!value) continue;
      text(label, 48, y, 10, bold, GREY);
      for (const line of wrap(clean(value), font, 13, 380)) { text(line, 165, y, 13); y -= 18; }
      y -= 12;
    }

    const url = `https://youtu.be/${v.youtube_id}`;
    y -= 30;
    page.drawRectangle({ x: 48, y: y - 12, width: 200, height: 38, color: BLUE });
    text("Watch skills video", 92, y + 2, 12, bold, WHITE);
    link(doc, page, url, 48, y - 12, 200, 38);
    text(url, 48, y - 32, 10, font, BLUE);
    link(doc, page, url, 48, y - 36, 200, 14);

    page.drawLine({ start: { x: 48, y: 150 }, end: { x: 547, y: 150 }, thickness: 0.5, color: GREY });
    text("To request this candidate, quote the ID above.", 48, 128, 11, bold);
    text("Khem Raj Adhikari, Recruitly Group", 48, 108, 11);
    text("info@recruitlygroup.com  |  +977 974 320 8282  |  www.recruitlygroup.com", 48, 92, 11);
    text("Offices: Sofia, Bulgaria and Kathmandu, Nepal. Visa decisions rest with immigration authorities.", 48, 66, 9, font, GREY);
  }
  return doc.save();
}
