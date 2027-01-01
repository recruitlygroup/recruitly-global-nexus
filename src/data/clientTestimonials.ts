// "What our clients say" content.
//
// Quotes below were approved for publication by the people quoted. Add only real, approved quotes to CLIENT_QUOTES. Entries flagged `placeholder: true` are layout samples:
// they render only in development (with a "Sample" badge) and are filtered out of production builds, so
// invented testimonials can never go live by accident. Remove the samples once real quotes are in.

export interface ClientQuote {
  id: string;
  quote: string;
  name: string;
  role: string;
  organisation: string;
  placeholder?: boolean;
}

export const CLIENT_QUOTES: ClientQuote[] = [
  {
    id: "balkantrans-martin-dimitrov",
    quote: "We needed 25 licensed heavy-vehicle drivers on a tight seasonal schedule. Recruitly Group screened candidates against our compliance checklist before scheduling interviews, cutting our hiring time nearly in half.",
    name: "Martin Dimitrov",
    role: "Fleet Operations Director",
    organisation: "BalkanTrans Logistics EOOD, Sofia, Bulgaria",
  },
  {
    id: "ramesh-thapa",
    quote: "The process was transparent from day one—no hidden recruitment fees, clear contract terms, and structured guidance from document verification through arrival.",
    name: "Ramesh Thapa",
    role: "Heavy Truck Driver (Category CE)",
    organisation: "placed in Sofia, Bulgaria",
  },
];

// Embedded video showcase (carried over from the previous success-stories carousel).
export const CLIENT_VIDEO = {
  youtubeId: "DxfNkJy1hrw",
  name: "Komal Karki",
  destination: "Italy",
  quote: "Got a fully funded Italy study visa for University of Messina with €7,000 stipend. Dreams do come true!",
};

// Recent visa approvals shown as short videos. First name only; add a person only with their written consent.
export const RECENT_VISAS = [
  { youtubeId: "S2SP3m1iaT4", firstName: "Geeta", visa: "New Zealand work visa", visaBg: "Работна виза за Нова Зеландия" },
];
