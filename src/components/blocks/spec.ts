// Page content model. Every content page in the site is described by one PageSpec (see src/data/pages/*).
import type { IconName } from "./icons";

export interface Cta { label: string; to?: string; href?: string }
export interface FlowNode {
  title: string; body?: string; icon?: IconName;
  /** "decision" renders a question node; "end" a terminal node; "partner" is highlighted amber. */
  kind?: "step" | "decision" | "end" | "partner";
  tag?: string;
  /** Optional side path under the node, e.g. { label: "No", text: "Join a Rubisco training course" }. */
  branch?: { label: string; text: string };
}
export interface Step { title: string; body: string; tag?: string; icon?: IconName; bullets?: string[] }
export interface Partner { name: string; role: string; body: string; href: string; icon: IconName; points: string[] }

export interface PageSpec {
  seo: { title: string; description: string; /** Extra JSON-LD nodes (e.g. Service) emitted with the breadcrumb. */ schema?: object[] };
  hero: {
    eyebrow?: string; title: string; lead: string; primary: Cta; secondary?: Cta;
    journey?: { title?: string; steps: string[] };
  };
  notice?: { tone: "info" | "warning"; title: string; body: string };
  stats?: { value: string; label: string }[];
  intro?: { title: string; paragraphs: string[]; aside?: { title: string; items: string[] } };
  features?: { title: string; lead?: string; cols?: 2 | 3 | 4; items: { icon: IconName; title: string; body: string }[] };
  flow?: { title: string; lead?: string; nodes: FlowNode[] };
  partners?: { title: string; lead?: string; /** Show after the checklists and comparison instead of before the timeline (e.g. a sources list). */ last?: boolean; items: Partner[] };
  timeline?: { title: string; lead?: string; steps: Step[] };
  /** Items are plain text, or { label, body?, to } for a clickable guide link. */
  checklists?: { title: string; lead?: string; groups: { title: string; items: (string | { label: string; body?: string; to: string })[] }[] };
  comparison?: { title: string; lead?: string; /** Show straight after the intro instead of near the end. */ first?: boolean; columns: string[]; highlight?: number; rows: { label: string; cells: (string | boolean)[] }[] };
  /** Candidate introduction videos (YouTube ids). Empty items shows the emptyNote instead. Only add a video with the candidate's written consent. */
  videos?: { title: string; lead?: string; emptyNote: string; items: { id: string; title: string; caption?: string }[]; playlists?: { label: string; url: string }[] };
  /** Class enquiry form (saved to intent_leads, with a WhatsApp hand-off). */
  enquiry?: { title: string; lead?: string; course: string; options: string[]; levelLabel?: string; levels?: string[] };
  /** Nepal internship application form (inbound foreign students). */
  internForm?: { title: string; lead?: string };
  /** Host-organisation form for internship placements in Nepal. */
  hostForm?: { title: string; lead?: string };
  /** Paid application-support request form. */
  supportForm?: { title: string; lead?: string };
  apply?: boolean;
  employerCta?: boolean;
  /** Shows the shared hiring-request form (saved to the admin Hiring tab). */
  hiringForm?: { title: string; lead?: string; /** Preselects the target country. */ country?: string };
  faqs?: { title?: string; items: { q: string; a: string }[] };
  related?: { title: string; items: { label: string; body?: string; to: string }[] };
  closing?: { title: string; body: string; primary?: Cta };
}
