import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { TRACKING_PHONE, TRACKING_PHONE_HREF } from "../config/site";
import {
  STARTER_ACTIONS,
  WELCOME_MESSAGE,
  classifyLeadPriority,
  isLeadReadyForSubmission,
  isValidPhoneNumber,
  type AssistantJobType,
  type ChatApiResponse,
  type ChatMessage,
  type ContactPref,
  type ExtractedLead,
  type LeadState,
  type SubmittedLeadPayload,
} from "../lib/assistantTypes";
import { runLocalAssistantTurn } from "../lib/localAssistant";

interface CentralVacAssistantProps {
  highlightSignal?: number;
  presetJobType?: AssistantJobType | null;
  presetSignal?: number;
  defaultTown?: string;
}

const EMPTY_LEAD: LeadState = {
  jobType: "",
  town: "",
  homeSizeOrStage: "",
  name: "",
  phone: "",
  contactPref: "",
  notes: "",
};

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isLocalhostEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function mergeLeadState(
  prev: LeadState,
  extracted?: ExtractedLead | null
): LeadState {
  if (!extracted) return prev;
  const nextPhone = extracted.phone?.trim() || prev.phone;
  return {
    jobType: (extracted.jobType || prev.jobType) as AssistantJobType | "",
    town: extracted.town?.trim() || prev.town,
    homeSizeOrStage:
      extracted.homeSizeOrStage?.trim() || prev.homeSizeOrStage,
    name: extracted.name?.trim() || prev.name,
    phone: nextPhone,
    contactPref: (extracted.contactPref || prev.contactPref) as
      | ContactPref
      | "",
    notes: extracted.notes?.trim() || prev.notes,
  };
}

