import type { ProjectType } from "../config/site";

export interface BuyerPath {
  id: string;
  label: string;
  title: string;
  scopeSummary: string;
  timelineNote: string;
  highlights: string[];
  ctaLabel: string;
  defaultProjectType: ProjectType;
  assistantJobType: "Retrofit" | "New Build";
  imageSrc: string;
  imageAlt: string;
}

export const BUYER_PATHS: BuyerPath[] = [
  {
    id: "retrofit",
    label: "Existing Home Retrofits",
    title: "Upgrade Your Current Home in 1 Day",
    scopeSummary: "2–6 inlets",
    timelineNote: "Typically installed in 1 day",
    highlights: [
      "Minimal wall disruption with discreet routing through closets, crawlspaces, and attics",
      "Clean, dust-free 1-day installation for finished homes across the Upper Cumberland",
      "3–5x stronger suction than typical uprights, venting allergens outside living spaces",
    ],
    ctaLabel: "Get My Free Layout & Quote",
    defaultProjectType: "Existing Home Retrofit Install",
    assistantJobType: "Retrofit",
    imageSrc: "/images/wall-inlet-hardwood.jpeg",
    imageAlt:
      "Finished hardwood floor hallway with a flush built-in central vacuum wall inlet cleanly retrofitted into an existing Upper Cumberland home",
  },
  {
    id: "new-construction",
    label: "New Construction & Custom Homebuilders",
    title: "Reliable Rough-In & Trim-Out Partner",
    scopeSummary: "6–20+ inlets",
    timelineNote: "Pre-drywall rough-in & trim-out",
    highlights: [
      "Best scheduled right after framing and before insulation/drywall alongside HVAC and electrical",
      "Full pre-drywall PVC rough-in, drywall trim-out, and startup support for custom builds",
      "Hide-A-Hose retractable hoses, kitchen VacPan toe-kicks, and 20+ inlet custom layouts",
    ],
    ctaLabel: "Get My Free Layout & Quote",
    defaultProjectType: "New Home / Custom Build Central Vac Install",
    assistantJobType: "New Build",
    imageSrc: "/images/builder-rough-in-framing.jpeg",
    imageAlt:
      "New construction framing with central vacuum PVC rough-in piping and inlet bracket mounted cleanly before insulation and drywall",
  },
];

export interface SpotlightPhotoSlot {
  id: string;
  label: string;
  stage: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
}

export const SPOTLIGHT_PHOTOS: SpotlightPhotoSlot[] = [
  {
    id: "rough-in",
    label: "Pre-Drywall Builder Rough-In",
    stage: "New Builds",
    caption:
      "Long-sweep sealed PVC trunk lines framed cleanly right after framing and before insulation and drywall.",
    imageSrc: "/images/builder-rough-in-framing.jpeg",
    imageAlt:
      "Builder rough-in central vacuum PVC tubing secured inside open wood framing before insulation and drywall",
  },
  {
    id: "power-unit",
    label: "Garage Power Unit Setup",
    stage: "Whole-Home Power",
    caption:
      "High-suction garage-mounted power unit vented cleanly outside the living space for quiet operation.",
    imageSrc: "/images/hero-central-vac-garage.jpeg",
    imageAlt:
      "Garage-mounted whole-home central vacuum power unit connected to sealed PVC trunk piping",
  },
  {
    id: "wall-inlet",
    label: "Finished Hardwood Wall Inlet",
    stage: "1-Day Retrofits",
    caption:
      "Flush wall inlet valve installed cleanly above hardwood floors with minimal wall disruption.",
    imageSrc: "/images/wall-inlet-hardwood.jpeg",
    imageAlt:
      "Clean white central vacuum wall inlet mounted above hardwood flooring in a finished residential hallway",
  },
];

