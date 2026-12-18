import {
  countPhoneDigits,
  isValidPhoneNumber,
  type AssistantJobType,
  type ChatApiResponse,
  type ContactPref,
  type ExtractedLead,
  type LeadState,
} from "./assistantTypes";

const KNOWN_TOWNS: Array<{ pattern: RegExp; canonical: string }> = [
  { pattern: /\bcookeville\b/i, canonical: "Cookeville" },
  { pattern: /\bcrossville\b/i, canonical: "Crossville" },
  { pattern: /\bsparta\b/i, canonical: "Sparta" },
  { pattern: /\bbaxter\b/i, canonical: "Baxter" },
  { pattern: /\blivingston\b/i, canonical: "Livingston" },
  { pattern: /\balgood\b/i, canonical: "Algood" },
  { pattern: /\bmonterey\b/i, canonical: "Monterey" },
  { pattern: /\bfairfield glade\b/i, canonical: "Fairfield Glade" },
  { pattern: /\bputnam county\b/i, canonical: "Putnam County" },
  { pattern: /\bcumberland county\b/i, canonical: "Cumberland County" },
  { pattern: /\bwhite county\b/i, canonical: "White County" },
  { pattern: /\boverton county\b/i, canonical: "Overton County" },
  { pattern: /\bgainesboro\b/i, canonical: "Gainesboro" },
  { pattern: /\bsmithville\b/i, canonical: "Smithville" },
  { pattern: /\bjamestown\b/i, canonical: "Jamestown" },
  { pattern: /\bdale hollow\b/i, canonical: "Dale Hollow Lake" },
  { pattern: /\bcenter hill\b/i, canonical: "Center Hill Lake" },
  { pattern: /\blake tansi\b/i, canonical: "Lake Tansi" },
  { pattern: /\bupper cumberland\b/i, canonical: "Upper Cumberland Plateau" },
];

function extractJobType(text: string): AssistantJobType | null {
  if (
    /\b(new\s*build|new\s*home|rough[\s-]*in|framing|builder|contractor|custom\s*build|blueprint|floor\s*plan|under\s*construction|before\s*drywall)\b/i.test(
      text
    )
  ) {
    return "New Build";
  }
  if (
    /\b(retrofit|existing\s*home|current\s*house|current\s*home|already\s*built|finished\s*home|1[\s-]*day|one[\s-]*day|add\s*(a\s*)?central\s*vac)\b/i.test(
      text
    )
  ) {
    return "Retrofit";
  }
  if (
    /\b(repair|fix|broken|older\s*unit|suction|clog|clogged|hose|powerhead|belt|bag|motor|service\s*call|troubleshoot|not\s*working|stopped\s*working|tune[\s-]*up|upgrade\s*my\s*old)\b/i.test(
      text
    )
  ) {
    return "Repair";
  }
  return null;
}

