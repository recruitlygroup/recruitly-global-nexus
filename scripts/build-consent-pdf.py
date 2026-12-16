"""Builds public/documents/Recruitly-Group-Candidate-Data-Consent-Form.pdf (fillable, printable).
Run: python3 scripts/build-consent-pdf.py   (needs reportlab). Edit the text below and re-run to update the form."""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Flowable, KeepTogether, Table, TableStyle

OUT = "public/documents/Recruitly-Group-Candidate-Data-Consent-Form.pdf"
VERSION = "Version 16 December 2026"
NAVY = colors.HexColor("#1e3a8a")
W = A4[0] - 36 * mm

base = ParagraphStyle("b", fontName="Helvetica", fontSize=9.6, leading=13.2, spaceAfter=4)
h1 = ParagraphStyle("h1", parent=base, fontName="Helvetica-Bold", fontSize=18, leading=22, textColor=NAVY, spaceAfter=4)
h2 = ParagraphStyle("h2", parent=base, fontName="Helvetica-Bold", fontSize=12, leading=15, textColor=NAVY, spaceBefore=10, spaceAfter=5)
bul = ParagraphStyle("bul", parent=base, leftIndent=12, bulletIndent=2, spaceAfter=2.5)
small = ParagraphStyle("s", parent=base, fontSize=8.3, leading=11, textColor=colors.HexColor("#444444"))
lbl = ParagraphStyle("l", parent=base, fontSize=9.6, leading=12)

_n = [0]
def uid(p):
    _n[0] += 1
    return f"{p}_{_n[0]}"

class Check(Flowable):
    def __init__(self, label, indent=0):
        super().__init__(); self.label, self.indent = label, indent; self.height = 15; self.width = W
    def wrap(self, aw, ah): return (aw, self.height)
    def draw(self):
        c = self.canv
        c.acroForm.checkbox(name=uid("chk"), x=self.indent, y=1.5, size=11, buttonStyle="check", borderWidth=1,
                            borderColor=NAVY, fillColor=colors.white, textColor=NAVY, forceBorder=True, relative=True)
        c.setFont("Helvetica", 9.6); c.drawString(self.indent + 17, 4, self.label)

class Field(Flowable):
    def __init__(self, label, lw=170, height=19):
        super().__init__(); self.label, self.lw, self.height = label, lw, height; self.width = W
    def wrap(self, aw, ah): return (aw, self.height + 3)
    def draw(self):
        c = self.canv
        c.setFont("Helvetica", 9.6); c.drawString(0, 6, self.label)
        c.acroForm.textfield(name=uid("txt"), x=self.lw, y=1, width=W - self.lw, height=self.height - 2, fontSize=10,
                             borderWidth=0.8, borderColor=colors.HexColor("#777777"), fillColor=colors.white,
                             textColor=colors.black, forceBorder=True, relative=True)

def P(t, s=base): return Paragraph(t, s)
def B(t): return Paragraph(t, bul, bulletText="•")
def YN(): return [Check("Yes"), Check("No")]

story = []
story += [P("Candidate data consent form", h1),
          P("Recruitly Group asks for your permission to use your personal data for your application and, only if you agree, to show it to our clients and on our social media. Read each section and tick your choices. You can say no to any optional consent (B, C and D) and still continue your application. You can fill this form on a phone or computer, or print it, sign it and send us a photo or scan.", base)]

story += [P("1. About you and your programme", h2)]
for l in ["Full name (as in passport)", "Date of birth", "Phone / WhatsApp", "Email", "Country and city", "Date"]:
    story.append(Field(l))
story += [Spacer(1, 4), P("Tick the category that applies to you. If more than one applies, tick each.")]
story += [Check("Ausbildung in Germany (vocational training)"),
          Check("Internship programme. Country or programme:"), Field("", lw=18),
          Check("Employment, work visa. Country:"), Field("", lw=18),
          Check("Study abroad, student visa. Country and course:"), Field("", lw=18),
          Check("Other:"), Field("", lw=18)]

story += [P("2. The data we collect", h2), P("Depending on your category, we collect and keep:")]
for t in ["Your contact and personal details, such as name, date of birth, address, phone, email and nationality.",
          "Your CV, cover letter and application forms.",
          "Your photo and your introduction video.",
          "Your educational documents: school and college certificates, transcripts, degrees, and any licence or registration.",
          "Your language certificates and test results.",
          "Work and internship references and experience letters.",
          "Your passport and identity documents, and visa-related documents where your programme needs them.",
          "Records of your recruitment: application, document check, interviews, feedback and the offer.",
          "Anything else you send us for your application, such as messages and forms."]:
    story.append(B(t))
story.append(P("We ask only for what your programme needs. Where a document is not needed, we will not ask for it."))

story += [P("3. Your consents", h2),
          P("Consent A is needed to process your application. Consents B, C and D are optional. Saying no to B, C or D will not stop your application. Tick Yes or No for each.")]
