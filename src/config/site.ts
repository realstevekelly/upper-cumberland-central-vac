export const BRAND_NAME = "Upper Cumberland Central Vac";
export const BRAND_SHORT_NAME = "Upper Cumberland Central Vac";
export const SITE_DOMAIN = "uppercumberlandcentralvac.com";
export const CONTACT_EMAIL = "info@uppercumberlandcentralvac.com";
export const PRIMARY_CTA_LABEL = "Get My Free Layout & Quote";

// Live contact / call-routing phone number (update here to change site-wide)
export const TRACKING_PHONE = "(931) 349-6621";
export const TRACKING_PHONE_HREF = "tel:+19313496621";

// Google Sheets + ntfy lead router webhook (override via VITE_WEBHOOK_URL in Vercel if needed)
export const DEFAULT_LEAD_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbzu3eYmo-B7h_92vvcqg9LYl8tt-SsBoGlP8KateFUZR-DEVbHcEDX8r6U7Izpp-PO47Q/exec";

export const LEAD_WEBHOOK_URL = (
  import.meta.env.VITE_WEBHOOK_URL ||
  import.meta.env.VITE_LEAD_WEBHOOK_URL ||
  DEFAULT_LEAD_WEBHOOK_URL
).trim();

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
