import React from "react";
import { Phone } from "lucide-react";
import {
  PRIMARY_CTA_LABEL,
  TRACKING_PHONE,
  TRACKING_PHONE_HREF,
} from "../config/site";

interface MobileStickyBarProps {
  onEstimateClick: () => void;
}

export default function MobileStickyBar({
  onEstimateClick,
}: MobileStickyBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DDD5C8] bg-white/95 px-3 py-2.5 shadow-[0_-8px_24px_-12px_rgba(31,41,51,0.18)] backdrop-blur-md md:hidden"
      role="region"
      aria-label="Quick contact actions"
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        <a
          href={TRACKING_PHONE_HREF}
          aria-label={`Call ${TRACKING_PHONE}`}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#CFC6B8] bg-[#F5F1EB] px-3.5 text-sm font-semibold text-[#1F2933]"
        >
          <Phone className="h-4 w-4 text-[#4A6B5D]" aria-hidden="true" />
          <span>Call</span>
        </a>
        <button
          type="button"
          onClick={onEstimateClick}
          className="inline-flex min-h-[46px] min-w-0 flex-1 items-center justify-center rounded-xl bg-[#4A6B5D] px-3.5 text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
        >
          {PRIMARY_CTA_LABEL}
        </button>
      </div>
    </div>
  );
}
