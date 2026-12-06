#!/usr/bin/env python3
"""Import the Italy research workbook into src/data/italy/*.json.

Usage:  python3 scripts/italy-import-xlsx.py path/to/Italy_Study_Programs.xlsx

Sheets used: "Deadlines " (calls), "Regional_Scholarship" (DSU/regional scholarships).
The Bachelors/Masters sheets are only used to build the university alias list; programmes themselves live in the database.
Status columns in the workbook are NOT imported: status is always computed from dates (the workbook status goes stale).
"""
import json, re, sys, unicodedata, datetime, collections
import openpyxl

SRC = sys.argv[1] if len(sys.argv) > 1 else "Italy_Study_Programs.xlsx"
OUT = "src/data/italy"
SCHOLARSHIP_YEAR = 2026  # the workbook lists day+month only; these are the 2026/27 DSU calls

wb = openpyxl.load_workbook(SRC, data_only=True)
sheet = lambda n: next(ws for ws in wb.worksheets if ws.title.strip() == n)

def strip_acc(s): return "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
def key(s):
    s = strip_acc(str(s)).lower().replace("&", " and ")
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"\bdell['`’]", " ", s)
    s = re.sub(r"[\"'`’]", "", s)
    s = re.sub(r"\b(universita|university|univesity|degli|studi|di|del|della|delle|dei|of|the)\b", " ", s)
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    syn = {"padua": "padova", "genoa": "genova", "florence": "firenze", "naples": "napoli", "turin": "torino", "milan": "milano", "rome": "roma", "venice": "venezia"}
    return " ".join(syn.get(w, w) for w in s.split())

CANON = {
 "padova": "University of Padua", "politecnico milano": "Politecnico di Milano", "aquila": "University of L'Aquila", "dellaquila": "University of L'Aquila",
 "genova": "University of Genoa", "firenze": "University of Florence", "torino": "University of Turin",
 "milano": "University of Milan", "milano bicocca": "University of Milano-Bicocca",
 "politecnico torino": "Polytechnic University of Turin", "polytechnic torino": "Polytechnic University of Turin",
 "sapienza": "Sapienza University of Rome", "roma la sapienza": "Sapienza University of Rome", "sapienza roma": "Sapienza University of Rome",
 "tor vergata": "Tor Vergata University of Rome", "roma tor vergata": "Tor Vergata University of Rome", "tor vergata roma": "Tor Vergata University of Rome",
 "foro italico": "Foro Italico University of Rome", "roma foro italico": "Foro Italico University of Rome", "foro italico roma": "Foro Italico University of Rome",
 "l aquila": "University of L'Aquila", "laquila": "University of L'Aquila",
 "bari aldo moro": "University of Bari Aldo Moro", "napoli federico ii": "University of Naples Federico II", "federico ii": "University of Naples Federico II",
 "napoli parthenope": "University of Naples Parthenope", "parthenope": "University of Naples Parthenope", "campania": "University of Campania Luigi Vanvitelli",
 "campania luigi vanvitelli": "University of Campania Luigi Vanvitelli", "eastern piedmont": "University of Eastern Piedmont",
 "marche polytechnic": "Marche Polytechnic University", "polytechnic marche": "Marche Polytechnic University", "bozen bolzano": "University of Bozen-Bolzano",
 "ca foscari venezia": "Ca' Foscari University of Venice", "ca foscari": "Ca' Foscari University of Venice", "ca foscari venice": "Ca' Foscari University of Venice",
 "dannunzio chieti and pescara": "D'Annunzio University of Chieti-Pescara", "d annunzio chieti and pescara": "D'Annunzio University of Chieti-Pescara", "d annunzio": "D'Annunzio University of Chieti-Pescara",
 "polytechnic bari": "Polytechnic University of Bari", "politecnico bari": "Polytechnic University of Bari", "bologna": "University of Bologna",
 "bologna forli campus": "University of Bologna", "bologna revenna campus": "University of Bologna", "bologna rimini campus": "University of Bologna",
 "milano bicocca limited": "University of Milano-Bicocca", "milano bicocca second": "University of Milano-Bicocca",
 "milan bicocca": "University of Milano-Bicocca", "milan university bicocca": "University of Milano-Bicocca", "milan university": "University of Milan",
 "tuscia": "University of Tuscia", "roma tre": "Roma Tre University", "cassino": "University of Cassino", "urbino": "University of Urbino",
 "palermo": "University of Palermo", "salento": "University of Salento", "del salento": "University of Salento",
}
def slugify(n): return re.sub(r"[^a-z0-9]+", "-", strip_acc(n).lower().replace("'", "")).strip("-")

registry = collections.OrderedDict()
def canonical(raw):
    k = key(raw)
    name = CANON.get(k)
    if name is None:
        name = re.sub(r"\s+", " ", re.sub(r"\(.*?\)", "", str(raw))).strip()
        if name.isupper() or name.islower(): name = name.title()
    nk = key(name)
    if nk not in registry: registry[nk] = {"name": name, "aliases": set()}
    if str(raw).strip() != registry[nk]["name"]: registry[nk]["aliases"].add(re.sub(r"\s+", " ", str(raw)).strip())
    return registry[nk]["name"]