export default function CentralVacAssistant({
  highlightSignal = 0,
  presetJobType = null,
  presetSignal = 0,
  defaultTown = "",
}: CentralVacAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: WELCOME_MESSAGE,
    },
  ]);
  const [lead, setLead] = useState<LeadState>({
    ...EMPTY_LEAD,
    town: defaultTown,
  });
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isHighlighted, setIsHighlighted] = useState(false);

  const [submittedPayload, setSubmittedPayload] =
    useState<SubmittedLeadPayload | null>(null);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [editDraft, setEditDraft] = useState<LeadState>(EMPTY_LEAD);
  const [editPhoneError, setEditPhoneError] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const hasAutoSubmittedRef = useRef(false);

  // Sync defaultTown when switching between city landing pages
  useEffect(() => {
    if (!defaultTown) return;
    setLead((prev) => (prev.town ? prev : { ...prev, town: defaultTown }));
  }, [defaultTown]);

  // Auto-scroll strictly inside the chat container (never hijacks full window scroll)
  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isTyping]);

  // Highlight & focus card when triggered by any landing-page CTA
  useEffect(() => {
    if (!highlightSignal) return;
    setIsHighlighted(true);
    const focusTimer = window.setTimeout(() => {
      if (inputRef.current && !isEditingSummary) {
        inputRef.current.focus({ preventScroll: true });
      } else {
        cardRef.current?.focus({ preventScroll: true });
      }
    }, 350);
    const clearTimer = window.setTimeout(() => {
      setIsHighlighted(false);
    }, 1800);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightSignal, isEditingSummary]);

  // If user clicked a specific lane CTA ("Retrofit" or "New Build") before starting chat
  useEffect(() => {
    if (!presetSignal || !presetJobType) return;
    if (messages.length > 1 || submittedPayload) return;
    const starter = STARTER_ACTIONS.find(
      (item) => item.jobType === presetJobType
    );
    if (starter) {
      void sendMessage(starter.prompt, starter.jobType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetSignal]);

  const submitLeadPayload = async (finalLead: LeadState) => {
    if (!finalLead.jobType) return;
    if (!isValidPhoneNumber(finalLead.phone)) {
      setEditPhoneError("Please enter a valid phone number with at least 10 digits.");
      return;
    }

    setEditPhoneError(null);
    setSubmitError(null);
    setSubmitStatus("submitting");

    const jobType = finalLead.jobType as AssistantJobType;
    const contactPref: ContactPref =
      finalLead.contactPref === "Text" ? "Text" : "Call";

    const payload: SubmittedLeadPayload = {
      name: finalLead.name.trim(),
      phone: finalLead.phone.trim(),
      town: finalLead.town.trim(),
      jobType,
      priority: classifyLeadPriority(jobType),
      homeSizeOrStage: finalLead.homeSizeOrStage.trim() || "Not specified yet",
      contactPref,
      notes: finalLead.notes.trim(),
      source: "Inline On-Page Agent",
      timestamp: new Date().toISOString(),
    };

    const webhookUrl = (import.meta.env.VITE_WEBHOOK_URL || "").trim();

    try {
      if (webhookUrl) {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        });
        // Note: Google Apps Script sometimes returns opaque/redirected responses or 200 OK
        if (!res.ok && res.type !== "opaque") {
          throw new Error(`Webhook returned HTTP ${res.status}`);
        }
      } else {
        // Local testing mode: persist to localStorage and log structured payload
        try {
          const existingRaw = window.localStorage.getItem("uccv_test_leads");
          const existing: SubmittedLeadPayload[] = existingRaw
            ? JSON.parse(existingRaw)
            : [];
          existing.push(payload);
          window.localStorage.setItem(
            "uccv_test_leads",
            JSON.stringify(existing)
          );
        } catch {
          // Ignore storage quota or private-mode errors
        }
        console.log("UCCV Inline Agent Lead Payload:", payload);
      }

      setSubmittedPayload(payload);
      setSubmitStatus("success");
      setIsEditingSummary(false);
    } catch (err) {
      console.error("Failed to submit lead webhook:", err);
      setSubmittedPayload(payload);
      setSubmitStatus("error");
      setSubmitError(
        `We couldn't deliver your request automatically right now. Please call our Cookeville team directly at ${TRACKING_PHONE} and we'll take care of you right away.`
      );
    }
  };

  const sendMessage = async (
    rawText: string,
    overrideJobType?: AssistantJobType | null
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: createId(),
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    const nextLeadBaseline: LeadState = overrideJobType
      ? { ...lead, jobType: overrideJobType }
      : lead;

    setMessages(nextHistory);
    setLead(nextLeadBaseline);
    setInputValue("");
    setIsTyping(true);

    let result: ChatApiResponse | null = null;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          leadState: nextLeadBaseline,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as Partial<ChatApiResponse>;
        if (data && typeof data.reply === "string" && !data.fallback) {
          result = {
            reply: data.reply,
            extractedLead: data.extractedLead ?? {},
            isComplete: Boolean(data.isComplete),
          };
        }
      }
    } catch {
      // Network error or plain Vite dev without /api/chat — fall back cleanly below
    }

    if (!result) {
      // Small natural delay so the local fallback feels smooth and responsive
      await new Promise((resolve) => window.setTimeout(resolve, 260));
      result = runLocalAssistantTurn(
        trimmed,
        nextLeadBaseline,
        overrideJobType ?? null
      );
    }

    const updatedLead = mergeLeadState(nextLeadBaseline, result.extractedLead);

    // Enforce >=10-digit phone check before marking complete
    const hasPartialPhone =
      Boolean(updatedLead.phone.trim()) &&
      !isValidPhoneNumber(updatedLead.phone);

    let assistantReply = result.reply;
    if (hasPartialPhone && updatedLead.name && updatedLead.town && updatedLead.jobType) {
      assistantReply =
        "That phone number looks a little short—please share a full 10-digit phone number (with area code) so our Cookeville team can reach you.";
    }

    setLead(updatedLead);
    setMessages((prev) => [
      ...prev,
      {
        id: createId(),
        role: "assistant",
        content: assistantReply,
      },
    ]);
    setIsTyping(false);

    if (
      isLeadReadyForSubmission(updatedLead) &&
      !hasAutoSubmittedRef.current
    ) {
      hasAutoSubmittedRef.current = true;
      void submitLeadPayload(updatedLead);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleStartOver = () => {
    hasAutoSubmittedRef.current = false;
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: WELCOME_MESSAGE,
      },
    ]);
    setLead({ ...EMPTY_LEAD, town: defaultTown });
    setInputValue("");
    setIsTyping(false);
    setSubmittedPayload(null);
    setSubmitStatus("idle");
    setSubmitError(null);
    setIsEditingSummary(false);
    setEditPhoneError(null);
  };

  const handleBeginEdit = () => {
    setEditDraft({
      jobType: submittedPayload?.jobType ?? lead.jobType,
      town: submittedPayload?.town ?? lead.town,
      homeSizeOrStage:
        submittedPayload?.homeSizeOrStage ?? lead.homeSizeOrStage,
      name: submittedPayload?.name ?? lead.name,
      phone: submittedPayload?.phone ?? lead.phone,
      contactPref: submittedPayload?.contactPref ?? (lead.contactPref || "Call"),
      notes: submittedPayload?.notes ?? lead.notes,
    });
    setEditPhoneError(null);
    setIsEditingSummary(true);
  };

  const handleSaveEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isValidPhoneNumber(editDraft.phone)) {
      setEditPhoneError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!editDraft.name.trim() || !editDraft.town.trim() || !editDraft.jobType) {
      setEditPhoneError("Please fill in your job type, town, name, and phone.");
      return;
    }
    setLead(editDraft);
    void submitLeadPayload(editDraft);
  };

  const webhookConfigured = Boolean(
    (import.meta.env.VITE_WEBHOOK_URL || "").trim()
  );
  const showLocalTestBadge = !webhookConfigured && isLocalhostEnvironment();

  const step1Done = Boolean(lead.jobType);
  const step2Done = Boolean(lead.town.trim() && lead.homeSizeOrStage.trim());
  const step3Done = Boolean(lead.name.trim() && isValidPhoneNumber(lead.phone));

  return (
    <section
      id="central-vac-assistant"
      aria-labelledby="central-vac-assistant-heading"
      className="scroll-mt-20 border-b border-[#DDD5C8] bg-[#EFEAE1] py-14 sm:py-18 md:py-22"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <div
          ref={cardRef}
          tabIndex={-1}
          className={`overflow-hidden rounded-2xl border bg-white shadow-[0_24px_60px_-28px_rgba(31,41,51,0.22)] transition-all duration-300 focus:outline-none ${
            isHighlighted
              ? "border-[#4A6B5D] ring-4 ring-[#4A6B5D]/30"
              : "border-[#DDD5C8]"
          }`}
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDD5C8] bg-[#1E2B26] px-5 py-5 text-white sm:px-7 sm:py-6">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#B8D4C5]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Instant Layout &amp; Quote Qualifier · Cookeville Team</span>
              </div>
              <h2
                id="central-vac-assistant-heading"
                className="mt-2.5 font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl"
              >
                Ask the Upper Cumberland Central Vac Assistant
              </h2>
            </div>

            <button
              type="button"
              onClick={handleStartOver}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Start Over</span>
            </button>
          </div>

          {/* Qualification Progress Indicators */}
          <div className="grid grid-cols-3 gap-2 border-b border-[#ECE6DC] bg-[#FAF8F5] px-4 py-3 text-xs font-semibold sm:px-7 sm:text-sm">
            <div className="flex items-center gap-1.5 truncate">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                  step1Done
                    ? "bg-[#4A6B5D] text-white"
                    : "border border-[#CFC6B8] bg-white text-[#52606D]"
                }`}
              >
                1
              </span>
              <span
                className={
                  step1Done ? "text-[#1F2933] truncate" : "text-[#52606D] truncate"
                }
              >
                {lead.jobType || "Job Type"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                  step2Done
                    ? "bg-[#4A6B5D] text-white"
                    : "border border-[#CFC6B8] bg-white text-[#52606D]"
                }`}
              >
                2
              </span>
              <span
                className={
                  step2Done ? "text-[#1F2933] truncate" : "text-[#52606D] truncate"
                }
              >
                {lead.town || "Town & Scope"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                  step3Done
                    ? "bg-[#4A6B5D] text-white"
                    : "border border-[#CFC6B8] bg-white text-[#52606D]"
                }`}
              >
                3
              </span>
              <span
                className={
                  step3Done ? "text-[#1F2933] truncate" : "text-[#52606D] truncate"
                }
              >
                {step3Done ? "Ready" : "Contact Info"}
              </span>
            </div>
          </div>

          {/* Chat Transcript Container (Scoped Auto-Scroll) */}
          <div
            ref={chatScrollRef}
            aria-live="polite"
            className="max-h-[360px] min-h-[220px] space-y-3.5 overflow-y-auto bg-[#F9F7F3] px-4 py-5 sm:max-h-[400px] sm:px-7"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-[1.55] shadow-xs sm:max-w-[80%] sm:text-base ${
                      isUser
                        ? "rounded-br-sm bg-[#4A6B5D] text-white"
                        : "rounded-bl-sm border border-[#DDD5C8] bg-white text-[#1F2933]"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#DDD5C8] bg-white px-4 py-3 text-sm text-[#52606D]"
                  aria-label="Assistant is typing"
                >
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#4A6B5D] [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#4A6B5D] [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#4A6B5D]" />
                </div>
              </div>
            )}
          </div>

          {/* 4 One-Tap Starter Buttons */}
          {!submittedPayload && (
            <div className="border-t border-[#ECE6DC] bg-white px-4 pt-4 pb-2 sm:px-7">
              <p className="mb-2.5 text-xs font-semibold tracking-wide text-[#52606D] uppercase">
                Quick-Start Options
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {STARTER_ACTIONS.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    disabled={isTyping}
                    onClick={() => void sendMessage(action.prompt, action.jobType)}
                    className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#D4CCC0] bg-[#FAF8F5] px-4 py-2.5 text-left text-sm font-semibold text-[#1F2933] transition-all hover:border-[#4A6B5D] hover:bg-[#E9F0EC] hover:text-[#1E2B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] disabled:opacity-60 cursor-pointer"
                  >
                    <span>{action.label}</span>
                    <MessageSquare
                      className="h-4 w-4 shrink-0 text-[#4A6B5D]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Confirmation Summary Card (Step 4) */}
          {submittedPayload && (
            <div className="border-t border-[#DDD5C8] bg-[#F5F1EB] px-4 py-5 sm:px-7">
              {!isEditingSummary ? (
                <div className="rounded-2xl border border-[#4A6B5D]/35 bg-white p-5 shadow-xs sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {submitStatus === "error" ? (
                        <AlertCircle
                          className="mt-0.5 h-6 w-6 shrink-0 text-amber-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="mt-0.5 h-6 w-6 shrink-0 text-[#4A6B5D]"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <h3 className="font-display text-xl font-semibold text-[#1F2933]">
                          {submitStatus === "error"
                            ? "Quick Delivery Hiccup"
                            : "Request Ready for Our Cookeville Team"}
                        </h3>
                        <p className="mt-1 text-sm text-[#3A4652]">
                          {submitStatus === "error"
                            ? submitError
                            : `We'll follow up by ${submittedPayload.contactPref.toLowerCase()} shortly with next steps for your ${submittedPayload.jobType.toLowerCase()}.`}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        submittedPayload.jobType === "Repair"
                          ? "bg-[#ECE6DC] text-[#3A4652]"
                          : "bg-[#E9F0EC] text-[#385448]"
                      }`}
                    >
                      {submittedPayload.priority}
                    </span>
                  </div>

                  {submitStatus === "error" && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                      <a
                        href={TRACKING_PHONE_HREF}
                        className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span>Call {TRACKING_PHONE}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => void submitLeadPayload(lead)}
                        className="rounded-lg bg-[#4A6B5D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#385448] cursor-pointer"
                      >
                        Retry Sending
                      </button>
                    </div>
                  )}

                  <dl className="mt-5 grid grid-cols-1 gap-3 border-y border-[#ECE6DC] py-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-[#52606D]">Name</dt>
                      <dd className="mt-0.5 font-medium text-[#1F2933]">
                        {submittedPayload.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#52606D]">
                        Phone &amp; Preference
                      </dt>
                      <dd className="mt-0.5 font-medium text-[#1F2933] tabular-nums">
                        {submittedPayload.phone} ({submittedPayload.contactPref})
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#52606D]">
                        Project Type
                      </dt>
                      <dd className="mt-0.5 font-medium text-[#1F2933]">
                        {submittedPayload.jobType}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#52606D]">Town</dt>
                      <dd className="mt-0.5 font-medium text-[#1F2933]">
                        {submittedPayload.town}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-semibold text-[#52606D]">
                        Home Size / Stage / Details
                      </dt>
                      <dd className="mt-0.5 font-medium text-[#1F2933]">
                        {submittedPayload.homeSizeOrStage}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleBeginEdit}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CFC6B8] bg-white px-4 py-2 text-sm font-semibold text-[#1F2933] transition-colors hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                        <span>Edit Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleStartOver}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4A6B5D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#385448] cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Start Over</span>
                      </button>
                    </div>

                    {showLocalTestBadge && (
                      <p className="text-xs font-medium text-[#52606D]">
                        Local test mode — payload logged to console
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSaveEdit}
                  className="rounded-2xl border border-[#DDD5C8] bg-white p-5 sm:p-6"
                >
                  <h3 className="font-display text-lg font-semibold text-[#1F2933]">
                    Update Your Details
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#52606D]">
                        Job Type
                      </label>
                      <select
                        value={editDraft.jobType}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            jobType: e.target.value as AssistantJobType,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFC6B8] bg-white px-3 py-2.5 text-sm text-[#1F2933]"
                      >
                        <option value="New Build">New Build</option>
                        <option value="Retrofit">Retrofit</option>
                        <option value="Repair">Repair</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52606D]">
                        Town
                      </label>
                      <input
                        type="text"
                        value={editDraft.town}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            town: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFC6B8] bg-white px-3 py-2.5 text-sm text-[#1F2933]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52606D]">
                        Name
                      </label>
                      <input
                        type="text"
                        value={editDraft.name}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFC6B8] bg-white px-3 py-2.5 text-sm text-[#1F2933]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52606D]">
                        Phone (10+ digits)
                      </label>
                      <input
                        type="tel"
                        value={editDraft.phone}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFC6B8] bg-white px-3 py-2.5 text-sm text-[#1F2933]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52606D]">
                        Home Size / Stage / Issue
                      </label>
                      <input
                        type="text"
                        value={editDraft.homeSizeOrStage}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            homeSizeOrStage: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFC6B8] bg-white px-3 py-2.5 text-sm text-[#1F2933]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52606D]">
                        Preferred Contact
                      </label>
                      <select
                        value={editDraft.contactPref || "Call"}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            contactPref: e.target.value as ContactPref,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFC6B8] bg-white px-3 py-2.5 text-sm text-[#1F2933]"
                      >
                        <option value="Call">Call</option>
                        <option value="Text">Text</option>
                      </select>
                    </div>
                  </div>

                  {editPhoneError && (
                    <p className="mt-3 text-sm font-medium text-red-700">
                      {editPhoneError}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="submit"
                      disabled={submitStatus === "submitting"}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#4A6B5D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#385448] disabled:opacity-60 cursor-pointer"
                    >
                      {submitStatus === "submitting"
                        ? "Saving..."
                        : "Save & Update Request"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingSummary(false)}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#CFC6B8] bg-white px-4 py-2 text-sm font-semibold text-[#1F2933] hover:bg-[#FAF8F5] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Chat Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2.5 border-t border-[#ECE6DC] bg-white px-4 py-4 sm:px-7"
          >
            <label htmlFor="central-vac-chat-input" className="sr-only">
              Ask a question about central vacuum installation, retrofits, or repairs
            </label>
            <input
              id="central-vac-chat-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about cost, retrofits, framing timing, or share your town..."
              className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 py-2.5 text-[15px] text-[#1F2933] placeholder:text-[#64748B] focus:border-[#4A6B5D] focus:bg-white focus:outline-none sm:text-base"
            />
            <button
              type="submit"
              disabled={isTyping || !inputValue.trim()}
              aria-label="Send message"
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4A6B5D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#385448] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] disabled:opacity-50 cursor-pointer sm:px-5"
            >
              <span className="hidden sm:inline">Send</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
