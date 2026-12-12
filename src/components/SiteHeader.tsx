"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, PhoneCall, ShieldCheck, X } from "lucide-react";
import { PanchsheelRibbon, SocietyCrest } from "./BrandEmblems";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { UI_COPY, type Locale } from "@/lib/i18n";

export function SiteHeader({
  locale,
  societyName,
  officialPhone,
}: {
  locale: Locale;
  societyName: string;
  officialPhone: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const t = UI_COPY[locale];

  const servicesLinks = [
    {
      href: "/our-work",
      label: t.nav.ourWork,
      desc:
        locale === "mr"
          ? "सहा मुख्य सामाजिक व शैक्षणिक उपक्रम"
          : "Six community welfare & education pillars",
    },
    {
      href: "/education-careers",
      label: t.nav.opportunities,
      desc:
        locale === "mr"
          ? "प्रमाणित शिष्यवृत्ती व रोजगार संधी"
          : "Verified scholarships, exams & jobs",
    },
    {
      href: "/get-help",
      label: t.nav.getHelp,
      desc:
        locale === "mr"
          ? "गोपनीय शैक्षणिक व कल्याणकारी मार्गदर्शन"
          : "Private welfare referral pathway",
    },
    {
      href: "/resources",
      label: t.nav.resources,
      desc:
        locale === "mr"
          ? "मार्गदर्शक पुस्तिका व सूचना संग्रह"
          : "Guides, checklists & notice archive",
    },
  ];

  const isServicesActive = servicesLinks.some((s) =>
    pathname?.startsWith(s.href),
  );

  const navLinkClass = (href: string) => {
    const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
    return `px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
      active
        ? "text-[#0F294A] bg-[#FEF3C7]/60 font-semibold"
        : "text-[#334155] hover:text-[#0F294A] hover:bg-slate-100/60"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 backdrop-blur-md shadow-sm">
      <PanchsheelRibbon />

      <div className="bg-[#0B1F3A] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-[#FDE68A] shrink-0">
              {t.greeting}
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-200 truncate max-w-md">
              {societyName}
            </span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <a
              href={`tel:${officialPhone.replace(/[^+\d]/g, "")}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span className="tabular-nums">{officialPhone.split("(")[0].trim()}</span>
            </a>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white border-l border-white/20 pl-3 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>{t.nav.admin}</span>
            </Link>

            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3 gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 min-w-0 group"
            onClick={() => setMobileOpen(false)}
          >
            <SocietyCrest className="w-11 h-11 sm:w-12 sm:h-12 transition-transform duration-200 group-hover:scale-105" />
            <div className="min-w-0">
              <p className="font-serif font-bold text-[#0F294A] text-sm sm:text-base leading-tight truncate group-hover:text-[#1D4ED8] transition-colors">
                {locale === "mr" ? t.societyShort : societyName}
              </p>
              <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
                {locale === "mr"
                  ? "नागपूर • विदर्भ समाज कल्याण व शैक्षणिक न्यास"
                  : "Vidarbha Charitable & Social Welfare Organisation"}
              </p>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            <Link href="/" className={navLinkClass("/")}>
              {t.nav.home}
            </Link>
            <Link href="/about-us" className={navLinkClass("/about-us")}>
              {t.nav.about}
            </Link>

            <div className="relative" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
              <button
                type="button"
                onClick={() => setServicesOpen((prev) => !prev)}
                aria-expanded={servicesOpen}
                className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isServicesActive
                    ? "text-[#0F294A] bg-[#FEF3C7]/60 font-semibold"
                    : "text-[#334155] hover:text-[#0F294A] hover:bg-slate-100/60"
                }`}
              >
                <span>{locale === "mr" ? "उपक्रम व सेवा" : "Services"}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    servicesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-2 space-y-1">
                    {servicesLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setServicesOpen(false)}
                        className="block px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="text-sm font-semibold text-[#0F294A]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#64748B]">{item.desc}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/events" className={navLinkClass("/events")}>
              {t.nav.events}
            </Link>
            <Link href="/transparency" className={navLinkClass("/transparency")}>
              {t.nav.transparency}
            </Link>
            <Link href="/contact" className={navLinkClass("/contact")}>
              {t.nav.contact}
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/volunteer"
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-[#0F294A] border border-slate-300 rounded-lg hover:border-[#0F294A] hover:bg-slate-50 transition-all"
            >
              {t.nav.volunteer}
            </Link>
            <Link
              href="/join-us"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#0F294A] border-b-2 border-[#C98A1A] rounded-lg shadow-xs transition-all"
            >
              {t.nav.joinUs}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center p-2.5 rounded-lg border border-slate-300 text-[#0F294A] hover:bg-slate-50 cursor-pointer"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 max-h-[85vh] overflow-y-auto"
        >
          {[
            { href: "/", label: t.nav.home },
            { href: "/about-us", label: t.nav.about },
            ...servicesLinks.map((s) => ({ href: s.href, label: s.label })),
            { href: "/events", label: t.nav.events },
            { href: "/transparency", label: t.nav.transparency },
            { href: "/contact", label: t.nav.contact },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2.5 text-base font-medium text-[#0F172A] hover:bg-slate-50 rounded-lg"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-200 grid grid-cols-2 gap-2.5">
            <Link
              href="/volunteer"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2.5 text-sm font-semibold border border-[#0F294A] text-[#0F294A] rounded-lg"
            >
              {t.nav.volunteer}
            </Link>
            <Link
              href="/join-us"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2.5 text-sm font-semibold bg-[#0F294A] text-white rounded-lg"
            >
              {t.nav.joinUs}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
