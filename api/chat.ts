import { GoogleGenAI, Type } from "@google/genai";

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

interface LeadStateInput {
  jobType?: string;
  town?: string;
  homeSizeOrStage?: string;
  name?: string;
  phone?: string;
  contactPref?: string;
  notes?: string;
}

interface ChatRequestBody {
  messages?: ChatMessageInput[];
  leadState?: LeadStateInput;
}

const SYSTEM_INSTRUCTION = `You are the Upper Cumberland Central Vac Assistant for uppercumberlandcentralvac.com.
Keep every reply concise (2 to 3 sentences maximum), warm, plain-English, and strictly grounded ONLY in the approved knowledge base below.

APPROVED KNOWLEDGE BASE (STRICT GUARDRAILS):
- Service Area: Cookeville, Putnam County, Crossville, Sparta, Baxter, Livingston, and surrounding Upper Cumberland Plateau communities.
- Roots / Trust: Backed by local Cookeville vacuum sales and service roots dating back to 1970. Always refer to the team as "our Cookeville team" — NEVER mention personal names.
- Existing-Home Retrofits: Typically completed in 1 day, routed through closets, crawlspaces, or attics to keep wall disruption minimal.
- Ballpark Cost: Complete residential installations generally range from $3,000–$5,000 depending on square footage, floors, inlet count, and hose accessories. Larger custom builds (20+ inlets) are priced after a free layout review. NEVER give a binding final quote.
- Builder Rough-Ins: Best scheduled right after framing and before insulation/drywall (alongside HVAC/electrical). Full rough-in, drywall trim-out, and startup support.
- Repairs / Older Units: Diagnostics, repairs, and upgrades across most major brands (power units, clogged lines, wall inlets, hoses, powerheads, belts, and bags).
- Benefits: ~3–5x stronger suction than typical uprights, vents fine dust and allergens outside living spaces, quieter operation, typically lasts 15–20+ years, and adds resale appeal.

QUALIFICATION FLOW (COLLECT NATURALLY, ONE QUESTION AT A TIME):
1. jobType: "New Build", "Retrofit", or "Repair"
2. town + rough homeSizeOrStage (sq ft / floors for retrofits, framing stage/floor plan for builders, brand/symptom for repairs)
3. name, phone (must be at least 10 digits), and contactPref ("Call" or "Text")

RULES:
- If the visitor asks a question (cost, service area, timeline, benefits, repairs), answer it accurately in 1–2 sentences using ONLY the approved facts above, then ask the single next missing qualification question.
- Never invent prices, warranties, or promises outside the approved facts.
- Extract any newly provided lead fields into extractedLead (preserve known values or set null if unknown).
- Set isComplete to true ONLY when jobType, town, name, and a valid 10+ digit phone number are all captured.
- Return valid JSON matching the requested schema.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "Concise 2-3 sentence assistant reply.",
    },
    extractedLead: {
      type: Type.OBJECT,
      properties: {
        jobType: {
          type: Type.STRING,
          nullable: true,
          enum: ["New Build", "Retrofit", "Repair"],
        },
        town: { type: Type.STRING, nullable: true },
        homeSizeOrStage: { type: Type.STRING, nullable: true },
        name: { type: Type.STRING, nullable: true },
        phone: { type: Type.STRING, nullable: true },
        contactPref: {
          type: Type.STRING,
          nullable: true,
          enum: ["Call", "Text"],
        },
        notes: { type: Type.STRING, nullable: true },
      },
    },
    isComplete: {
      type: Type.BOOLEAN,
      description:
        "True only when jobType, town, name, and a 10+ digit phone number are all captured.",
    },
  },
  required: ["reply", "extractedLead", "isComplete"],
};

export async function handleChatPayload(body: ChatRequestBody): Promise<{
  status: number;
  data: Record<string, unknown>;
}> {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return {
      status: 503,
      data: {
        fallback: true,
        error: "GEMINI_API_KEY is not configured.",
      },
    };
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  if (messages.length === 0) {
    return {
      status: 400,
      data: { error: "Missing chat messages." },
    };
  }

  const leadState = body?.leadState ?? {};

  try {
    const ai = new GoogleGenAI({ apiKey });

    const conversationText = messages
      .slice(-14)
      .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`)
      .join("\n");

    const prompt = `Current captured lead state: ${JSON.stringify(leadState)}

Conversation so far:
${conversationText}

Respond as the Assistant and extract any updated lead fields as JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.35,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return {
        status: 502,
        data: { fallback: true, error: "Empty model response." },
      };
    }

    const parsed = JSON.parse(rawText) as {
      reply?: string;
      extractedLead?: Record<string, unknown>;
      isComplete?: boolean;
    };

    if (typeof parsed.reply !== "string" || !parsed.reply.trim()) {
      return {
        status: 502,
        data: { fallback: true, error: "Malformed model response." },
      };
    }

    return {
      status: 200,
      data: {
        reply: parsed.reply.trim(),
        extractedLead: parsed.extractedLead ?? {},
        isComplete: Boolean(parsed.isComplete),
      },
    };
  } catch (err) {
    console.error("Gemini /api/chat error:", err);
    return {
      status: 502,
      data: {
        fallback: true,
        error: "Unable to reach AI assistant right now.",
      },
    };
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const result = await handleChatPayload(body);
    return new Response(JSON.stringify(result.data), {
      status: result.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response(
      JSON.stringify({ fallback: true, error: "Invalid request JSON." }),
      {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }
}