story += [KeepTogether([P("<b>A. Processing my application (needed to apply).</b> I agree that Recruitly Group may collect, store and use the data listed in section 2 to process my application, check my documents and communicate with me."), *YN()]), Spacer(1, 4)]
story += [KeepTogether([P("<b>B. Sharing my profile with clients and partners.</b> I agree that Recruitly Group may share my CV, educational documents, language certificates, video and related application data with employers, host organisations, institutions, partner agencies and other clients it works with, in the category I ticked above. This includes sharing by email, secure links and WhatsApp, including in WhatsApp groups and messages with clients."), *YN()]), Spacer(1, 4)]
story += [KeepTogether([P("<b>C. Publishing my video, photo and name.</b> I agree that Recruitly Group may publish my introduction video, my photo and my first name on its website, YouTube, Facebook, Instagram, TikTok, LinkedIn and similar channels, to introduce me to clients and to show how candidates are recruited. I choose what may show:"),
          Check("First name"), Check("Age"), Check("Country or city"), Check("Language level, course or profession"), Check("Photo"), Check("Video"), *YN()]), Spacer(1, 4)]
story += [KeepTogether([P("<b>D. Showing that I was recruited through a proper process.</b> I agree that Recruitly Group may keep a record of the steps of my recruitment (application, document check, interview, offer, visa or admission steps) and may use that record, and my story or feedback if I give it, to show on social media, in marketing material and to clients and partners that it recruits candidates through a proper, documented process. Any story or feedback is published only in a form I have approved."), *YN()])]

story += [P("4. How we share and publish your data", h2)]
for t in ["<b>Sharing is limited to your programme.</b> We share your data only with clients and partners that relate to the category you ticked, for recruitment, selection, admission or visa purposes.",
          "<b>Recipients must keep it safe.</b> We ask each recipient to use your data only for recruitment, not to pass it on, and to delete it when they no longer need it.",
          "<b>WhatsApp and email.</b> Your CV and documents may be sent in private messages, secure links, email or WhatsApp groups with clients. Anyone who receives them in this way is told they are for recruitment only.",
          "<b>Never published.</b> We do not publish your phone number, email, home address, passport or citizenship details, full date of birth, or any identity document on a public channel.",
          "<b>Public posts.</b> A public post shows only what you ticked in consent C. We do not edit your video or photo to change what you say or how you look.",
          "<b>No sale of data.</b> Recruitly Group does not sell your personal data.",
          "<b>Where data is held.</b> Data may be stored and processed in Nepal, Bulgaria and the countries of the clients and partners you have agreed to share it with, including countries in the European Union where data-protection law, including the GDPR, applies.",
          "<b>How long we keep it.</b> We keep your data while your application is active and as long as needed for the purposes above and for our records of the recruitment process, and then delete or anonymise it."]:
    story.append(B(t))

story += [P("5. Your rights and how to withdraw", h2)]
for t in ["You may ask to see the data we hold about you, to correct it, or to ask us to delete it.",
          "You may withdraw any consent at any time, without giving a reason, by writing to info@recruitlygroup.com or by WhatsApp message to +977 974 320 8282, with your full name and the consent you withdraw.",
          "When you withdraw consent B, C or D, we stop using your data for that purpose, remove your video, photo and name from our own channels promptly, and ask the clients and partners who received your data to stop using it and delete it.",
          "Withdrawing does not undo what was lawfully done before you withdrew, and we cannot control copies that others have already saved from a public post, although we will ask them to remove them.",
          "Withdrawing B, C or D does not by itself end your application, unless the programme cannot continue without sharing your documents with the client concerned. We will tell you if that is the case.",
          "You may complain to the data-protection authority in your country if you think your data is misused."]:
    story.append(B(t))

sig = [P("6. Declaration and signature", h2), P("By signing, I confirm that:")]
for t in ["I have read this form, or it was read and explained to me in a language I understand.",
          "The information, documents, photos and video I give are true, are my own, and have not been changed or copied from someone else.",
          "Nobody has asked me to give false information or documents.",
          "My choices in section 3 are my own, I gave them freely, and I know I can change them at any time.",
          "I have kept or been given a copy of this form."]:
    sig.append(B(t))
sig += [Spacer(1, 3), Check("This form was explained to me in (language):"), Field("", lw=18), Spacer(1, 6),
        P("<b>Candidate</b>"), Field("Full name"), Field("Signature", height=30), Field("Date"), Spacer(1, 6),
        P("<b>Parent or legal guardian</b> (required if the candidate is under 18)"), Field("Full name and relationship"), Field("Signature", height=30), Field("Date"), Spacer(1, 6),
        P("<b>Recruitly Group (staff use)</b>"), Field("Staff name"), Field("Signature", height=30), Field("Date"), Check("Form stored in the candidate file")]
story.append(KeepTogether(sig[:7]))
story += sig[7:]

def footer(c, d):
    c.saveState(); c.setFont("Helvetica", 8); c.setFillColor(colors.HexColor("#555555"))
    c.drawString(18 * mm, 10 * mm, f"Recruitly Group  |  recruitlygroup.com  |  Candidate data consent form  |  {VERSION}")
    c.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Page {d.page}")
    c.setStrokeColor(NAVY); c.setLineWidth(1.4); c.line(18 * mm, A4[1] - 12 * mm, A4[0] - 18 * mm, A4[1] - 12 * mm)
    c.restoreState()

doc = BaseDocTemplate(OUT, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=18 * mm, bottomMargin=18 * mm,
                      title="Recruitly Group - Candidate data consent form", author="Recruitly Group")
doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(18 * mm, 18 * mm, W, A4[1] - 36 * mm, id="f", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)], onPage=footer)])
doc.build(story)
print("wrote", OUT)
