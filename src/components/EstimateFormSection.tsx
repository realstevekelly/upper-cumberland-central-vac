import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Phone,
} from "lucide-react";
import {
  QUALIFIER_BEST_TIMES,
  QUALIFIER_HOME_SIZES,
  QUALIFIER_PROJECT_OPTIONS,
  QUALIFIER_TIMELINES,
  QUALIFIER_TOWNS,
  TRACKING_PHONE,
  TRACKING_PHONE_HREF,
  type PriorityTag,
  type ProjectType,
  type QualifierBestTime,
  type QualifierHomeSize,
  type QualifierTimeline,
  type QualifierTown,
} from "../config/site";

const LEAD_WEBHOOK_URL =
  import.meta.env.VITE_WEBHOOK_URL ||
  import.meta.env.VITE_LEAD_WEBHOOK_URL ||
  "";

interface EstimateFormSectionProps {
  selectedProjectType?: ProjectType;
  defaultTown?: QualifierTown;
}

interface QualifierFormState {
  projectType: ProjectType | "";
  town: QualifierTown | "";
  homeSize: QualifierHomeSize | "";
  timeline: QualifierTimeline | "";
  name: string;
  phone: string;
  email: string;
  bestTime: QualifierBestTime;
}

interface LeadPayload {
  timestamp: string;
  priorityTag: PriorityTag;
  name: string;
  phone: string;
  email: string;
  town: string;
  projectType: string;
  homeSize: string;
  timeline: string;
  bestTime: string;
  status: "New";
  sourceUrl: string;
}

interface StepErrors {
  projectType?: string;
  town?: string;
  homeSize?: string;
  timeline?: string;
  name?: string;
  phone?: string;
  email?: string;
  submit?: string;
}

const STEP_LABELS: Record<1 | 2 | 3, string> = {
  1: "Project Type",
  2: "Location & Scope",
  3: "Contact Details",
};

const CONSULTATION_PROMISES = [
  "Plain-English estimate based on your actual floor plan",
  "Direct callback or text from a local Upper Cumberland specialist",
  "Zero pressure, zero call centers, and zero shared contact info",
];

function getPriorityTag(projectType: ProjectType | ""): PriorityTag {
  const match = QUALIFIER_PROJECT_OPTIONS.find(
    (option) => option.label === projectType
  );
  return match?.priorityTag ?? "INSTALL_10PCT";
}

