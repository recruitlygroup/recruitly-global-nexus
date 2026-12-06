import { STATUS_LABEL, type StatusResult } from "@/lib/italyStatus";

const STYLE: Record<string, string> = {
  open: "bg-green-100 text-green-900 border-green-600", "closing-soon": "bg-orange-100 text-orange-900 border-orange-600", upcoming: "bg-blue-100 text-blue-900 border-blue-600",
  closed: "bg-slate-100 text-slate-700 border-slate-400", "deadline-set": "bg-amber-100 text-amber-900 border-amber-600", "not-announced": "bg-slate-50 text-slate-600 border-slate-300",
};

const StatusBadge = ({ r }: { r: StatusResult }) => {
  const live = r.status === "closing-soon" || r.status === "open" || r.status === "deadline-set";
  const extra = live ? (r.daysToDeadline === 0 ? "ends today" : r.daysToDeadline !== null ? `${r.daysToDeadline} day${r.daysToDeadline === 1 ? "" : "s"} left` : "")
    : r.status === "upcoming" && r.daysToOpen !== null ? `in ${r.daysToOpen} day${r.daysToOpen === 1 ? "" : "s"}` : "";
  return (
    <span className={`inline-flex flex-col rounded-md border px-2 py-1 text-xs font-semibold leading-tight ${STYLE[r.status]}`}>
      {STATUS_LABEL[r.status]}{extra && <span className="font-normal opacity-80">{extra}</span>}
    </span>
  );
};
export default StatusBadge;
