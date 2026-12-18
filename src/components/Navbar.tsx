import React from "react";
import { Link, useLocation } from "react-router-dom";
import { BRAND_SHORT_NAME, PRIMARY_CTA_LABEL } from "../config/site";

interface NavbarProps {
  onEstimateClick?: () => void;
}

export default function Navbar({ onEstimateClick }: NavbarProps) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const handleSectionLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    if (isHome) {
      e.preventDefault();
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleEstimate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onEstimateClick) {
      e.preventDefault();
      onEstimateClick();
      return;
    }
    handleSectionLink(e, "central-vac-assistant");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD5C8]/90 bg-[#F5F1EB]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-8 sm:px-8 md:h-20">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to="/"
          className="font-display text-base font-semibold tracking-tight text-[#1F2933] truncate sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A6B5D]"
        >
          {BRAND_SHORT_NAME}
        </Link>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-9 text-[15px] font-medium text-[#3A4652]"
        >
          <Link
            to="/#solutions"
            onClick={(e) => handleSectionLink(e, "solutions")}
            className="whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#1F2933] hover:underline underline-offset-8 decoration-[#4A6B5D] decoration-2"
          >
            Solutions
          </Link>
          <Link
            to="/#recent-work"
            onClick={(e) => handleSectionLink(e, "recent-work")}
            className="whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#1F2933] hover:underline underline-offset-8 decoration-[#4A6B5D] decoration-2"
          >
            Recent Work
          </Link>
          <Link
            to="/#service-area"
            onClick={(e) => handleSectionLink(e, "service-area")}
            className="whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#1F2933] hover:underline underline-offset-8 decoration-[#4A6B5D] decoration-2"
          >
            Service Area
          </Link>
          <Link
            to="/#faq"
            onClick={(e) => handleSectionLink(e, "faq")}
            className="whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#1F2933] hover:underline underline-offset-8 decoration-[#4A6B5D] decoration-2"
          >
            FAQ
          </Link>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden shrink-0 sm:block">
          <Link
            to="/#central-vac-assistant"
            onClick={handleEstimate}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#4A6B5D] px-5 py-2.5 text-[15px] font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_8px_20px_-8px_rgba(74,107,93,0.55)] transition-all duration-150 hover:bg-[#385448] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D]"
          >
            {PRIMARY_CTA_LABEL}
          </Link>
        </div>
      </div>
    </header>
  );
}
