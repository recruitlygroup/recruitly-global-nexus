// Trade-role landing pages (/roles/<slug>). Each page lists the LIVE openings from job_listings whose title matches
// `match`, so counts, countries and salaries always come from the database, never from copy written here.
export interface TradeRole {
  slug: string;
  title: string;          // page H1 / role name
  seoTitle: string;
  seoDescription: string;
  intro: string;          // descriptive only, no statistics or promises
  match: RegExp;          // tested against job_title (lower-cased)
  industries: string[];
}

export const TRADE_ROLES: TradeRole[] = [
  {
    slug: "welders", title: "Welders",
    seoTitle: "Welder Recruitment: MIG, MAG and TIG Welders | Recruitly Group",
    seoDescription: "Open welder positions in Europe, with live vacancies, countries and salaries. Employers can request vetted MIG, MAG and TIG welders from Nepal.",
    intro: "MIG, MAG and TIG welders for fabrication, construction and industrial employers. Below are the welder positions open right now.",
    match: /weld/, industries: ["/industries/construction", "/industries/automotive"],
  },
  {
    slug: "construction-workers", title: "Construction Workers",
    seoTitle: "Construction Worker Recruitment: Live Openings | Recruitly Group",
    seoDescription: "Live construction worker, scaffolder and road-works vacancies in Europe. Employers can request vetted construction crews from Nepal through Recruitly Group.",
    intro: "General construction workers, scaffolders, groundworkers and road crews. These are the construction positions open right now.",
    match: /construction worker|scaffold|ground worker|road|asphalt|drilling|labou?rer/, industries: ["/industries/construction"],
  },
  {
    slug: "masons-and-carpenters", title: "Masons, Carpenters and Finishing Trades",
    seoTitle: "Mason, Carpenter and Finishing Trades Recruitment | Recruitly Group",
    seoDescription: "Live mason, carpenter, plasterer, tiler and steel fixer vacancies in Europe. Employers can request skilled building trades from Nepal.",
    intro: "Masons, shuttering and construction carpenters, plasterers, tile fitters, steel fixers and other finishing trades. These are the trade positions open right now.",
    match: /mason|carpent|plaster|bricklayer|tile|steel fixer|armourer|painter|shuttering/, industries: ["/industries/construction"],
  },
  {
    slug: "electricians-and-technicians", title: "Electricians and Technicians",
    seoTitle: "Electrician, HVAC and Mechanic Recruitment | Recruitly Group",
    seoDescription: "Live electrician, HVAC, AC technician and auto mechanic vacancies in Europe. Employers can request qualified technical staff from Nepal.",
    intro: "Industrial and certified electricians, HVAC and AC technicians, mechanics and machine operators. These are the technical positions open right now.",
    match: /electric|hvac|ac technician|mechanic|turner|miller|technician/, industries: ["/industries/energy", "/industries/automotive"],
  },
  {
    slug: "warehouse-and-factory-workers", title: "Warehouse and Factory Workers",
    seoTitle: "Warehouse and Factory Worker Recruitment | Recruitly Group",
    seoDescription: "Live warehouse, factory and production worker vacancies in Europe. Employers can request vetted production staff from Nepal.",
    intro: "Warehouse operatives, factory and production workers. These are the positions open right now.",
    match: /warehouse|factory|production|machine operator|packer/, industries: ["/industries/food-industry", "/industries/automotive"],
  },
];

export const findTradeRole = (slug?: string) => TRADE_ROLES.find((r) => r.slug === slug);
