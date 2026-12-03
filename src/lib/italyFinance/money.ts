// Money helpers: all arithmetic in integer paisa/cents to avoid float drift.
export const toMinor = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100);
export const fromMinor = (m: number) => m / 100;
export const round2 = (n: number) => fromMinor(toMinor(n));

export const fmt = (n: number, d = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
  "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
function below1000(n: number): string {
  const p: string[] = [];
  if (n >= 100) { p.push(ONES[Math.floor(n / 100)] + " Hundred"); n %= 100; }
  if (n >= 20) { p.push(TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "")); }
  else if (n > 0) p.push(ONES[n]);
  return p.join(" ");
}
/** International-style words, matching the existing ward letters ("Four Million Six Hundred ..."). */
export function amountInWords(amount: number, paisaWord = "Paisa"): string {
  const minor = toMinor(amount);
  let whole = Math.floor(minor / 100); const paisa = minor % 100;
  if (whole === 0 && paisa === 0) return "Zero Only";
  const scales = [[1_000_000_000, "Billion"], [1_000_000, "Million"], [1_000, "Thousand"]] as const;
  const parts: string[] = [];
  for (const [v, name] of scales) { if (whole >= v) { parts.push(below1000(Math.floor(whole / v)) + " " + name); whole %= v; } }
  if (whole > 0) parts.push(below1000(whole));
  let out = parts.join(" ");
  if (paisa) out += (out ? " and " : "") + below1000(paisa) + " " + paisaWord;
  return out + " Only";
}
