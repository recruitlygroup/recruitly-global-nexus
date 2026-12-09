import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { GUIDE_ROWS, formatFee, type GuideCountry, type GuideLevel } from "@/data/collegeGuide";

const WHATSAPP = "https://wa.me/9779743208282";
const norm = (s: string) => s.toLowerCase();

const CollegeGuide = () => {
  const [q, setQ] = useState("");
  const [country, setCountry] = useState<"" | GuideCountry>("");
  const [level, setLevel] = useState<"" | GuideLevel>("");

  useSEO({
    title: "College Guide: Fees and Programmes in Georgia, India, the UK, Ireland and New Zealand | Recruitly Group",
    description: "Search tuition fees, duration, intakes and application fees for universities in Georgia, India, the UK, Ireland and New Zealand. Free, updated each intake, with a counsellor on WhatsApp.",
    canonicalUrl: "https://www.recruitlygroup.com/college-guide",
  });

  const rows = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return GUIDE_ROWS.filter((r) => {
      if (country && r.country !== country) return false;
      if (level && r.level !== level) return false;
      const hay = norm(`${r.university} ${r.program} ${r.city ?? ""} ${r.country}`);
      return words.every((w) => hay.includes(w));
    });
  }, [q, country, level]);

  const field = "border border-border rounded-md px-3 py-2 bg-white text-sm";

  return (
    <div className="bg-background min-h-screen pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl md:text-4xl font-extrabold text-primary mb-2">College guide: Georgia, India, the UK, Ireland and New Zealand</h1>
        <p className="text-slate-600 max-w-3xl mb-6">
          Search programmes, tuition, duration and intakes. Fees are per year unless stated and change every intake, so a counsellor confirms the current figure before you pay anything. Seat availability for Nepali nationals also changes yearly.
        </p>

        <div className="flex flex-wrap gap-3 mb-4">
          <label className="relative flex-1 min-w-[220px]">
            <span className="sr-only">Search college or programme</span>
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a college or course, e.g. nursing, MBBS, Tbilisi" className={`${field} w-full pl-9`} />
          </label>
          <select aria-label="Country" value={country} onChange={(e) => setCountry(e.target.value as "" | GuideCountry)} className={field}>
            <option value="">All countries</option><option>Georgia</option><option>India</option><option>United Kingdom</option><option>Ireland</option><option>New Zealand</option>
          </select>
          <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value as "" | GuideLevel)} className={field}>
            <option value="">All levels</option><option>Bachelor's</option><option>Master's</option><option>PhD</option>
          </select>
        </div>

        <p className="text-sm text-slate-600 mb-3" aria-live="polite">{rows.length} {rows.length === 1 ? "programme" : "programmes"}</p>

        <div className="overflow-x-auto border border-border rounded-md bg-white">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr><th className="p-3">College</th><th className="p-3">Programme</th><th className="p-3">Level</th><th className="p-3">Duration</th><th className="p-3">Tuition</th><th className="p-3">Intakes</th><th className="p-3"><span className="sr-only">Ask</span></th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.country}-${r.university}-${r.program}-${r.level}-${i}`} className="border-t border-border align-top">
                  <td className="p-3"><span className="font-semibold">{r.university}</span><span className="block text-xs text-slate-600">{[r.city, r.country].filter(Boolean).join(", ")}</span></td>
                  <td className="p-3">{r.program}{r.note && <span className="block text-xs text-slate-600 mt-1">{r.note}{r.source && <> <a href={r.source} target="_blank" rel="noopener noreferrer" className="underline">Source</a></>}</span>}</td>
                  <td className="p-3 whitespace-nowrap">{r.level}</td>
                  <td className="p-3 whitespace-nowrap">{r.months ? `${r.months / 12} ${r.months === 12 ? "year" : "years"}` : "–"}</td>
                  <td className="p-3 whitespace-nowrap font-semibold">{formatFee(r)}</td>
                  <td className="p-3">{r.intakes ?? "On request"}</td>
                  <td className="p-3"><a href={`${WHATSAPP}?text=${encodeURIComponent(`Hi, I want details for ${r.program} at ${r.university}`)}`} target="_blank" rel="noopener noreferrer" className="inline-block bg-accent text-white font-bold px-3 py-1.5 rounded-md whitespace-nowrap">Ask us</a></td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-600">No match. Try a shorter search, or <a className="underline" href={WHATSAPP}>ask a counsellor on WhatsApp</a>.</td></tr>}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-600 mt-6">
          Not sure which to pick? <Link to="/wisescore" className="underline text-primary">Check your WiseScore</Link> or read our <Link to="/student-recruitment" className="underline text-primary">country guides</Link>.
        </p>
      </div>
    </div>
  );
};

export default CollegeGuide;
