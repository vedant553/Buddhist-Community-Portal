import React from "react";
import Link from "next/link";
import { UI_COPY, type Locale } from "@/lib/i18n";
import { AMBEDKAR_QUOTES } from "@/lib/constants";
import { SocietyCrest } from "./BrandEmblems";

export interface FooterSettingsInfo {
  societyLegalNameEn: string;
  societyLegalNameMr: string;
  registrationNumber: string;
  charityTrustNumber: string;
  registeredAddressEn: string;
  registeredAddressMr: string;
  officialEmail: string;
  officialPhone: string;
  grievanceEmail: string;
  lastUpdatedAt: Date;
  tax80gNotice?: string;
  registrationDatePlace?: string;
}

export function SiteFooter({
  locale,
  settings,
}: {
  locale: Locale;
  settings: FooterSettingsInfo;
}) {
  const t = UI_COPY[locale];
  const societyName =
    locale === "mr" ? settings.societyLegalNameMr : settings.societyLegalNameEn;
  const address =
    locale === "mr"
      ? settings.registeredAddressMr
      : settings.registeredAddressEn;

  return (
    <footer className="mt-auto border-t-4 border-[#C98A1A]">
      <div className="bg-gradient-to-b from-[#0F294A] via-[#0B1F3A] to-[#091B33] text-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Identity & Official Particulars */}
            <div className="md:col-span-2 lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <SocietyCrest className="w-13 h-13 border-[#C98A1A]" />
                <div>
                  <p className="font-serif font-bold text-white text-base sm:text-lg leading-snug">
                    {societyName}
                  </p>
                  <p className="text-xs text-[#FDE68A] font-medium mt-0.5">
                    {t.greeting}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                {address}
              </p>

              <dl className="text-xs text-slate-300 space-y-2 border-t border-white/10 pt-3 max-w-md">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-medium text-slate-200 shrink-0">
                    {locale === "mr" ? "नोंदणी क्रमांक:" : "Society Reg. No.:"}
                  </dt>
                  <dd className="text-slate-400 text-right">{settings.registrationNumber}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-medium text-slate-200 shrink-0">
                    {locale === "mr"
                      ? "सार्वजनिक न्यास नोंदणी:"
                      : "Trust / Charity ID:"}
                  </dt>
                  <dd className="text-slate-400 text-right">{settings.charityTrustNumber}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-medium text-slate-200 shrink-0">
                    {locale === "mr" ? "अधिकृत ईमेल:" : "Official Email:"}
                  </dt>
                  <dd className="text-slate-300 text-right">
                    <a
                      href={`mailto:${settings.officialEmail}`}
                      className="hover:text-white underline underline-offset-2"
                    >
                      {settings.officialEmail}
                    </a>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-medium text-slate-200 shrink-0">
                    {locale === "mr" ? "हेल्पलाइन:" : "Official Phone:"}
                  </dt>
                  <dd className="text-slate-300 text-right tabular-nums">
                    <a
                      href={`tel:${settings.officialPhone.replace(/[^+\d]/g, "")}`}
                      className="hover:text-white"
                    >
                      {settings.officialPhone.split("(")[0].trim()}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Quick Services */}
            <div className="lg:col-span-2 space-y-3">
              <h2 className="font-semibold text-[#FDE68A] uppercase tracking-wider text-xs">
                {locale === "mr" ? "सेवा आणि कार्य" : "Services"}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/join-us" className="hover:text-white transition-colors">
                    {t.nav.joinUs}
                  </Link>
                </li>
                <li>
                  <Link href="/volunteer" className="hover:text-white transition-colors">
                    {t.nav.volunteer}
                  </Link>
                </li>
                <li>
                  <Link href="/get-help" className="hover:text-white transition-colors">
                    {t.nav.getHelp}
                  </Link>
                </li>
                <li>
                  <Link href="/education-careers" className="hover:text-white transition-colors">
                    {t.nav.opportunities}
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="hover:text-white transition-colors">
                    {t.nav.events}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Governance */}
            <div className="lg:col-span-2 space-y-3">
              <h2 className="font-semibold text-[#FDE68A] uppercase tracking-wider text-xs">
                {locale === "mr" ? "प्रशासन व पारदर्शकता" : "Governance"}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/about-us" className="hover:text-white transition-colors">
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link href="/our-work" className="hover:text-white transition-colors">
                    {t.nav.ourWork}
                  </Link>
                </li>
                <li>
                  <Link href="/transparency" className="hover:text-white transition-colors">
                    {t.nav.transparency}
                  </Link>
                </li>
                <li>
                  <Link href="/resources" className="hover:text-white transition-colors">
                    {t.nav.resources}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    {t.nav.contact}
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-white text-[#FDE68A] font-medium transition-colors">
                    {t.footer.adminPortal}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Statutory & Policies */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="font-semibold text-[#FDE68A] uppercase tracking-wider text-xs">
                {locale === "mr" ? "कायदेशीर व तक्रार कक्ष" : "Statutory & Policies"}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/legal#privacy" className="hover:text-white transition-colors">
                    {t.footer.privacy}
                  </Link>
                </li>
                <li>
                  <Link href="/legal#terms" className="hover:text-white transition-colors">
                    {t.footer.terms}
                  </Link>
                </li>
                <li>
                  <Link href="/legal#disclaimer" className="hover:text-white transition-colors">
                    {t.footer.disclaimer}
                  </Link>
                </li>
                <li>
                  <Link href="/legal#accessibility" className="hover:text-white transition-colors">
                    {t.footer.accessibility}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    {t.footer.grievance}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Quote strip */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <blockquote className="border-l-3 border-[#C98A1A] pl-4 py-2.5 bg-white/5 rounded-r-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p className="font-serif text-xs sm:text-sm text-white italic leading-relaxed">
                “{locale === "mr" ? AMBEDKAR_QUOTES.triad.mr : AMBEDKAR_QUOTES.triad.en}”
              </p>
              <footer className="text-xs text-[#FDE68A] font-medium shrink-0 sm:pr-3">
                —{" "}
                {locale === "mr"
                  ? AMBEDKAR_QUOTES.triad.attributionMr
                  : AMBEDKAR_QUOTES.triad.attributionEn}
              </footer>
            </blockquote>
          </div>

          {/* Bottom copyright bar */}
          <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
            <p className="tabular-nums">
              {locale === "mr" ? "शेवटचे अद्यतन:" : "Website last updated:"}{" "}
              {settings.lastUpdatedAt.toISOString().slice(0, 10)}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
