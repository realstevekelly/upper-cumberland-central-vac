import React from "react";
import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import {
  BRAND_NAME,
  SITE_DOMAIN,
  TRACKING_PHONE,
  TRACKING_PHONE_HREF,
} from "../config/site";
import { SERVICE_LOCATIONS } from "../data/content";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1E2B26] pb-24 text-[#E2EAE6] md:pb-14">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-display text-2xl font-semibold tracking-tight text-white"
            >
              {BRAND_NAME}
            </Link>
            <p className="mt-4 max-w-md text-base leading-[1.65] text-[#CBD6D0]">
              Dedicated whole-home central vacuum installations for existing residences and custom new builds across Tennessee&apos;s Upper Cumberland.
            </p>
            <a
              href={TRACKING_PHONE_HREF}
              className="mt-6 inline-flex items-center gap-2.5 text-lg font-semibold text-white tabular-nums transition-colors hover:text-[#A7C4B5]"
            >
              <Phone className="h-5 w-5 text-[#A7C4B5]" aria-hidden="true" />
              <span>{TRACKING_PHONE}</span>
            </a>
          </div>

          {/* Service Cities */}
          <div className="md:col-span-5">
            <h2 className="font-sans text-base font-semibold text-white">
              Service Areas
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2.5 text-[15px] text-[#CBD6D0]">
              {SERVICE_LOCATIONS.map((area) => (
                <li key={area.slug}>
                  {area.hasDedicatedRoute ? (
                    <Link
                      to={`/${area.slug}`}
                      className="transition-colors hover:text-white hover:underline underline-offset-4"
                    >
                      {area.name}, TN
                    </Link>
                  ) : (
                    <span>{area.name}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h2 className="font-sans text-base font-semibold text-white">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-[#CBD6D0]">
              <li>
                <Link
                  to="/#solutions"
                  className="transition-colors hover:text-white"
                >
                  Solutions
                </Link>
              </li>
              <li>
                <Link
                  to="/#recent-work"
                  className="transition-colors hover:text-white"
                >
                  Recent Work
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="transition-colors hover:text-white">
                  Buyer FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/#central-vac-assistant"
                  className="transition-colors hover:text-white"
                >
                  Free Layout &amp; Quote
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-7 text-sm text-[#A9B9B0] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {BRAND_NAME}. All rights reserved.
          </p>
          <p>{SITE_DOMAIN}</p>
        </div>
      </div>
    </footer>
  );
}