export interface BenefitItem {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export const CENTRAL_VAC_BENEFITS: BenefitItem[] = [
  {
    number: "01",
    title: "True Allergy Relief",
    description:
      "Exhausts 100% of fine dust, dander, and allergens outside your living area.",
    detail:
      "Unlike portable uprights that recirculate microscopic dust back into the room, every speck of debris travels through sealed piping straight to your garage or utility room.",
  },
  {
    number: "02",
    title: "Whisper-Quiet Cleaning",
    description:
      "The heavy motor stays mounted in your garage, basement, or utility room.",
    detail:
      "Clean while family members sleep, take a phone call, or watch television—all you hear inside the living area is gentle airflow at the floor tool.",
  },
  {
    number: "03",
    title: "Built to Last Decades",
    description:
      "Commercial-grade suction with zero heavy machines to haul up and down stairs.",
    detail:
      "Plug in a lightweight hose or pull out a retractable Hide-A-Hose in seconds. A permanent whole-home system adds lasting value and eliminates replacing uprights every few years.",
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "Step 1",
    title: "Request Your Free Quote",
    description:
      "Share your square footage or blueprints—zero pressure. We review your floor plan and give you a clear, straightforward estimate.",
  },
  {
    step: "Step 2",
    title: "Clean, Precision Install",
    description:
      "1-day retrofit for existing homes, or coordinated pre-drywall rough-in and trim-out scheduled right alongside your custom homebuilder.",
  },
  {
    step: "Step 3",
    title: "Enjoy Effortless Cleaning",
    description:
      "Full in-home system walkthrough showing every inlet, Hide-A-Hose, and VacPan—backed directly by local Upper Cumberland service.",
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BUYER_FAQS: FaqItem[] = [
  {
    id: "cost",
    question:
      "How much does a central vacuum system cost to install in the Upper Cumberland?",
    answer:
      "Every home is a little different, so we price each system based on your actual floor plan rather than a one-size-fits-all number. Total cost depends on your square footage, the number of inlets needed, whether the home is already finished or under construction, and any convenience upgrades like Hide-A-Hose retractable hoses or kitchen VacPan toe-kicks. Share your approximate square footage or blueprints below and we will put together a clear, no-pressure estimate.",
  },
  {
    id: "existing-home",
    question:
      "Can you install a central vacuum in an existing finished home without tearing up my walls?",
    answer:
      "Yes. Most existing home installations are completed in a single day with zero drywall patching required. We route the sealed PVC tubing discreetly through your attic, crawlspace, basement, or interior closets and drop lines cleanly inside standard wall cavities—leaving your finished home spotless when we finish.",
  },
  {
    id: "rough-in-timing",
    question:
      "When should a custom homebuilder schedule the central vacuum rough-in?",
    answer:
      "The ideal window for central vacuum rough-in is immediately after framing, plumbing, and electrical rough-ins are complete, and right before insulation and drywall go up. Coordinating early ensures clean pipe runs around HVAC trunks and optimal placement for Hide-A-Hose sweeps and kitchen VacPan toe-kicks.",
  },
  {
    id: "hide-a-hose-vacpan",
    question:
      "Do you install Hide-A-Hose retractable hoses and kitchen VacPan toe-kicks?",
    answer:
      "Yes, both are our most popular convenience upgrades. Hide-A-Hose stores the vacuum hose completely inside the wall piping—just pull out the length you need and the system's own suction retracts it back inside when you are done. Kitchen VacPan automatic toe-kicks sit flush beneath your cabinets so you can sweep crumbs straight into the slot with a tap of your foot.",
  },
  {
    id: "local-service",
    question: "Who services the system if I ever need support down the road?",
    answer:
      "Every installation is backed directly by our local Upper Cumberland central vacuum specialists. You never have to uninstall a power unit or ship a motor out of state—if you ever need a tune-up, hose accessory, or future inlet added during a remodel, a local technician comes directly to your home.",
  },
];

export interface ServiceLocation {
  slug: string;
  name: string;
  county: string;
  hasDedicatedRoute: boolean;
  summary: string;
  localNotes: string;
  typicalHomes: string;
}

export const SERVICE_LOCATIONS: ServiceLocation[] = [
  {
    slug: "cookeville",
    name: "Cookeville",
    county: "Putnam County",
    hasDedicatedRoute: true,
    summary:
      "Existing home retrofits and custom build rough-ins across Cookeville neighborhoods and surrounding Putnam County acreage.",
    localNotes:
      "From established two-story brick homes near Tennessee Tech to sprawling custom builds off Highway 111 and Buck Mountain, we plan clean attic and crawlspace runs tailored to Cookeville floor plans.",
    typicalHomes: "3–6 inlet retrofits & 8–20+ inlet custom residences",
  },
  {
    slug: "crossville",
    name: "Crossville",
    county: "Cumberland County",
    hasDedicatedRoute: true,
    summary:
      "Whole-home built-in vacuum installations for Crossville homeowners, retirement communities, and Cumberland Plateau custom builders.",
    localNotes:
      "Plateau homeowners value single-level convenience with zero heavy lifting. We install lightweight Hide-A-Hose systems, kitchen VacPans, and quiet garage power units across Crossville and Lake Tansi.",
    typicalHomes: "Single-level retirement homes & custom plateau builds",
  },
  {
    slug: "sparta",
    name: "Sparta",
    county: "White County",
    hasDedicatedRoute: true,
    summary:
      "Dependable central vacuum rough-ins and 1-day home retrofits throughout Sparta, White County, and the Calfkiller Valley.",
    localNotes:
      "Whether upgrading a family farmhouse or coordinating pre-drywall PVC rough-ins on a custom White County estate, our local crew handles layout, installation, and long-term support.",
    typicalHomes: "Existing family homes, barndominiums & custom estates",
  },
  {
    slug: "baxter",
    name: "Baxter",
    county: "Putnam County",
    hasDedicatedRoute: false,
    summary:
      "Fast 1-day retrofits and new construction rough-ins for growing residential communities in Baxter.",
    localNotes:
      "Clean attic and crawlspace installations across Baxter and western Putnam County.",
    typicalHomes: "New subdivisions & existing family homes",
  },
  {
    slug: "algood",
    name: "Algood",
    county: "Putnam County",
    hasDedicatedRoute: false,
    summary:
      "Quiet whole-home central vacuum systems installed cleanly in Algood homes and new builds.",
    localNotes:
      "Serving homeowners and custom homebuilders throughout Algood and eastern Putnam County.",
    typicalHomes: "Existing homes & custom residential builds",
  },
  {
    slug: "livingston",
    name: "Livingston",
    county: "Overton County",
    hasDedicatedRoute: false,
    summary:
      "Whole-home central vacuums for Livingston residences, custom rural builds, and Overton County estates.",
    localNotes:
      "Full service coverage across Livingston and Overton County with local ongoing support.",
    typicalHomes: "Rural estates & existing multi-story homes",
  },
  {
    slug: "fairfield-glade",
    name: "Fairfield Glade",
    county: "Cumberland County",
    hasDedicatedRoute: false,
    summary:
      "Effortless, no-lifting central vac systems and Hide-A-Hose setups ideal for Fairfield Glade homes.",
    localNotes:
      "Zero heavy vacuums to push or carry—whisper-quiet cleaning designed for year-round comfort in Fairfield Glade.",
    typicalHomes: "Custom golf-community & resort-style residences",
  },
  {
    slug: "dale-hollow-center-hill-lake",
    name: "Dale Hollow & Center Hill Lake",
    county: "Custom Lake Homes",
    hasDedicatedRoute: false,
    summary:
      "Multi-level lakefront custom estates with 10–20+ inlets, Hide-A-Hose bays, and basement-to-loft coverage.",
    localNotes:
      "We partner directly with Upper Cumberland lakefront builders to rough-in large multi-story custom homes on Dale Hollow and Center Hill Lake.",
    typicalHomes: "Large custom lakefront retreats & multi-level estates",
  },
];
