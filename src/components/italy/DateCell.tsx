import { fmtApprox, fmtDate } from "@/lib/italyStatus";

/** Exact date if known; otherwise the researched text (marked "expected"); otherwise "Not announced". */
const DateCell = ({ exact, text, approx }: { exact: string | null; text: string | null; approx?: string | null }) =>
  exact ? <>{fmtDate(exact)}</>
  : text ? <span className="italic">{text.replace(/\s*\(Expected\)/i, "")} <span className="not-italic text-muted-foreground">(expected)</span></span>
  : approx ? <>{fmtApprox(approx)}</> : <span className="text-muted-foreground">Not announced</span>;
export default DateCell;