function extractTown(text: string): string | null {
  for (const item of KNOWN_TOWNS) {
    if (item.pattern.test(text)) {
      return item.canonical;
    }
  }
  const locationMatch = text.match(
    /\b(?:in|near|around|from|outside(?:\s+of)?)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/
  );
  if (locationMatch?.[1]) {
    const candidate = locationMatch[1].trim();
    const skipWords = /^(New|Existing|Repair|Call|Text|Home|House|About|Around|Just|My|The|We|It)$/i;
    if (!skipWords.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

function extractPhone(text: string): string | null {
  const match = text.match(
    /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/
  );
  if (match) return match[0].trim();

  const partial = text.match(/\b\d{3}[\s.-]\d{4}\b|\b\d{7,11}\b/);
  if (partial) return partial[0].trim();

  return null;
}

function extractContactPref(text: string): ContactPref | null {
  const wantsText = /\b(text|sms|message)\b/i.test(text);
  const wantsCall = /\b(call|phone\s*call|ring)\b/i.test(text);
  if (wantsText) return "Text";
  if (wantsCall) return "Call";
  return null;
}

function extractHomeSizeOrStage(
  text: string,
  jobType: AssistantJobType | ""
): string | null {
  const sqFtMatch = text.match(
    /\b(\d{1,2},?\d{3}|\d{3,4})\s*(?:sq\.?\s*ft\.?|square\s*feet|sqft|sf)\b/i
  );
  const storiesMatch = text.match(
    /\b(1|2|3|one|two|three|single|multi)[\s-]*(?:story|stories|level|levels|floor|floors)\b/i
  );
  const inletsMatch = text.match(/\b(\d{1,2}\+?)\s*inlets?\b/i);
  const stageMatch = text.match(
    /\b(pre[\s-]*framing|framing|framed|foundation|blueprints?|planning|drywall|rough[\s-]*in|slab|crawlspace|basement|barndominium|ranch)\b/i
  );
  const repairDetailMatch = text.match(
    /\b(beam|nutone|vacuflo|md|electrolux|hayden|centralux|eureka|hp\s*products|no\s*suction|weak\s*suction|lost\s*suction|clog(?:ged)?|motor|power\s*unit|hose|powerhead|inlet|belt|bag|won't\s*turn\s*on|doesn't\s*turn\s*on)\b/i
  );

  const parts: string[] = [];
  if (sqFtMatch) parts.push(`${sqFtMatch[1]} sq ft`);
  if (storiesMatch) parts.push(storiesMatch[0]);
  if (inletsMatch) parts.push(`${inletsMatch[1]} inlets`);
  if (stageMatch) parts.push(stageMatch[0]);
  if (jobType === "Repair" && repairDetailMatch) {
    parts.push(repairDetailMatch[0]);
  }

  if (parts.length > 0) {
    return Array.from(new Set(parts)).join(", ");
  }

  return null;
}

function extractName(text: string, expectingContact: boolean): string | null {
  const explicitMatch = text.match(
    /\b(?:my\s+name\s+is|this\s+is|i'm|i\s+am|name\s*[:\-])\s+([A-Za-z][a-z'-]+(?:\s+[A-Za-z][a-z'-]+)?)/i
  );
  if (explicitMatch?.[1]) {
    const candidate = explicitMatch[1].trim();
    if (
      !/^(planning|looking|interested|calling|texting|building|in|from|near|ready|not|just|trying)$/i.test(
        candidate.split(/\s+/)[0]
      )
    ) {
      return candidate;
    }
  }

  if (expectingContact) {
    const cleaned = text
      .replace(/(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g, " ")
      .replace(/\b\d{7,11}\b/g, " ")
      .replace(
        /\b(call|text|sms|please|me|at|phone|number|prefer|best|either|or|my|is|and|thanks|thank\s+you)\b/gi,
        " "
      )
      .replace(/[,;:\-–—.!?]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (/^[A-Za-z][a-z'-]+(?:\s+[A-Za-z][a-z'-]+){0,2}$/.test(cleaned)) {
      return cleaned;
    }
  }

  return null;
}

function matchFaqSnippet(text: string): string | null {
  const lower = text.toLowerCase();

  if (
    /\b(cost|price|pricing|how\s+much|ballpark|budget|expensive|quote|estimate)\b/.test(
      lower
    ) &&
    /\b(area|serve|service\s+area|where|cities|towns|cover|counties|cookeville|crossville|sparta|baxter|livingston)\b/.test(
      lower
    )
  ) {
    return "Complete residential installs generally run $3,000–$5,000 depending on square footage, floors, inlet count, and hose accessories (larger 20+ inlet custom builds are priced after a free layout review, never a binding quote up front). Our Cookeville team serves Cookeville, Putnam County, Crossville, Sparta, Baxter, Livingston, and surrounding Upper Cumberland Plateau communities.";
  }

  if (
    /\b(cost|price|pricing|how\s+much|ballpark|budget|expensive)\b/.test(lower)
  ) {
    return "Complete residential installations generally range from $3,000–$5,000 depending on square footage, floors, inlet count, and hose accessories—with larger 20+ inlet custom builds priced after a free layout review (never a binding final quote before reviewing your layout).";
  }

  if (
    /\b(area|areas|serve|where\s+do\s+you|counties|service\s+area|location|near\s+me)\b/.test(
      lower
    )
  ) {
    return "Our Cookeville team—backed by local vacuum sales and service roots dating back to 1970—serves Cookeville, Putnam County, Crossville, Sparta, Baxter, Livingston, and surrounding Upper Cumberland Plateau communities.";
  }

  if (
    /\b(benefit|worth\s+it|why\s+central|allerg|dust|quiet|how\s+long\s+do\s+they\s+last|lifespan|suction|resale|upright)\b/.test(
      lower
    )
  ) {
    return "Built-in central vacuums deliver roughly 3–5x stronger suction than typical uprights, vent fine dust and allergens completely outside living spaces, run much quieter, typically last 15–20+ years, and add lasting resale appeal.";
  }

  if (
    /\b(tear\s+up|drywall|mess|how\s+long\s+does.*retrofit|existing\s+wall|damage|cut\s+walls)\b/.test(
      lower
    )
  ) {
    return "Existing-home retrofits are typically completed in just 1 day—our Cookeville team routes piping through closets, crawlspaces, or attics to keep wall disruption minimal.";
  }

  if (
    /\b(when\s+should.*rough|framing|before\s+drywall|schedule.*rough|builder|trim[\s-]*out)\b/.test(
      lower
    ) &&
    /\?|\bwhen\b|\bhow\b/.test(lower)
  ) {
    return "Builder rough-ins are best scheduled right after framing and before insulation and drywall, alongside HVAC and electrical. Our Cookeville team handles full rough-in, drywall trim-out, and startup support.";
  }

  if (
    /\b(brands?|who\s+are\s+you|experience|how\s+long.*business|1970|warranty|parts|belts?|bags?)\b/.test(
      lower
    )
  ) {
    return "We're backed by local Cookeville vacuum sales and service roots dating back to 1970, and our Cookeville team handles diagnostics, repairs, and upgrades across most major brands—including power units, clogged lines, wall inlets, hoses, powerheads, belts, and bags.";
  }

  return null;
}

function getNextQuestion(lead: LeadState, invalidPhoneNotice: boolean): string {
  if (!lead.jobType) {
    return "Which project fits you best: a New Build rough-in, a 1-day Existing Home Retrofit, or a Repair on an older unit?";
  }

  if (!lead.town && !lead.homeSizeOrStage) {
    if (lead.jobType === "New Build") {
      return "Great—builder rough-ins are best scheduled right after framing and before insulation and drywall. What town is the build in, and roughly what framing stage or square footage are you planning?";
    }
    if (lead.jobType === "Retrofit") {
      return "Existing-home retrofits are typically completed in 1 day through closets, crawlspaces, or attics with minimal wall disruption. What town are you in, and roughly how many square feet or floors is your home?";
    }
    return "Our Cookeville team services and upgrades most major brands—from suction loss and clogs to power units, hoses, and powerheads. What town are you in, and what brand or issue are you running into?";
  }

  if (!lead.town) {
    return "Got it—what town or area of the Upper Cumberland is the home located in?";
  }

  if (!lead.homeSizeOrStage) {
    if (lead.jobType === "New Build") {
      return "Roughly what square footage or framing stage is the build in right now?";
    }
    if (lead.jobType === "Retrofit") {
      return "Roughly how many square feet and floors is your home?";
    }
    return "What brand is the unit (if you know it) and what issue are you seeing?";
  }

  if (invalidPhoneNotice) {
    return "That phone number looks a bit short—could you share a full 10-digit phone number (with area code) so our Cookeville team can reach you?";
  }

  if (!lead.name && !lead.phone) {
    return "What's your name, best 10-digit phone number, and whether you'd prefer a Call or a Text from our Cookeville team?";
  }

  if (!lead.name) {
    return "What name should I put on your layout and quote request?";
  }

  if (!lead.phone) {
    return `Thanks, ${lead.name}! What's the best 10-digit phone number for you, and would you prefer a Call or a Text?`;
  }

  return "Thanks! I have everything our Cookeville team needs—review your summary below and we'll follow up shortly.";
}

export function runLocalAssistantTurn(
  userMessage: string,
  currentLead: LeadState,
  overrideJobType?: AssistantJobType | null
): ChatApiResponse {
  const expectingContact = Boolean(
    currentLead.jobType &&
      currentLead.town &&
      currentLead.homeSizeOrStage &&
      (!currentLead.name || !isValidPhoneNumber(currentLead.phone))
  );

  const extracted: ExtractedLead = {};
  const detectedJobType = overrideJobType ?? extractJobType(userMessage);
  if (detectedJobType && !currentLead.jobType) {
    extracted.jobType = detectedJobType;
  } else if (overrideJobType) {
    extracted.jobType = overrideJobType;
  }

  const effectiveJobType = (extracted.jobType || currentLead.jobType) as
    | AssistantJobType
    | "";

  const detectedTown = extractTown(userMessage);
  if (detectedTown) {
    extracted.town = detectedTown;
  }

  const detectedPhone = extractPhone(userMessage);
  let invalidPhoneNotice = false;
  if (detectedPhone) {
    if (countPhoneDigits(detectedPhone) >= 10) {
      extracted.phone = detectedPhone;
    } else {
      invalidPhoneNotice = true;
    }
  }

  const detectedPref = extractContactPref(userMessage);
  if (detectedPref) {
    extracted.contactPref = detectedPref;
  }

  const detectedSizeOrStage = extractHomeSizeOrStage(
    userMessage,
    effectiveJobType
  );
  if (detectedSizeOrStage) {
    extracted.homeSizeOrStage = detectedSizeOrStage;
  } else if (
    effectiveJobType &&
    !currentLead.homeSizeOrStage &&
    (currentLead.town || extracted.town) &&
    !detectedPhone &&
    !matchFaqSnippet(userMessage)
  ) {
    // Capture natural freeform answers to the size/stage/symptom question
    const stripped = userMessage
      .replace(new RegExp(detectedTown ?? "$^", "i"), "")
      .replace(/^[,\s.-]+|[,\s.-]+$/g, "")
      .trim();
    if (stripped.length >= 4 && !overrideJobType) {
      extracted.homeSizeOrStage = stripped.slice(0, 120);
    }
  }

  const detectedName = extractName(userMessage, expectingContact);
  if (detectedName && !currentLead.name) {
    extracted.name = detectedName;
  }

  // If the user is answering the town question with a short town name not in our predefined list
  if (
    effectiveJobType &&
    !currentLead.town &&
    !extracted.town &&
    !matchFaqSnippet(userMessage) &&
    !overrideJobType &&
    !detectedPhone &&
    userMessage.trim().length <= 45
  ) {
    const cleanTown = userMessage.trim().replace(/[.,!?]+$/, "");
    if (/^[A-Za-z\s'-]{2,40}$/.test(cleanTown) && !extractJobType(cleanTown)) {
      extracted.town = cleanTown;
    }
  }

  const mergedLead: LeadState = {
    jobType: (extracted.jobType ?? currentLead.jobType) as AssistantJobType | "",
    town: extracted.town ?? currentLead.town,
    homeSizeOrStage: extracted.homeSizeOrStage ?? currentLead.homeSizeOrStage,
    name: extracted.name ?? currentLead.name,
    phone: extracted.phone ?? currentLead.phone,
    contactPref: (extracted.contactPref ?? currentLead.contactPref) as
      | ContactPref
      | "",
    notes: currentLead.notes,
  };

  if (
    !overrideJobType &&
    userMessage.trim().length > 0 &&
    !currentLead.notes.includes(userMessage.trim())
  ) {
    const snippet = userMessage.trim().slice(0, 160);
    extracted.notes = currentLead.notes
      ? `${currentLead.notes} | ${snippet}`.slice(0, 400)
      : snippet;
  }

  const isComplete = Boolean(
    mergedLead.jobType &&
      mergedLead.town.trim() &&
      mergedLead.name.trim() &&
      isValidPhoneNumber(mergedLead.phone)
  );

  if (isComplete) {
    const prefLabel = mergedLead.contactPref || "Call";
    return {
      reply: `Thanks, ${mergedLead.name}! I've captured your ${mergedLead.jobType.toLowerCase()} details for ${mergedLead.town} and tagged your ${prefLabel.toLowerCase()} preference for our Cookeville team. Review your summary below—you can edit anything or start over anytime.`,
      extractedLead: {
        ...extracted,
        contactPref: (mergedLead.contactPref || "Call") as ContactPref,
      },
      isComplete: true,
      fallback: true,
    };
  }

  const faqAnswer = matchFaqSnippet(userMessage);
  const nextQuestion = getNextQuestion(mergedLead, invalidPhoneNotice);

  // Avoid duplicating info when starter button already implies the intro sentence
  let reply: string;
  if (faqAnswer) {
    reply = `${faqAnswer} ${nextQuestion}`;
  } else {
    reply = nextQuestion;
  }

  return {
    reply,
    extractedLead: extracted,
    isComplete: false,
    fallback: true,
  };
}