ORD = re.compile(r"\b(1st|2nd|3rd|first|second|third|limited(?: programs?)?)\b(?:\s+call)?", re.I)
def split_name(raw):
    """'Politecnico di Milano 2nd Call (Architecture and Design)' -> ('Politecnico di Milano', '2nd Call (Architecture and Design)')."""
    raw = re.sub(r"\s+", " ", str(raw)).strip()
    paren = re.findall(r"\(([^)]*)\)", raw)
    base = re.sub(r"\(.*?\)", "", raw)
    ords = [m.group(0).strip() for m in ORD.finditer(base)]
    base = ORD.sub("", base).strip(" -")
    label = " ".join([*ords, *[f"({p})" if ords else p for p in paren]]).strip() or "Main call"
    label = {"Second": "Second Call", "2nd": "2nd Call", "Third": "Third Call", "3rd": "3rd Call", "Limited": "Limited programmes", "Limited Programs": "Limited programmes"}.get(label, label)
    return base.strip(), label

def txt(v):
    if v is None: return None
    if isinstance(v, (datetime.datetime, datetime.date)): return v.strftime("%-d %b %Y")
    v = str(v).strip(); return v or None
MON = {m: i for i, m in enumerate(["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"], start=1)}
TBA = re.compile(r"^(to be announced|tbc|not listed|not yet published)$", re.I)
def date_text(v):
    """Returns (iso, text, approx, note). Real dates win; "Aug 16, 2027 (Universitaly)" becomes an exact date with a note;
    "Late Jan 2027 (Expected)" stays text and gets an approximate YYYY-MM for sorting only; TBA/blank means nothing is published yet."""
    if isinstance(v, (datetime.datetime, datetime.date)): return v.strftime("%Y-%m-%d"), None, None, None
    t = txt(v)
    if not t or TBA.match(t): return None, None, None, None
    note = (re.search(r"\(([^)]*)\)", t) or [None, None])[1]
    m = re.match(r"^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})", t)
    if m and m.group(1).lower() in MON: return f"{m.group(3)}-{MON[m.group(1).lower()]:02d}-{int(m.group(2)):02d}", None, None, note
    m = re.search(r"([A-Za-z]{3})[a-z]*(?:/[A-Za-z]+)? (\d{4})", t)
    approx = f"{m.group(2)}-{MON[m.group(1).lower()]:02d}" if m and m.group(1).lower() in MON else None
    return None, t, approx, None

calls = []
for i, r in enumerate(sheet("Deadlines").iter_rows(min_row=2, values_only=True), start=2):
    if not r[0]: continue
    raw = str(r[0]).strip()
    base, label = split_name(raw)
    uni = canonical(base)
    level = "bachelor" if re.search(r"bachelor", raw, re.I) else None
    opens, opensText, opensApprox, _ = date_text(r[3])
    deadline, deadlineText, deadlineApprox, dnote = date_text(r[4])
    calls.append({
        "id": f"{slugify(uni)}-{slugify(label)}-{i}", "university": uni, "universitySlug": slugify(uni), "call": label, "level": level,
        "fee": txt(r[1]), "english": txt(r[2]), "opens": opens, "opensText": opensText, "opensApprox": opensApprox,
        "deadline": deadline, "deadlineText": deadlineText, "deadlineApprox": deadlineApprox, "deadlineNote": dnote,
        "cgpa": txt(r[6]), "intake": "2027/28", "source": "workbook",
    })

def day_month(v):
    v = txt(v)
    if not v or TBA.match(v): return None, None
    m = re.match(r"^(\d{1,2})\s+([A-Za-z]{3})", v)
    if m and m.group(2).lower() in MON: return f"{SCHOLARSHIP_YEAR}-{MON[m.group(2).lower()]:02d}-{int(m.group(1)):02d}", None
    return None, v
schol = []
for r in sheet("Regional_Scholarship").iter_rows(min_row=2, values_only=True):
    if not r[1]: continue
    uni = canonical(str(r[1]))
    body = txt(r[2]); body = None if body and TBA.match(body) else body
    docs = txt(r[4]); docs = None if docs and TBA.match(docs) else docs
    reqs = [l.strip() for l in (str(r[5]).splitlines() if r[5] else []) if l.strip() and not TBA.match(l.strip())]
    o, ot = day_month(r[6]); d, dt = day_month(r[8])
    schol.append({
        "id": f"{slugify(uni)}-dsu", "university": uni, "universitySlug": slugify(uni), "body": body,
        "portalListed": (txt(r[3]) or "").lower().startswith("available"), "docCategory": docs, "requirements": reqs,
        "opens": o, "opensText": ot, "deadline": d, "deadlineText": dt, "cycle": "2026/27", "source": "workbook",
    })

for sh, idx in (("Masters Program", 3), ("Bachelors Program", 2)):
    for r in sheet(sh).iter_rows(min_row=2, values_only=True):
        if r[idx]: canonical(str(r[idx]))

unis = [{"slug": slugify(v["name"]), "name": v["name"], "aliases": sorted(v["aliases"])} for v in registry.values()]
unis.sort(key=lambda u: u["name"])
for name, data in (("universities", unis), ("calls.base", calls), ("scholarships.base", schol)):
    with open(f"{OUT}/{name}.json", "w", encoding="utf-8") as f: json.dump(data, f, ensure_ascii=False, indent=1)
print(f"universities {len(unis)} | calls {len(calls)} | scholarships {len(schol)}")
