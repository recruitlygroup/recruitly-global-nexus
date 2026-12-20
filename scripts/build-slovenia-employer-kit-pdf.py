"""Builds public/documents/Recruitly-Group-Slovenia-Employer-Kit.pdf: the take-away twin of /employers/hire-in/slovenia/kit
(route comparison, the eight steps of the Nepal route, trades with a faster route, checklists, a fillable hiring brief, sources).
Facts are the ones verified on the web page (see src/data/pages/sloveniaEmployerKit.ts). Keep both in step, then re-run:
python3 scripts/build-slovenia-employer-kit-pdf.py   (needs reportlab)"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Flowable, Table, TableStyle, KeepTogether, PageBreak

OUT = "public/documents/Recruitly-Group-Slovenia-Employer-Kit.pdf"
VERSION = "Version 20 December 2026"
NAVY = colors.HexColor("#1e3a8a"); LIGHT = colors.HexColor("#eef2ff"); GREY = colors.HexColor("#555555"); AMBER = colors.HexColor("#fff7e0")
W = A4[0] - 32 * mm
WA = "+977 974 3208282"; MAIL = "info@recruitlygroup.com"; SITE = "www.recruitlygroup.com"

base = ParagraphStyle("b", fontName="Helvetica", fontSize=9.4, leading=13, spaceAfter=4)
cell = ParagraphStyle("c", parent=base, fontSize=8.8, leading=11.6, spaceAfter=0)
cellb = ParagraphStyle("cb", parent=cell, fontName="Helvetica-Bold")
hdr = ParagraphStyle("h", parent=base, fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=colors.white, spaceAfter=0)
h1 = ParagraphStyle("h1", parent=base, fontName="Helvetica-Bold", fontSize=22, leading=26, textColor=NAVY, spaceAfter=4)
h2 = ParagraphStyle("h2", parent=base, fontName="Helvetica-Bold", fontSize=13.5, leading=17, textColor=NAVY, spaceBefore=10, spaceAfter=5)
lead = ParagraphStyle("lead", parent=base, fontSize=10.5, leading=14.5)
bul = ParagraphStyle("bul", parent=base, leftIndent=12, bulletIndent=1, spaceAfter=2.5)
note = ParagraphStyle("n", parent=base, fontSize=8.3, leading=11, textColor=GREY)
cta = ParagraphStyle("cta", parent=base, fontName="Helvetica-Bold", fontSize=11, leading=15, textColor=colors.white, spaceAfter=0)
ctas = ParagraphStyle("ctas", parent=cta, fontName="Helvetica", fontSize=9.4, leading=13)

_n = [0]
def uid(p): _n[0] += 1; return f"{p}_{_n[0]}"
def P(t, s=base): return Paragraph(t, s)
def B(t): return Paragraph(t, bul, bulletText="•")

class Box(Flowable):
    def __init__(self): super().__init__(); self.width = 14; self.height = 14
    def wrap(self, aw, ah): return (14, 14)
    def draw(self):
        self.canv.acroForm.checkbox(name=uid("chk"), x=1, y=1, size=12, buttonStyle="check", borderWidth=1, borderColor=NAVY,
                                    fillColor=colors.white, textColor=NAVY, forceBorder=True, relative=True)

class Field(Flowable):
    def __init__(self, label, lw=120, w=W):
        super().__init__(); self.label, self.lw, self.w = label, lw, w; self.width = w; self.height = 21
    def wrap(self, aw, ah): return (self.w, 23)
    def draw(self):
        c = self.canv; c.setFont("Helvetica", 9); c.drawString(0, 7, self.label)
        c.acroForm.textfield(name=uid("txt"), x=self.lw, y=1, width=self.w - self.lw, height=18, fontSize=9.5, borderWidth=0.8,
                             borderColor=colors.HexColor("#777777"), fillColor=colors.white, textColor=colors.black, forceBorder=True, relative=True)

def banner(title, body, bg=NAVY):
    dark = ParagraphStyle("ad", parent=cta, textColor=colors.HexColor("#7a4b00"))
    t = Table([[P(title, cta if bg == NAVY else dark)], [P(body, ctas if bg == NAVY else base)]], colWidths=[W])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), bg), ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                           ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
    return t

def cta_block(extra=""):
    body = (f"WhatsApp <b>{WA}</b> &nbsp;·&nbsp; Email <b>{MAIL}</b> &nbsp;·&nbsp; <b>{SITE}/employers/hire-in/slovenia/kit</b>. "
            "Send your brief and we reply with a plan and an itemised written quote. Placement is free for workers, always. " + extra)
    return banner("Ready to hire for Slovenia? Talk to Recruitly Group", body)

def table(head, rows, widths, shade_first=True):
    data = [[P(h, hdr) for h in head]] + [[P(c, cellb if (i == 0 and shade_first) else cell) for i, c in enumerate(r)] for r in rows]
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), NAVY), ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#b9c2dc")), ("VALIGN", (0, 0), (-1, -1), "TOP"),
                           ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]), ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                           ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    return t

def checklist(title, items):
    data = [[P(title, hdr), ""]] + [[Box(), P(i, cell)] for i in items]
    t = Table(data, colWidths=[20, W - 20])
    t.setStyle(TableStyle([("SPAN", (0, 0), (1, 0)), ("BACKGROUND", (0, 0), (-1, 0), NAVY), ("GRID", (0, 1), (-1, -1), 0.4, colors.HexColor("#b9c2dc")),
                           ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 5), ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    return t

def footer(c, d):
    c.saveState(); c.setFont("Helvetica", 7.6); c.setFillColor(GREY)
    c.drawString(16 * mm, 9 * mm, f"Recruitly Group · Slovenia employer kit · {VERSION} · {MAIL} · WhatsApp {WA}")
    c.drawRightString(A4[0] - 16 * mm, 9 * mm, f"Page {d.page}")
    c.setStrokeColor(NAVY); c.setLineWidth(1.4); c.line(16 * mm, A4[1] - 11 * mm, A4[0] - 16 * mm, A4[1] - 11 * mm); c.restoreState()

doc = BaseDocTemplate(OUT, pagesize=A4, leftMargin=16 * mm, rightMargin=16 * mm, topMargin=17 * mm, bottomMargin=16 * mm,
                      title="Slovenia employer kit | Recruitly Group", author="Recruitly Group", subject="Hiring workers from Nepal and the EU for Slovenia")
doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(doc.leftMargin, doc.bottomMargin, W, A4[1] - doc.topMargin - doc.bottomMargin, id="f")], onPage=footer)])

s = []
# ---- Cover and summary ----
s += [P("Slovenia employer kit", h1), P("Hire workers from Nepal and the EU", ParagraphStyle("sub", parent=lead, textColor=NAVY, fontName="Helvetica-Bold")),
      Spacer(1, 3),
      P("A practical guide for Slovenian employers: which route fits your role, the permit steps, the trades that skip the labour market check, the 2026 minimum wage, documents, costs and mistakes to avoid. "
        "Recruitly Group has a registered recruitment agency in Sofia and a recruitment office in Kathmandu, so one partner covers sourcing, screening and preparation at both ends.", lead),
      Spacer(1, 4),
      banner("Verified on 20 December 2026. Rules change, so confirm before you file.",
             "Built from official Slovenian sources (listed on the last page). Where a figure comes from an older official page we say so and give its date; confirm those with your administrative unit (upravna enota) or the Employment Service of Slovenia. "
             "Recruitly Group is a recruitment partner, not a law firm. You remain responsible for your own employment and immigration filings.", AMBER),
      Spacer(1, 6)]
s += [table(["Key fact", "What the official sources say"], [
    ["Who needs a permit", "Citizens of countries outside the EU, the EEA and Switzerland need a single residence and work permit. It is issued by an administrative unit with the consent of the Employment Service of Slovenia."],
    ["Contract without permit", "An employment contract without a single permit is void, and the labour inspectorate can impose penalties."],
    ["Validity", "A first permit lasts for the length of the contract, up to 2 years. An extension can run for the length of the contract, up to 3 more years. Apply in due time."],
    ["Tied to the employer", "Consent is tied to a specific employer. Changing employer needs a written decision from the administrative unit after Employment Service consent."],
    ["Minimum wage 2026", "EUR 1,481.88 gross per month (a rise of 15.97% on 2025), published in the Official Gazette at the end of January 2026."],
    ["EU workers (incl. Bulgaria)", "No visa or work permit. They work on the same conditions as Slovenian citizens and register their residence within three months."],
], [38 * mm, W - 38 * mm]), Spacer(1, 8), cta_block()]

# ---- Route comparison ----
s += [PageBreak(), P("1. Which route fits your role?", h2),
      P("Many employers use both routes: EU workers for fast starts and Nepali workers for volume and skilled trades."),
      table(["", "Nepal (non-EU worker)", "Bulgaria or another EU country"], [
          ["Work authorisation", "Single residence and work permit, issued by the administrative unit with Employment Service consent", "None. EU citizens may work on the same conditions as Slovenian citizens"],
          ["Residence formalities", "Covered by the single permit", "Register residence at the administrative unit within three months of arrival"],
          ["Labour market check", "Yes for most roles (form PDM-KTD), unless the trade is on the exempt list", "Not applicable"],
          ["Tied to your company", "Yes. Changing employer needs a written decision after Employment Service consent", "No"],
          ["Your main tasks", "Labour market check, permit application, contract, social insurance registration", "Contract and social insurance registration"],
          ["What we do", "Source, screen and test in Nepal; candidate files and short videos; Nepal-side documents; travel coordination", "Source and screen in Bulgaria; candidate files and short videos; start-date coordination"],
          ["Best for", "Larger teams and skilled trades planned months ahead", "Faster starts and smaller batches"],
      ], [32 * mm, (W - 32 * mm) / 2, (W - 32 * mm) / 2]),
      Spacer(1, 4), P("More: hiring Bulgarian workers in Slovenia, <b>" + SITE + "/blog/hire-bulgarian-workers-slovenia</b>", note)]

# ---- Eight steps ----
steps = [
    ("Check your company is ready", "Before a decision on the permit the employer must have settled its tax liabilities and must not be barred from employing foreign nationals, including by an enforceable fine. Company activity thresholds, from the SPOT portal (page dated 10 March 2024, so confirm they still apply): a company registered for at least six months must have been in compulsory social insurance for at least six months and have received business income of at least EUR 10,000 in each of the last six months into a Slovenian account. A company registered for less than six months must have invested at least EUR 50,000 in the activity."),
    ("Define the role and the terms", "Write the job title, number of positions, duties, pay, hours, accommodation and contract length. Pay must be at least EUR 1,481.88 gross per month in 2026 and must follow any sector rules. Keep terms unchanged from offer to contract, because changes after selection are a common cause of delay."),
    ("Run the labour market check (PDM-KTD)", "For most roles the employer reports the vacancy to the Employment Service on form PDM-KTD, filed through the SPOT portal, so the Service can look for a suitable registered unemployed person. Trades on the exempt list skip this check. SPOT filing procedures were renewed in September 2026, so use the current portal screens. Do the check before you file the permit, or let the Service run it during the permit procedure."),
    ("Shortlist, interview and select", "We search Nepal, screen CVs, verify qualifications and documents and run trade tests for technical roles. You receive complete candidate files and short video demonstrations of real skills before you commit. Interviews can be online; we arrange the schedule and interpreters."),
    ("File the single permit", "The application goes to an administrative unit, filed by the worker or the employer, and the unit itself asks the Employment Service for consent. The first application can also be lodged at a Slovenian diplomatic or consular mission in the worker's country. Some applications can be filed electronically through SPOT. We prepare and check the documents so the file is complete the first time."),
    ("Nepal-side processing and travel", "While the permit is processed we handle the Nepal side: medical examination, police clearance, translations and legalisation where required, visa preparation and travel plans. A contract without a single permit is void, so workers never start work or travel before the permit is ready."),
    ("Arrival, registration and social insurance", "On arrival the worker registers their residence with the administrative unit. The employer must register the worker for compulsory social insurance within the legal deadline. If an employer fails to do so, the permit can be withdrawn."),
    ("Renewals and changes", "Extensions must be requested in due time before expiry. The permit is tied to the employer, so a change of employer needs a written decision after Employment Service consent. Diarise the expiry date and file early."),
]
s += [PageBreak(), P("2. The Nepal route in eight steps", h2),
      P("The exact documents and dates are set by your administrative unit. We work from your brief and confirm each step with you.")]
rows = [[P(f"<b>{i}</b>", cellb), P(f"<b>{t}</b><br/>{b}", cell)] for i, (t, b) in enumerate(steps, 1)]
st = Table(rows, colWidths=[9 * mm, W - 9 * mm])
st.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#b9c2dc")), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("BACKGROUND", (0, 0), (0, -1), LIGHT),
                        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5), ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
s += [st, Spacer(1, 6), P("Longer guides: how to hire Nepali workers for Slovenia, the recruitment timeline and the documents checklist at <b>" + SITE + "/blog</b> (search Slovenia).", note)]

# ---- Faster trades and what is changing ----
s += [PageBreak(), P("3. Trades with a faster route, and what is changing", h2),
      P("<b>Trades exempt from the labour market check.</b> The minister's order on occupations not tied to the labour market names welders (ISCO 7212), heavy truck and tractor drivers (8332), toolmakers (7222) and electricians (7411). "
        "The SPOT portal (page dated 10 March 2024) lists the full set of trades without the check: welder, heavy truck and tractor driver, toolmaker, turner, electrical installer, bricklayer, carpenter, cook, electromechanic, ICT sales specialist, software developer and analyst, and database and computer network specialist. For these roles the Employment Service gives consent without the check. "
        "<b>Validity:</b> the legal database shows the minister's order valid until 31 December 2026. We could not find a renewal for 2027 yet, so confirm its status before you plan around it."),
      P("<b>Draft amendment to the foreign-workers law (reported 12 December 2026).</b> The draft reportedly adds safeguards for agency employment, defines quotas for foreign workers and sets a six-month tie to the first employer with exceptions. "
        "It is a draft, not law, and unions are still negotiating. We will update this kit if it passes."),
      P("<b>Faster procedure for people already in Slovenia.</b> A separate order lets employers hire foreigners who already live lawfully in Slovenia on the basis of the certificate of application and Employment Service consent, in listed activities including construction, hospitality and tourism, agriculture and health and social care. It runs to 30 April 2027 and does not apply to workers still in Nepal."),
      P("<b>Seasonal work.</b> Permits for seasonal agricultural work last up to 90 days. A 2025 amendment (reported by the Slovenian press in March 2025) also introduced seasonal work for foreigners in tourism and hospitality, allowed only on the basis of an employment contract. We have not found the official conditions yet, so ask the Employment Service for the current rules."),
      Spacer(1, 4), P("4. Documents, pay and contract checklists", h2),
      P("Your administrative unit sets the final list for your role. Tick items as you prepare them and share the page with your HR team."), Spacer(1, 3)]
s += [KeepTogether([checklist("Employer and company", ["Company registration and proof of good standing", "Proof that tax and social contributions are settled", "Authorisation of the person signing for the company", "Job offer or employment contract: role, pay, hours, duration", "Proof of accommodation arrangements, if you provide housing", "Any sector approvals or licences your industry requires"])]), Spacer(1, 6),
      KeepTogether([checklist("Worker (prepared by us in Nepal)", ["Valid passport with enough validity left", "Passport photographs to specification", "Education and skill certificates", "Experience letters or proof of past work", "Police clearance certificate", "Medical examination result", "Driving licence or trade qualification for relevant roles", "Signed employment contract"])]), Spacer(1, 6),
      KeepTogether([checklist("Pay and conditions", ["Gross pay at or above EUR 1,481.88 per month (2026) and above any sector minimum", "Written contract with duties, hours and duration", "Workers pay no placement fee", "Safe working conditions and equal treatment", "Housing that meets the standard promised in the offer"])]), Spacer(1, 6),
      KeepTogether([checklist("Translation and legalisation", ["Foreign documents often need official translation", "Some need legalisation or an apostille", "Plan this early: it is a common cause of delay", "Use identical name spellings across all documents"])])]

# ---- Who does what, costs, mistakes ----
s += [Spacer(1, 8), P("5. Who does what", h2),
      table(["Task", "Recruitly Group", "You (the employer)"], [
          ["Sourcing and screening in Nepal or Bulgaria", "Yes", "Share your requirements"],
          ["Trade tests and candidate videos", "Yes", "Review the shortlist"],
          ["Interviews", "Schedule and interpreters", "Interview and select"],
          ["Nepal-side documents, medicals, police clearance", "Yes", "No"],
          ["Labour market check (PDM-KTD)", "Prepare the details with you", "File or authorise"],
          ["Single permit application", "Prepare and check documents", "File as the law requires (worker or employer)"],
          ["Employment contract and pay", "Review terms with you", "Issue and sign"],
          ["Accommodation", "Advise", "Provide if offered"],
          ["Social insurance registration", "Remind and check", "Register the worker"],
          ["Travel and arrival coordination", "Yes", "Welcome and onboard"],
      ], [66 * mm, (W - 66 * mm) / 2, (W - 66 * mm) / 2]),
      P("6. What to budget for", h2),
      P("We do not quote government fees from memory, because they change. The one fixed number in this kit is the 2026 minimum wage. Ask for a written, itemised quote covering each line below before you commit."),
      B("<b>Recruitment service fee:</b> sourcing, screening, interviews and coordination."),
      B("<b>Permit and government costs:</b> the single permit, visa and administrative fees in Slovenia, plus approvals required in Nepal."),
      B("<b>Medical and documentation:</b> health checks, police clearance, certificates, translations and legalisation."),
      B("<b>Travel and arrival:</b> air tickets, airport transfer and first transport to the workplace."),
      B("<b>Employment costs:</b> pay at or above the legal and sector minimum, social contributions, accommodation, meals if agreed and insurance."),
      KeepTogether([P("7. Mistakes that cost employers money", h2),
      B("Hiring through unverified agents who promise speed and deliver poor candidates or incomplete files."),
      B("Changing salary, duties or terms after the worker has been selected."),
      B("Starting work before the single permit is issued. The contract is void and penalties follow."),
      B("Forgetting to register the worker for social insurance on time, which can lead to withdrawal of the permit."),
      B("Using several middlemen, which adds hidden charges and unclear responsibility."),
      B("Starting too late. Begin four to six months before peak season where possible."),
      P("More: <b>" + SITE + "/blog/mistakes-employers-make-hiring-foreign-workers-slovenia</b>", note)])]

# ---- Hiring brief (fillable) ----
brief = [P("8. Your hiring brief (fill in and send)", h2), P(f"Fill in on screen or print, then email to <b>{MAIL}</b> or send the details by WhatsApp to <b>{WA}</b>. We reply with a plan and an itemised written quote."), Spacer(1, 4)]
for lab in ["Company name", "Contact person", "Email", "Phone / WhatsApp", "Town or region in Slovenia", "Role(s) needed", "Number of workers", "Target start date", "Pay offered (gross / month)", "Accommodation provided (yes / no)", "Preferred route (Nepal / EU / both)", "Anything we should know"]:
    brief.append(Field(lab, lw=150))
s += [Spacer(1, 6)] + brief + [Spacer(1, 8), cta_block("Prefer a call? Book one at " + SITE + "/schedule-a-call.")]

# ---- Sources ----
src = [P("9. Official sources (checked 20 December 2026)", h2)]
for t, u in [
    ("Slovenian government, employment and work of foreign nationals", "https://www.gov.si/en/topics/employment-and-work-of-foreign-nationals/"),
    ("Employment Service of Slovenia, single permit", "https://www.ess.gov.si/en/jobseekers/employment-of-non-eu-migrant-workers/work-in-slovenia/single-permit"),
    ("SPOT portal, employment of a foreign national (Slovenian)", "https://spot.gov.si/sl/poslovanje/zaposlovanje-in-delovno-razmerje/zaposlitev-in-delo-tujca"),
    ("Official Gazette 102/2025, faster-employment order (extended to 30 April 2027)", "https://www.uradni-list.si/glasilo-uradni-list-rs/vsebina/2025-01-3405/odredba-o-dolocitvi-dejavnosti-in-poklicev-v-katerih-se-lahko-tujci-hitreje-zaposlujejo"),
    ("Employment Service, living and working in Slovenia (EU/EEA citizens)", "https://www.ess.gov.si/en/jobseekers/work-in-europe-eures/living-and-working-in-slovenia"),
    ("KPMG flash alert 2026-050, 2026 minimum wage; WageIndicator for the Official Gazette date", "https://kpmg.com/xx/en/our-insights/gms-flash-alert/2026/flash-alert-2026-050.html"),
    ("STA news via Tax-Fin-Lex, draft amendment of 12 December 2026 (Slovenian)", "https://tax-fin-lex.si/home/Novica/38233"),
]:
    src.append(B(f"{t}<br/><font size=8 color='#1e3a8a'>{u}</font>"))
src += [Spacer(1, 6), P("This kit is general information for employers, not legal advice. Confirm requirements with the Employment Service of Slovenia or your administrative unit before filing. "
                      "Recruitly Group does not charge workers any placement fee.", note)]
s += [Spacer(1, 10), KeepTogether(src)]

doc.build(s)
print("wrote", OUT)
