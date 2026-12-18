export type AssistantJobType = "New Build" | "Retrofit" | "Repair";
export type ContactPref = "Call" | "Text";

export type LeadPriority =
  | "HIGH VALUE - INSTALL (10% Track)"
  | "Standard - Repair / Service";

export interface ExtractedLead {
  jobType?: AssistantJobType | null;
  town?: string | null;
  homeSizeOrStage?: string | null;
  name?: string | null;
  phone?: string | null;
  contactPref?: ContactPref | null;
  notes?: string | null;
}

export interface LeadState {
  jobType: AssistantJobType | "";
  town: string;
  homeSizeOrStage: string;
  name: string;
  phone: string;
  contactPref: ContactPref | "";
  notes: string;
}

export interface SubmittedLeadPayload {
  name: string;
  phone: string;
  town: string;
  jobType: AssistantJobType;
  priority: LeadPriority;
  homeSizeOrStage: string;
  contactPref: ContactPref;
  notes: string;
  source: "Inline On-Page Agent";
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
}

export interface ChatApiResponse {
  reply: string;
  extractedLead: ExtractedLead;
  isComplete: boolean;
  fallback?: boolean;
}

export function classifyLeadPriority(jobType: AssistantJobType): LeadPriority {
  if (jobType === "New Build" || jobType === "Retrofit") {
    return "HIGH VALUE - INSTALL (10% Track)";
  }
  return "Standard - Repair / Service";
}

export function countPhoneDigits(phone: string): number {
  return phone.replace(/\D/g, "").length;
}

export function isValidPhoneNumber(phone: string): boolean {
  return countPhoneDigits(phone) >= 10;
}

export function isLeadReadyForSubmission(lead: LeadState): boolean {
  return Boolean(
    lead.jobType &&
      lead.town.trim() &&
      lead.name.trim() &&
      isValidPhoneNumber(lead.phone)
  );
}

export const WELCOME_MESSAGE =
  "Planning a new build, wondering if we can retrofit your current house, or dealing with an older unit that lost suction? Tap a button below or ask any question—I'll give you a straight answer in seconds.";

export const STARTER_ACTIONS = [
  {
    id: "new-build",
    label: "New Home Build Rough-In",
    jobType: "New Build" as const,
    prompt: "I'm planning a new home build rough-in.",
  },
  {
    id: "retrofit",
    label: "1-Day Existing Home Retrofit",
    jobType: "Retrofit" as const,
    prompt: "I'm interested in a 1-day existing home retrofit.",
  },
  {
    id: "repair",
    label: "Repair or Older Unit Help",
    jobType: "Repair" as const,
    prompt: "I need help repairing or troubleshooting an older central vac unit.",
  },
  {
    id: "pricing",
    label: "Ballpark Cost & Service Areas",
    jobType: null,
    prompt: "What's the ballpark cost and what areas do you serve?",
  },
] as const;
