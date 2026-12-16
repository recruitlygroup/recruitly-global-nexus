"""Builds public/documents/Recruitly-Group-Document-Checklist.pdf (fillable, printable): general documents for all
candidates, then extra documents section by section, then intro-video guidance. Edit the lists and re-run:
python3 scripts/build-documents-checklist-pdf.py   (needs reportlab)"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Flowable, Table, TableStyle, KeepTogether, PageBreak

OUT = "public/documents/Recruitly-Group-Document-Checklist.pdf"
VERSION = "Version 16 December 2026"
NAVY = colors.HexColor("#1e3a8a"); LIGHT = colors.HexColor("#eef2ff"); GREY = colors.HexColor("#555555")
W = A4[0] - 32 * mm

base = ParagraphStyle("b", fontName="Helvetica", fontSize=9, leading=12, spaceAfter=3)
cell = ParagraphStyle("c", parent=base, fontSize=8.8, leading=11.2, spaceAfter=0)
cellb = ParagraphStyle("cb", parent=cell, fontName="Helvetica-Bold")
hdr = ParagraphStyle("h", parent=base, fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=colors.white, spaceAfter=0)
h1 = ParagraphStyle("h1", parent=base, fontName="Helvetica-Bold", fontSize=19, leading=23, textColor=NAVY, spaceAfter=2)
h2 = ParagraphStyle("h2", parent=base, fontName="Helvetica-Bold", fontSize=12.5, leading=16, textColor=NAVY, spaceBefore=8, spaceAfter=4)
bul = ParagraphStyle("bul", parent=base, leftIndent=11, bulletIndent=1, spaceAfter=2)
note = ParagraphStyle("n", parent=base, fontSize=8.2, leading=10.8, textColor=GREY)

_n = [0]
def uid(p): _n[0] += 1; return f"{p}_{_n[0]}"

class Box(Flowable):
    def __init__(self): super().__init__(); self.width = 14; self.height = 14
    def wrap(self, aw, ah): return (14, 14)
    def draw(self):
        self.canv.acroForm.checkbox(name=uid("chk"), x=1, y=1, size=12, buttonStyle="check", borderWidth=1, borderColor=NAVY,
                                    fillColor=colors.white, textColor=NAVY, forceBorder=True, relative=True)

class Field(Flowable):
    def __init__(self, label, lw=95, w=W / 2 - 6):
        super().__init__(); self.label, self.lw, self.w = label, lw, w; self.width = w; self.height = 19
    def wrap(self, aw, ah): return (self.w, 21)
    def draw(self):
        c = self.canv; c.setFont("Helvetica", 8.8); c.drawString(0, 6, self.label)
        c.acroForm.textfield(name=uid("txt"), x=self.lw, y=1, width=self.w - self.lw, height=17, fontSize=9.5, borderWidth=0.8,
                             borderColor=colors.HexColor("#777777"), fillColor=colors.white, textColor=colors.black, forceBorder=True, relative=True)

def P(t, s=base): return Paragraph(t, s)
def B(t): return Paragraph(t, bul, bulletText="•")

def section(title, subtitle, rows, prefix):
    """rows: (document, details) or ('--', 'sub heading')"""
    data = [[P(title, hdr), "", "", P("Ready", hdr)]]
    styles = [("SPAN", (0, 0), (2, 0)), ("BACKGROUND", (0, 0), (-1, 0), NAVY), ("VALIGN", (0, 0), (-1, -1), "TOP"),
              ("GRID", (0, 1), (-1, -1), 0.4, colors.HexColor("#b9c2dc")), ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
              ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), ("ALIGN", (3, 0), (3, 0), "CENTER")]
    if subtitle:
        data.append([P(subtitle, note), "", "", ""]); styles += [("SPAN", (0, 1), (-1, 1)), ("BACKGROUND", (0, 1), (-1, 1), LIGHT)]
    n = 0
    for d, det in rows:
        r = len(data)
        if d == "--":
            data.append([P(det, cellb), "", "", ""]); styles += [("SPAN", (0, r), (-1, r)), ("BACKGROUND", (0, r), (-1, r), LIGHT)]
            continue
        n += 1
        data.append([P(f"{prefix}{n}", cellb), [P(d, cellb), P(det, cell)], "", Box()])
        styles += [("SPAN", (1, r), (2, r)), ("ALIGN", (3, r), (3, r), "CENTER"), ("VALIGN", (3, r), (3, r), "MIDDLE")]
    t = Table(data, colWidths=[30, W - 30 - 46 - 20, 20, 46], repeatRows=1)
    t.setStyle(TableStyle(styles)); return t

story = [P("Document checklist for candidates", h1),
         P("Recruitly Group  |  Internship, Ausbildung, employment and study programmes", note), Spacer(1, 6),
         Table([[Field("Candidate name"), Field("Programme")], [Field("Country"), Field("Date")]], colWidths=[W / 2, W / 2],
               style=TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 6)])), Spacer(1, 6),
         P("How to use this checklist", h2),
         B("Start with <b>Section A</b>. Every candidate needs these documents. Then complete the section for your programme (B to E)."),
         B("Scan or photograph each document in colour, flat, with all four corners visible and no shadows. The text must be readable."),
         B("Save each file as PDF or JPG with the checklist number in the name, for example <b>A1_Passport.pdf</b> and <b>A4_Citizenship.pdf</b>."),
         B("Citizenship certificates: front and back together in one file."),
         B("Keep the original documents safe and ready. An embassy, university or employer may ask to see them."),
         B("If a document is not ready, leave its box empty and write the date you expect it in our chat. We confirm exact requirements for your programme and country."),
         Spacer(1, 4)]

general = [
 ("Passport", "Valid for more than one year. Colour scan of the photo page, and the pages with any visas or stamps."),
 ("Digital photo", "Recent, your face clearly visible, plain light background, no filters, no cap or sunglasses."),
 ("CV", "Europass format if you have one. If not, a clear CV of one to two pages."),
 ("Candidate citizenship certificate", "Front and back."),
 ("Mother's and father's citizenship certificates", "Front and back of each, so two documents."),
 ("Digital signature", "Sign your name on plain white paper, take a clear photo or scan, and crop to the signature."),
 ("High school certificate (degree)", "Your +2 / Grade 12 certificate."),
 ("High school transcript", "Mark sheet for all years of high school."),
 ("Junior high school certificate and transcript", "Certificate and transcript from junior high."),
 ("Other supporting certificates", "Any training, skill, computer, language or volunteering certificate, or award, that supports your application."),
 ("Work experience letters (if you work now or have worked)", "Letter from each employer stating your role, dates and duties, signed and stamped."),
 ("Emirates ID (only if you are in the UAE now)", "Front and back."),
 ("Signed candidate data consent form", "Download from recruitlygroup.com/documents/Recruitly-Group-Candidate-Data-Consent-Form.pdf, tick your choices and sign."),
 ("Introduction video", "See the guidance on the last page. Workers and interns: show your work experience."),
]
story += [section("A. General documents (all candidates)", "Everyone needs these, whatever the programme.", general, "A"), Spacer(1, 8)]

story += [KeepTogether([section("B. Internship programmes (additional)", "Some programmes ask for more. We confirm the list for your programme and host.", [
 ("IELTS or PTE certificate", "The score report you took (IELTS or PTE). Colour scan of the full report."),
 ("Medium of instruction certificate", "Letter from your school or college stating that teaching was in English."),
 ("Two letters of recommendation", "From a teacher, supervisor or employer. Signed, dated and on the institution's letterhead."),
 ("Proof of current enrolment (if you are a student)", "College letter or student ID, and your current transcript."),
], "B"), Spacer(1, 8)])]

story += [KeepTogether([section("C. Ausbildung in Germany (additional)", "Collect part one before any employer asks. Part two is needed after an employer offers a training contract.", [
 ("--", "Part one: for your application"),
 ("German language certificate (B1 or B2)", "The certificate itself (Goethe, telc, ÖSD or similar), not only the result slip."),
 ("German CV and cover letter", "CV in tabular form and a short cover letter in German, in your own words."),
 ("--", "Part two: visa stage, after an employer offers a contract"),
 ("Training contract (Ausbildungsvertrag)", "Signed by the employer. It comes from the employer."),
 ("Visa application form and residence-law declaration", "Completed online and signed."),
 ("Biometric photo", "To the embassy's photo rules."),
 ("Proof of funds or sponsor declaration", "In the form the embassy accepts."),
 ("Health insurance plan", "For arrival in Germany."),
 ("Police clearance certificate", "Only when the embassy asks for it, because it can expire."),
], "C"), Spacer(1, 8)])]

story += [KeepTogether([section("D. Employment, work visa (additional)", "Requirements depend on the country and the employer. We confirm them when an employer is chosen.", [
 ("Experience letters for every previous employer", "Role, dates and duties, signed and stamped."),
 ("Skill, trade or training certificates", "Certificates, licences or registrations relevant to the role, such as a driving licence or trade test."),
 ("Work video", "Introduction and short clips of you doing your work. See the guidance on the last page."),
 ("Police clearance certificate and medical report", "Only when the employer or embassy asks for them."),
 ("Employment contract and visa forms", "When an employer makes an offer. We guide you through them."),
], "D"), Spacer(1, 8)])]

story += [KeepTogether([section("E. Study abroad, student visa (additional)", "Requirements differ by university and country. We confirm them for your case.", [
 ("English test (IELTS, PTE or the test your university accepts)", "Full colour scan of the score report."),
 ("Certificates and transcripts for every level you completed after high school", "Degree, diploma and transcripts, if any."),
 ("Statement of purpose", "Only if the university asks for one. Written in your own words."),
 ("Letters of recommendation", "One or two, only if the university asks. Signed, dated, on letterhead."),
 ("Offer letter from the university", "When you receive it."),
 ("Financial documents", "As the university and embassy require. We tell you which when you have an offer."),
], "E"), Spacer(1, 8)])]

story += [PageBreak(), P("Introduction video: guidance for workers and interns", h1),
          P("A short video lets clients and hosts see and hear you before they read your file. For workers and interns it is best if you also show your work experience in the video.", base),
          P("What to include", h2),
          B("<b>Introduction (20 to 30 seconds):</b> your name, age, where you are from, what you studied or work as, and which programme or job you want."),
          B("<b>Your work experience (30 to 60 seconds):</b> say where you worked or trained, for how long, and what you did. If you can, show it: a few short clips of you doing the work, such as serving a table, preparing food, working at a front desk, using tools or caring for a patient."),
          B("<b>Skills and language:</b> say your strengths and your English level, or German level for Ausbildung."),
          B("<b>Close:</b> thank the viewer."),
          P("How to record", h2),
          B("Hold the phone sideways. Keep it steady and the camera at eye level."),
          B("Use daylight on your face and a quiet place. A plain background is best."),
          B("Speak clearly in your own words. Do not read from a screen."),
          B("Total length: 1 to 2 minutes. Send us the original file, not a screen recording."),
          B("Say only true things. Do not show or say your phone number, address or passport details."),
          B("Sign the candidate data consent form before we publish or share your video."),
          P("Watch our sample videos on YouTube", h2),
          B("Internship intro video example (Mia Maria): https://www.youtube.com/watch?v=IQQ_2QUHDmQ"),
          B("Skilled workers: introduction and working videos: https://youtube.com/playlist?list=PL3gUph2UhRSK3Yn_5iaE4N9g1-GjG-rdC"),
          Spacer(1, 6),
          P("Send your documents and video on WhatsApp +977 974 320 8282 or to info@recruitlygroup.com. This checklist is general guidance. Requirements can change, and we confirm the exact list for your programme and country.", note)]

def deco(c, d):
    c.saveState(); c.setFont("Helvetica", 8); c.setFillColor(GREY)
    c.drawString(16 * mm, 9 * mm, f"Recruitly Group  |  recruitlygroup.com  |  Document checklist  |  {VERSION}")
    c.drawRightString(A4[0] - 16 * mm, 9 * mm, f"Page {d.page}")
    c.setStrokeColor(NAVY); c.setLineWidth(1.4); c.line(16 * mm, A4[1] - 11 * mm, A4[0] - 16 * mm, A4[1] - 11 * mm); c.restoreState()

doc = BaseDocTemplate(OUT, pagesize=A4, leftMargin=16 * mm, rightMargin=16 * mm, topMargin=16 * mm, bottomMargin=16 * mm,
                      title="Recruitly Group - Document checklist", author="Recruitly Group")
doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(16 * mm, 16 * mm, W, A4[1] - 32 * mm, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)], onPage=deco)])
doc.build(story); print("wrote", OUT)