export default function EstimateFormSection({
  selectedProjectType,
  defaultTown,
}: EstimateFormSectionProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<QualifierFormState>({
    projectType: selectedProjectType ?? "",
    town: defaultTown ?? "",
    homeSize: "",
    timeline: "",
    name: "",
    phone: "",
    email: "",
    bestTime: "Text Me First",
  });

  const [errors, setErrors] = useState<StepErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<LeadPayload | null>(
    null
  );
  const [showPreviewSummary, setShowPreviewSummary] = useState(false);

  useEffect(() => {
    if (defaultTown) {
      setFormData((prev) => ({
        ...prev,
        town: defaultTown,
      }));
    }
  }, [defaultTown]);

  useEffect(() => {
    if (selectedProjectType) {
      setFormData((prev) => ({
        ...prev,
        projectType: selectedProjectType,
      }));
      setErrors((prev) => ({ ...prev, projectType: undefined }));
      setSubmittedPayload(null);
      setStep(1);
    }
  }, [selectedProjectType]);

  const handleNextFromStep1 = () => {
    if (!formData.projectType) {
      setErrors({ projectType: "Please choose the option that fits your project." });
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    const nextErrors: StepErrors = {};
    if (!formData.town) {
      nextErrors.town = "Please select your town.";
    }
    if (!formData.homeSize) {
      nextErrors.homeSize = "Please select an approximate home size or Not Sure.";
    }
    if (!formData.timeline) {
      nextErrors.timeline = "Please select your preferred timeline.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStep(3);
  };

  const validateStep3 = (): StepErrors => {
    const nextErrors: StepErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = "Please enter your full name.";
    }

    const digits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      nextErrors.phone = "Please enter your phone number.";
    } else if (digits.length < 10) {
      nextErrors.phone = "Please enter a valid 10-digit phone number.";
    }

    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      nextErrors.email = "Please enter a valid email address or leave it blank.";
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateStep3();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload: LeadPayload = {
      timestamp: new Date().toISOString(),
      priorityTag: getPriorityTag(formData.projectType),
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      town: formData.town,
      projectType: formData.projectType,
      homeSize: formData.homeSize,
      timeline: formData.timeline,
      bestTime: formData.bestTime,
      status: "New",
      sourceUrl: window.location.href,
    };

    try {
      if (LEAD_WEBHOOK_URL) {
        await fetch(LEAD_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        });
      } else {
        console.log("Preview Mode Lead Payload:", payload);
        await new Promise((resolve) => setTimeout(resolve, 500));
      }

      setSubmittedPayload(payload);
      setShowPreviewSummary(false);
    } catch (err) {
      console.error("Prospect qualifier submission error:", err);
      setErrors({
        submit: `We couldn't send your project details right now. Please try again or call us directly at ${TRACKING_PHONE}.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedPayload(null);
    setShowPreviewSummary(false);
    setStep(1);
    setErrors({});
    setFormData({
      projectType: selectedProjectType ?? "",
      town: defaultTown ?? "",
      homeSize: "",
      timeline: "",
      name: "",
      phone: "",
      email: "",
      bestTime: "Text Me First",
    });
  };

  const isPreviewMode = !LEAD_WEBHOOK_URL;

  return (
    <section
      id="estimate"
      className="border-b border-[#DDD5C8] bg-[#F5F1EB] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: High-Trust Neighborly Consultation Details */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
              Free, Zero-Pressure Estimate
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl lg:text-[2.6rem]">
              Tell Us About Your Home or Build
            </h2>
            <p className="mt-4 text-lg leading-[1.65] text-[#3A4652]">
              Answer three quick steps so we know your home size, town, and project scope—then we&apos;ll reach out with clear, plain-English next steps.
            </p>

            <ul className="mt-7 space-y-3.5 text-base leading-[1.6] text-[#1F2933]">
              {CONSULTATION_PROMISES.map((promise) => (
                <li key={promise} className="flex items-start gap-3">
                  <Check
                    className="mt-1 h-5 w-5 shrink-0 text-[#4A6B5D]"
                    aria-hidden="true"
                  />
                  <span>{promise}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 border-t border-[#DDD5C8] pt-7">
              <p className="text-[15px] font-medium text-[#3A4652]">
                Prefer to talk directly with a specialist?
              </p>
              <a
                href={TRACKING_PHONE_HREF}
                className="mt-2 inline-flex items-center gap-2.5 font-display text-3xl font-semibold text-[#1F2933] tabular-nums transition-colors hover:text-[#4A6B5D]"
              >
                <Phone className="h-6 w-6 text-[#4A6B5D]" aria-hidden="true" />
                <span>{TRACKING_PHONE}</span>
              </a>
              <p className="mt-2 text-sm text-[#52606D]">
                Serving Cookeville, Crossville, Sparta, Baxter, Algood, Livingston &amp; Monterey
              </p>
            </div>
          </div>

          {/* Right Column: Elevated 3-Step Interactive Prospect Qualifier */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#DDD5C8] bg-white p-6 shadow-[0_24px_60px_-28px_rgba(31,41,51,0.18)] sm:p-10">
              {submittedPayload ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-6 text-center sm:py-8"
                >
                  <CheckCircle2
                    className="mx-auto h-14 w-14 text-[#4A6B5D]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-5 font-display text-3xl font-semibold text-[#1F2933]">
                    Project Details Received
                  </h3>
                  <p className="mx-auto mt-3.5 max-w-lg text-lg leading-[1.65] text-[#3A4652]">
                    Thank you, {submittedPayload.name}!{" "}
                    <span className="font-semibold text-[#1F2933]">
                      Shawn at Cookeville Vacuum Sales &amp; Service
                    </span>{" "}
                    has received your request and will follow up promptly.
                  </p>

                  {isPreviewMode && (
                    <div className="mx-auto mt-7 max-w-lg rounded-xl border border-[#DDD5C8] bg-[#FAF8F5] text-left">
                      <button
                        type="button"
                        onClick={() =>
                          setShowPreviewSummary((prev) => !prev)
                        }
                        aria-expanded={showPreviewSummary}
                        className="flex w-full min-h-[48px] items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#1F2933] hover:text-[#4A6B5D] cursor-pointer"
                      >
                        <span>Preview Mode: Lead Routing Summary</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#4A6B5D] transition-transform duration-150 ${
                            showPreviewSummary ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {showPreviewSummary && (
                        <dl className="grid grid-cols-1 gap-2.5 border-t border-[#E5DFD5] px-4 py-3.5 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-medium text-[#52606D]">
                              Assigned Priority Tag
                            </dt>
                            <dd className="mt-0.5 font-mono text-sm font-semibold text-[#4A6B5D]">
                              {submittedPayload.priorityTag}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-medium text-[#52606D]">
                              Town
                            </dt>
                            <dd className="mt-0.5 font-semibold text-[#1F2933]">
                              {submittedPayload.town}
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-xs font-medium text-[#52606D]">
                              Project Type
                            </dt>
                            <dd className="mt-0.5 font-semibold text-[#1F2933]">
                              {submittedPayload.projectType}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-medium text-[#52606D]">
                              Home Size / Inlets
                            </dt>
                            <dd className="mt-0.5 text-[#3A4652]">
                              {submittedPayload.homeSize}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-medium text-[#52606D]">
                              Timeline · Best Time
                            </dt>
                            <dd className="mt-0.5 text-[#3A4652]">
                              {submittedPayload.timeline} ·{" "}
                              {submittedPayload.bestTime}
                            </dd>
                          </div>
                        </dl>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#CFC6B8] bg-[#F5F1EB] px-6 py-3 text-base font-semibold text-[#1F2933] transition-colors hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <div>
                  {/* Progress Header */}
                  <div className="border-b border-[#ECE6DC] pb-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="text-sm font-semibold text-[#4A6B5D] tabular-nums">
                        Step {step} of 3
                      </p>
                      <p className="text-sm font-medium text-[#52606D]">
                        {STEP_LABELS[step]}
                      </p>
                    </div>
                    <div
                      className="mt-3 grid grid-cols-3 gap-2"
                      aria-hidden="true"
                    >
                      {[1, 2, 3].map((segment) => (
                        <div
                          key={segment}
                          className={`h-1.5 rounded-full transition-colors duration-200 ${
                            segment <= step ? "bg-[#4A6B5D]" : "bg-[#E7E1D7]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* STEP 1 — Project Type */}
                  {step === 1 && (
                    <div className="mt-7">
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-[#1F2933]">
                        What kind of central vac project can we help with?
                      </h3>
                      <p className="mt-1.5 text-[15px] text-[#52606D]">
                        Choose one option below to tailor your estimate.
                      </p>

                      <div
                        role="radiogroup"
                        aria-label="Project Type"
                        className="mt-6 space-y-3"
                      >
                        {QUALIFIER_PROJECT_OPTIONS.map((option) => {
                          const isSelected =
                            formData.projectType === option.label;
                          return (
                            <button
                              key={option.label}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  projectType: option.label,
                                }));
                                if (errors.projectType) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    projectType: undefined,
                                  }));
                                }
                              }}
                              className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] cursor-pointer sm:p-5 ${
                                isSelected
                                  ? "border-[#4A6B5D] bg-[#E9F0EC]/75"
                                  : "border-[#DDD5C8] bg-[#FAF8F5] hover:border-[#4A6B5D]/60 hover:bg-white"
                              }`}
                            >
                              <div>
                                <p className="text-base font-semibold leading-snug text-[#1F2933] sm:text-[17px]">
                                  {option.label}
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-[#52606D]">
                                  {option.description}
                                </p>
                              </div>
                              <span
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                  isSelected
                                    ? "border-[#4A6B5D] bg-[#4A6B5D] text-white"
                                    : "border-[#BFB7A9] bg-white"
                                }`}
                                aria-hidden="true"
                              >
                                {isSelected && <Check className="h-3.5 w-3.5" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {errors.projectType && (
                        <p
                          role="alert"
                          className="mt-3 text-sm font-medium text-[#9B2C2C]"
                        >
                          {errors.projectType}
                        </p>
                      )}

                      <div className="mt-7 flex justify-end">
                        <button
                          type="button"
                          onClick={handleNextFromStep1}
                          className="inline-flex w-full min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#4A6B5D] px-6 py-3.5 text-base font-semibold text-white shadow-[0_12px_24px_-12px_rgba(74,107,93,0.65)] transition-all duration-150 hover:bg-[#385448] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] cursor-pointer sm:w-auto"
                        >
                          <span>Continue to Location &amp; Scope</span>
                          <ArrowRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 2 — Location & Scope */}
                  {step === 2 && (
                    <div className="mt-7 space-y-6">
                      <div>
                        <h3 className="font-display text-2xl font-semibold tracking-tight text-[#1F2933]">
                          Where is the home and what is the scope?
                        </h3>
                        <p className="mt-1.5 text-[15px] text-[#52606D]">
                          Selected: {formData.projectType}
                        </p>
                      </div>

                      {/* Town Dropdown */}
                      <div>
                        <label
                          htmlFor="qualifier-town"
                          className="block text-[15px] font-semibold text-[#1F2933]"
                        >
                          Town <span className="text-[#4A6B5D]">*</span>
                        </label>
                        <select
                          id="qualifier-town"
                          value={formData.town}
                          onChange={(e) => {
                            setFormData((prev) => ({
                              ...prev,
                              town: e.target.value as QualifierTown | "",
                            }));
                            if (errors.town) {
                              setErrors((prev) => ({
                                ...prev,
                                town: undefined,
                              }));
                            }
                          }}
                          aria-invalid={Boolean(errors.town)}
                          className="mt-2 block w-full min-h-[52px] rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 py-3 text-base text-[#1F2933] transition-colors focus:border-[#4A6B5D] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#4A6B5D]/15"
                        >
                          <option value="">Select your town...</option>
                          {QUALIFIER_TOWNS.map((town) => (
                            <option key={town} value={town}>
                              {town}
                            </option>
                          ))}
                        </select>
                        {errors.town && (
                          <p className="mt-1.5 text-sm font-medium text-[#9B2C2C]">
                            {errors.town}
                          </p>
                        )}
                      </div>

                      {/* Home Size / Inlets */}
                      <div>
                        <p className="text-[15px] font-semibold text-[#1F2933]">
                          Home Size / Inlets{" "}
                          <span className="text-[#4A6B5D]">*</span>
                        </p>
                        <div
                          role="radiogroup"
                          aria-label="Home Size / Inlets"
                          className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                        >
                          {QUALIFIER_HOME_SIZES.map((size) => {
                            const isSelected = formData.homeSize === size;
                            return (
                              <button
                                key={size}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    homeSize: size,
                                  }));
                                  if (errors.homeSize) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      homeSize: undefined,
                                    }));
                                  }
                                }}
                                className={`min-h-[52px] rounded-xl border px-4 py-3 text-left text-[15px] font-medium transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-[#4A6B5D] bg-[#E9F0EC]/80 text-[#1F2933] font-semibold"
                                    : "border-[#DDD5C8] bg-[#FAF8F5] text-[#3A4652] hover:border-[#4A6B5D]/60 hover:bg-white"
                                }`}
                              >
                                {size}
                              </button>
                            );
                          })}
                        </div>
                        {errors.homeSize && (
                          <p className="mt-1.5 text-sm font-medium text-[#9B2C2C]">
                            {errors.homeSize}
                          </p>
                        )}
                      </div>

                      {/* Timeline */}
                      <div>
                        <p className="text-[15px] font-semibold text-[#1F2933]">
                          Timeline <span className="text-[#4A6B5D]">*</span>
                        </p>
                        <div
                          role="radiogroup"
                          aria-label="Timeline"
                          className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                        >
                          {QUALIFIER_TIMELINES.map((timeline) => {
                            const isSelected = formData.timeline === timeline;
                            return (
                              <button
                                key={timeline}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    timeline,
                                  }));
                                  if (errors.timeline) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      timeline: undefined,
                                    }));
                                  }
                                }}
                                className={`min-h-[50px] rounded-xl border px-3.5 py-3 text-center text-[15px] font-medium transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-[#4A6B5D] bg-[#E9F0EC]/80 text-[#1F2933] font-semibold"
                                    : "border-[#DDD5C8] bg-[#FAF8F5] text-[#3A4652] hover:border-[#4A6B5D]/60 hover:bg-white"
                                }`}
                              >
                                {timeline}
                              </button>
                            );
                          })}
                        </div>
                        {errors.timeline && (
                          <p className="mt-1.5 text-sm font-medium text-[#9B2C2C]">
                            {errors.timeline}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setErrors({});
                            setStep(1);
                          }}
                          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CFC6B8] bg-white px-5 py-3 text-base font-semibold text-[#1F2933] transition-colors hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          <span>Back</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleNextFromStep2}
                          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#4A6B5D] px-6 py-3.5 text-base font-semibold text-white shadow-[0_12px_24px_-12px_rgba(74,107,93,0.65)] transition-all duration-150 hover:bg-[#385448] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] cursor-pointer"
                        >
                          <span>Continue to Contact Details</span>
                          <ArrowRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 3 — Contact Details */}
                  {step === 3 && (
                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      className="mt-7 space-y-5"
                    >
                      <div>
                        <h3 className="font-display text-2xl font-semibold tracking-tight text-[#1F2933]">
                          Where should Shawn send your estimate?
                        </h3>
                        <p className="mt-1.5 text-[15px] text-[#52606D]">
                          {formData.town} · {formData.homeSize} ·{" "}
                          {formData.timeline}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="qualifier-name"
                            className="block text-[15px] font-semibold text-[#1F2933]"
                          >
                            Full Name <span className="text-[#4A6B5D]">*</span>
                          </label>
                          <input
                            id="qualifier-name"
                            name="name"
                            type="text"
                            required
                            autoComplete="name"
                            value={formData.name}
                            onChange={(e) => {
                              setFormData((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }));
                              if (errors.name) {
                                setErrors((prev) => ({
                                  ...prev,
                                  name: undefined,
                                }));
                              }
                            }}
                            placeholder="e.g. Sarah Mitchell"
                            aria-invalid={Boolean(errors.name)}
                            className="mt-2 block w-full min-h-[52px] rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 py-3 text-base text-[#1F2933] placeholder:text-[#7B8794] transition-colors focus:border-[#4A6B5D] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#4A6B5D]/15"
                          />
                          {errors.name && (
                            <p className="mt-1.5 text-sm font-medium text-[#9B2C2C]">
                              {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="qualifier-phone"
                            className="block text-[15px] font-semibold text-[#1F2933]"
                          >
                            Phone Number{" "}
                            <span className="text-[#4A6B5D]">*</span>
                          </label>
                          <input
                            id="qualifier-phone"
                            name="phone"
                            type="tel"
                            required
                            autoComplete="tel"
                            value={formData.phone}
                            onChange={(e) => {
                              setFormData((prev) => ({
                                ...prev,
                                phone: e.target.value,
                              }));
                              if (errors.phone) {
                                setErrors((prev) => ({
                                  ...prev,
                                  phone: undefined,
                                }));
                              }
                            }}
                            placeholder="(931) 555-0142"
                            aria-invalid={Boolean(errors.phone)}
                            className="mt-2 block w-full min-h-[52px] rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 py-3 text-base text-[#1F2933] placeholder:text-[#7B8794] transition-colors focus:border-[#4A6B5D] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#4A6B5D]/15"
                          />
                          {errors.phone && (
                            <p className="mt-1.5 text-sm font-medium text-[#9B2C2C]">
                              {errors.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="qualifier-email"
                          className="block text-[15px] font-semibold text-[#1F2933]"
                        >
                          Email{" "}
                          <span className="font-normal text-[#52606D]">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="qualifier-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={(e) => {
                            setFormData((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }));
                            if (errors.email) {
                              setErrors((prev) => ({
                                ...prev,
                                email: undefined,
                              }));
                            }
                          }}
                          placeholder="you@example.com"
                          aria-invalid={Boolean(errors.email)}
                          className="mt-2 block w-full min-h-[52px] rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 py-3 text-base text-[#1F2933] placeholder:text-[#7B8794] transition-colors focus:border-[#4A6B5D] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#4A6B5D]/15"
                        />
                        {errors.email && (
                          <p className="mt-1.5 text-sm font-medium text-[#9B2C2C]">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      {/* Best Time to Reach */}
                      <div>
                        <p className="text-[15px] font-semibold text-[#1F2933]">
                          Best Time to Reach
                        </p>
                        <div
                          role="radiogroup"
                          aria-label="Best Time to Reach"
                          className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                        >
                          {QUALIFIER_BEST_TIMES.map((timeOption) => {
                            const isSelected =
                              formData.bestTime === timeOption;
                            return (
                              <button
                                key={timeOption}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    bestTime: timeOption,
                                  }))
                                }
                                className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-center text-[15px] font-medium transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-[#4A6B5D] bg-[#E9F0EC]/80 text-[#1F2933] font-semibold"
                                    : "border-[#DDD5C8] bg-[#FAF8F5] text-[#3A4652] hover:border-[#4A6B5D]/60 hover:bg-white"
                                }`}
                              >
                                {timeOption}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {errors.submit && (
                        <div
                          role="alert"
                          className="rounded-xl border border-[#FEB2B2] bg-[#FFF5F5] px-4 py-3.5 text-[15px] text-[#9B2C2C]"
                        >
                          {errors.submit}
                        </div>
                      )}

                      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setErrors({});
                            setStep(2);
                          }}
                          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CFC6B8] bg-white px-5 py-3 text-base font-semibold text-[#1F2933] transition-colors hover:border-[#4A6B5D] hover:text-[#4A6B5D] cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          <span>Back</span>
                        </button>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex flex-1 min-h-[56px] items-center justify-center gap-2.5 rounded-xl bg-[#4A6B5D] px-6 py-4 text-base font-semibold text-white shadow-[0_14px_28px_-12px_rgba(74,107,93,0.65)] transition-all duration-150 hover:bg-[#385448] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] cursor-pointer"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2
                                className="h-5 w-5 animate-spin"
                                aria-hidden="true"
                              />
                              <span>Sending Project Details...</span>
                            </>
                          ) : (
                            <span>Send My Project Details to Shawn</span>
                          )}
                        </button>
                      </div>

                      <p className="text-center text-sm text-[#52606D]">
                        Direct to our local Upper Cumberland team—your information is never sold or shared.
                      </p>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
