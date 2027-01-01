import { Link } from "react-router-dom";

/** Each item disappears by itself after its closing day. */
const DEADLINES = [
  { closes: "2027-01-11", when: "8 – 11 January 2027", title: "Korea: embassy token registration", note: "Practise first with our free form.", to: "/korea-token-practice" },
  { closes: "2027-01-15", when: "Closes 15 January 2027", title: "Germany: Summer 2027", note: "General deadline at most public universities. Some courses close earlier.", to: "/blog/germany-summer-2027-uni-assist-tuition-free-reality/" },
  { closes: "2027-02-25", when: "12 January – 25 February 2027", title: "Politecnico di Milano: engineering master's", note: "Second call for September 2027 entry.", to: "/blog/polimi-september-2027-intake-guide/" },
  { closes: "2027-03-07", when: "7 January – 7 March 2027", title: "University of Padua: limited-places courses", note: "Call One for non-EU applicants living outside Italy. Check that your course is on this route.", to: "/blog/university-of-padua-2027-28-admission-guide/" },
  { closes: "2027-05-15", when: "1 January – 15 May 2027", title: "Klaipėda University, Lithuania", note: "September 2027 intake, applicants from Nepal.", to: "/blog/study-at-klaipeda-university-lithuania/" },
];

const DeadlineStrip = () => {
  // "en-CA" gives YYYY-MM-DD in the visitor's own time zone.
  const today = new Date().toLocaleDateString("en-CA");
  const open = DEADLINES.filter((d) => d.closes >= today);
  if (!open.length) return null;
  return (
    <section aria-labelledby="deadlines-heading" className="bg-white border border-accent/40 rounded-md p-6 md:p-8 space-y-4">
      <h2 id="deadlines-heading" className="text-2xl font-extrabold text-primary">Application deadlines coming up</h2>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {open.map((d) => (
          <li key={d.title}>
            <Link to={d.to} className="block h-full border border-border rounded-md p-4 hover:border-accent">
              <span className="block text-sm font-bold text-accent">{d.when}</span>
              <span className="block font-bold text-primary">{d.title}</span>
              <span className="block text-sm text-slate-600">{d.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500">Checked 1 January 2027. Confirm your course's own date on the university website.</p>
    </section>
  );
};

export default DeadlineStrip;
