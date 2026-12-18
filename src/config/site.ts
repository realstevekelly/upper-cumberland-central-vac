export const BRAND_NAME = "Upper Cumberland Central Vac";
export const BRAND_SHORT_NAME = "Upper Cumberland Central Vac";
export const SITE_DOMAIN = "uppercumberlandcentralvac.com";
export const CONTACT_EMAIL = "info@uppercumberlandcentralvac.com";
export const PRIMARY_CTA_LABEL = "Get My Free Layout & Quote";

// PLACEHOLDER PHONE: Swap this single tracking number to update all phone links and buttons site-wide.
export const TRACKING_PHONE = "(931) XXX-XXXX";
export const TRACKING_PHONE_HREF = "tel:+19310000000"; // PLACEHOLDER: Replace digits with live tracking number

export type PriorityTag = "INSTALL_10PCT" | "REPAIR_GOODWILL";

export interface QualifierProjectOption {
  label: ProjectType;
  description: string;
  priorityTag: PriorityTag;
}

export const PROJECT_TYPES = [
  "New Home / Custom Build Central Vac Install",
  "Existing Home Retrofit Install",
  "Power Unit Replacement / Major Upgrade",
  "Repair, Clog, or Service Call",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export const QUALIFIER_PROJECT_OPTIONS: QualifierProjectOption[] = [
  {
    label: "New Home / Custom Build Central Vac Install",
    description:
      "Pre-drywall rough-in and finish trim-out for custom homes, barndominiums, or lake builds.",
    priorityTag: "INSTALL_10PCT",
  },
  {
    label: "Existing Home Retrofit Install",
    description:
      "Clean, dust-free 1-day built-in installation routed discreetly into your finished home.",
    priorityTag: "INSTALL_10PCT",
  },
  {
    label: "Power Unit Replacement / Major Upgrade",
    description:
      "Upgrade an older power unit, add Hide-A-Hose or VacPan, or expand inlets during a remodel.",
    priorityTag: "INSTALL_10PCT",
  },
  {
    label: "Repair, Clog, or Service Call",
    description:
      "Suction loss, line clogs, wall inlet repair, or local tune-up on an existing central vac.",
    priorityTag: "REPAIR_GOODWILL",
  },
];

export const QUALIFIER_TOWNS = [
  "Cookeville",
  "Crossville",
  "Sparta",
  "Baxter",
  "Algood",
  "Livingston",
  "Monterey",
  "Other Upper Cumberland Town",
] as const;

export type QualifierTown = (typeof QUALIFIER_TOWNS)[number];

export const QUALIFIER_HOME_SIZES = [
  "Under 2,000 sq ft (2–4 inlets)",
  "2,000–3,500 sq ft (5–8 inlets)",
  "Over 3,500 sq ft / Custom Home (9+ inlets)",
  "Not Sure",
] as const;

export type QualifierHomeSize = (typeof QUALIFIER_HOME_SIZES)[number];

export const QUALIFIER_TIMELINES = [
  "Ready Now",
  "Within 30 Days",
  "Planning / Under Construction",
] as const;

export type QualifierTimeline = (typeof QUALIFIER_TIMELINES)[number];

export const QUALIFIER_BEST_TIMES = [
  "Morning",
  "Afternoon",
  "Text Me First",
] as const;

export type QualifierBestTime = (typeof QUALIFIER_BEST_TIMES)[number];
