"""Builds public/documents/Recruitly-Group-Employer-Introduction.pdf (one page, for German employers).
Facts only from the Meet our candidates page. Run: python3 scripts/build-employer-letter-pdf.py"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle

OUT = "public/documents/Recruitly-Group-Employer-Introduction.pdf"
NAVY = colors.HexColor("#1e3a8a"); LIGHT = colors.HexColor("#eef2ff"); GREY = colors.HexColor("#555555")
W = A4[0] - 36 * mm
b = ParagraphStyle("b", fontName="Helvetica", fontSize=9.6, leading=13, spaceAfter=4)
h1 = ParagraphStyle("h1", parent=b, fontName="Helvetica-Bold", fontSize=18, leading=22, textColor=NAVY, spaceAfter=3)
h2 = ParagraphStyle("h2", parent=b, fontName="Helvetica-Bold", fontSize=11.5, leading=14, textColor=NAVY, spaceBefore=7, spaceAfter=3)
bul = ParagraphStyle("bul", parent=b, leftIndent=11, bulletIndent=1, spaceAfter=2)
sm = ParagraphStyle("sm", parent=b, fontSize=8.2, leading=10.8, textColor=GREY)
cell = ParagraphStyle("c", parent=b, fontSize=9, leading=11.6, spaceAfter=0)
cb = ParagraphStyle("cb", parent=cell, fontName="Helvetica-Bold")
B = lambda t: Paragraph(t, bul, bulletText="•")

steps = [("1", "You send a short request", "Profession, number of trainees, start month, region and housing."),
         ("2", "Terms in writing", "We agree the terms with you before we send any profile."),
         ("3", "Profiles", "Each with a short German video, German CV and document status."),
         ("4", "Video interview", "We arrange it and prepare the candidate. You decide."),
         ("5", "Training contract", "You issue the Ausbildungsvertrag. The candidate uses it for the visa."),
         ("6", "Visa and arrival", "The candidate applies at the embassy. We help prepare the file and support the first weeks.")]
t = Table([[Paragraph(n, cb), [Paragraph(a, cb), Paragraph(c, cell)]] for n, a, c in steps], colWidths=[18, W - 18])
t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("ROWBACKGROUNDS", (0, 0), (-1, -1), [LIGHT, colors.white]),
                       ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3), ("LEFTPADDING", (0, 0), (-1, -1), 6)]))

story = [Paragraph("Ausbildung candidates from Nepal for your business", h1),
         Paragraph("Recruitly Group  |  Introduction for employers in Germany", sm), Spacer(1, 6),
         Paragraph("Hotels, restaurants and care providers can request profiles of motivated candidates with German at B1 or B2. You see the candidate speak German before you decide to interview. You make every hiring decision.", b),
         Paragraph("What you receive for each candidate", h2),
         B("A one-page profile: first name, age, German level with certificate and exam date, the profession and start month the candidate wants."),
         B("A short German introduction video, recorded with the candidate's written consent."),
         B("A German CV in tabular form, a short German application, school certificate and German language certificate."),
         B("A list of documents that are ready, and a plain list of anything still missing. We never state a level a candidate has not passed."),
         Paragraph("How it works", h2), t,
         Paragraph("Costs", h2),
         B("Candidates pay nothing for placement."),
         B("Our placement fee is <b>€1,200 per trainee</b>, invoiced only after the visa is issued, with no advance payment."),
         B("You also pay the trainee the normal training pay. We confirm all terms in writing before we send any profile."),
         Paragraph("Professions we start with", h2),
         Paragraph("Hotelfachmann/-frau, Restaurantfachmann/-frau, Koch/Köchin. Care professions are being added, so please ask.", b),
         Paragraph("Request profiles", h2),
         Paragraph("Send us the profession, number of trainees and start month. We reply with next steps and the terms in writing.", b),
         Paragraph("<b>Web:</b> recruitlygroup.com/employers/meet-our-candidates<br/><b>Email:</b> info@recruitlygroup.com<br/><b>WhatsApp:</b> +977 974 320 8282", b),
         Spacer(1, 4),
         Paragraph("The visa is the longest step and depends on the embassy and the candidate's documents. We give an honest estimate for each case and do not promise a start date we cannot control. Candidates are shown only with their consent, and we do not publish phone numbers or full surnames.", sm)]

def deco(c, d):
    c.saveState(); c.setStrokeColor(NAVY); c.setLineWidth(1.4); c.line(18 * mm, A4[1] - 11 * mm, A4[0] - 18 * mm, A4[1] - 11 * mm)
    c.setFont("Helvetica", 8); c.setFillColor(GREY); c.drawString(18 * mm, 9 * mm, "Recruitly Group  |  recruitlygroup.com  |  Version 16 December 2026"); c.restoreState()
doc = BaseDocTemplate(OUT, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm, title="Recruitly Group - Employer introduction", author="Recruitly Group")
doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(18 * mm, 16 * mm, W, A4[1] - 32 * mm, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)], onPage=deco)])
doc.build(story); print("wrote", OUT)
