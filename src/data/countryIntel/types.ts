// Verified study-destination data (one file per country). Only facts read from an official university or government
// page belong here; every item carries its source URL and the date we checked it. Unknown = null, never a guess.
export interface IntakeWindow {
  label: string;                 // "Fall intake"
  kind: "window" | "deadline" | "rolling";
  /** Recurring month-day (MM-DD) when the university publishes dates without a year. */
  opens: string | null;
  deadline: string | null;
  /** Exact dates (YYYY-MM-DD) when the university publishes a specific intake. These win over the recurring fields. */
  opensDate?: string; deadlineDate?: string;
  /** Entrance exam or interview date, as published. */
  exam?: string;
  note?: string;
  sourceUrl: string;
}
export interface IntelUniversity {
  slug: string; name: string; city: string; type: "Private" | "Public";
  programs: string[];            // English-taught programmes Recruitly places into
  intakes: IntakeWindow[];
  applicationFee: string | null; applicationFeeNote?: string;
  tuition: string | null; tuitionNote?: string;
  english: string | null;
  process: string[];             // how an international applicant applies, in order
  notes: string[];
  officialUrl: string;
  verified: "official" | "partial" | "unverified";
}
export interface IntelNotice { title: string; body: string; sourceUrl: string; sourceLabel: string }
export interface CountryIntel {
  slug: string; name: string; verifiedOn: string;
  notices: IntelNotice[];
  universities: IntelUniversity[];
}
