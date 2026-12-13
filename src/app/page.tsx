import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  HandHeart,
  MapPin,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { Section } from "@/components/Section";
import { DharmachakraSvg } from "@/components/BrandEmblems";
import { prisma } from "@/lib/prisma";
import { getRequestLocale } from "@/lib/locale-server";
import { UI_COPY } from "@/lib/i18n";
import { AMBEDKAR_QUOTES, VIDARBHA_DISTRICTS } from "@/lib/constants";
import { getSiteSettings, safeQuery } from "@/lib/site-data";

function formatShortDate(date: Date, locale: "en" | "mr") {
  return date.toLocaleDateString(locale === "mr" ? "mr-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const t = UI_COPY[locale];

  const [
    settings,
    announcements,
    programmes,
    upcomingEvents,
    activeMembersCount,
    volunteersCount,
    opportunitiesCount,
  ] = await Promise.all([
    getSiteSettings(),
    safeQuery(
      () =>
        prisma.announcement.findMany({
          where: { isArchived: false },
          orderBy: [{ isUrgent: "desc" }, { publishedAt: "desc" }],
          take: 3,
        }),
      [],
    ),
    safeQuery(
      () =>
        prisma.programme.findMany({
          where: { isPublished: true },
          orderBy: { createdAt: "asc" },
          take: 6,
        }),
      [],
    ),
    safeQuery(
      () =>
        prisma.event.findMany({
          where: { isPublished: true },
          orderBy: { eventDate: "asc" },
          take: 3,
        }),
      [],
    ),
    safeQuery(() => prisma.member.count({ where: { status: "ACTIVE" } }), 0),
    safeQuery(() => prisma.volunteerApplication.count(), 0),
    safeQuery(
      () => prisma.opportunity.count({ where: { isArchived: false } }),
      0,
    ),
  ]);

  const pillarIcons: Record<string, React.ReactNode> = {
    EDUCATION: <BookOpen className="w-5 h-5 text-[#1D4ED8]" />,
    EMPLOYMENT: <Briefcase className="w-5 h-5 text-[#0F766E]" />,
    WELFARE: <HandHeart className="w-5 h-5 text-[#9A650C]" />,
    WOMEN_YOUTH: <Users className="w-5 h-5 text-[#1D4ED8]" />,
    AWARENESS: <Scale className="w-5 h-5 text-[#0F294A]" />,
    COMMUNITY: <MapPin className="w-5 h-5 text-[#0F766E]" />,
  };

  return (
    <PublicShell locale={locale}>
      {/* 1. Editorial Hero — fits cleanly in one viewport */}
      <section className="relative overflow-hidden min-h-[calc(100svh-104px)] flex items-center py-10 sm:py-12">
        <div className="absolute inset-0 bg-gradient-to-br from-[#091B33] via-[#0F294A] to-[#173B69]" />
        <div className="pointer-events-none absolute -top-24 left-[10%] text-white opacity-[0.06]" aria-hidden="true">
          <DharmachakraSvg className="w-[620px] h-[620px]" />
        </div>
        <div className="pointer-events-none absolute -bottom-24 -right-24 text-[#C98A1A]/10" aria-hidden="true">
          <DharmachakraSvg className="w-[460px] h-[460px]" />
        </div>
        <div className="radial-glow" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
            <div className="lg:col-span-6 space-y-5">
              <h1
                className="reveal font-serif text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-bold leading-[1.15] text-white tracking-tight"
                style={{ animationDelay: "0.05s" }}
              >
                {t.hero.title}
              </h1>

              <p
                className="reveal text-base sm:text-lg text-slate-200 leading-relaxed"
                style={{ animationDelay: "0.15s" }}
              >
                {t.hero.subtitle}
              </p>

              <div
                className="reveal flex flex-wrap gap-3 pt-1"
                style={{ animationDelay: "0.25s" }}
              >
                <Link
                  href="/join-us"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#C98A1A] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-base shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5"
                >
                  <span>{t.hero.ctaJoin}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/get-help"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white text-[#0F294A] hover:bg-slate-100 font-semibold text-sm sm:text-base shadow-sm transition-all hover:-translate-y-0.5"
                >
                  <span>{t.hero.ctaHelp}</span>
                </Link>
                <Link
                  href="/education-careers"
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-white/30 text-white hover:bg-white/10 font-semibold text-sm sm:text-base transition-colors"
                >
                  <span>
                    {locale === "mr" ? "शिष्यवृत्ती व नोकऱ्या" : "Scholarships & Jobs"}
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl">
                <Image
                  src="/images/hero-community.jpg"
                  alt="Students and mentor collaborating in a Vidarbha community study center"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091B33]/50 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Latest Announcements & Urgent Notices — compact strip */}
      <Section size="sm" reveal revealDelay={0.15} className="!py-7 sm:!py-9">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9A650C]">
              <Bell className="w-3.5 h-3.5" />
              {locale === "mr" ? "अधिकृत अद्यतने" : "Official Updates"}
            </span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#0F294A]">
              {locale === "mr"
                ? "ताज्या सूचना आणि घोषणा"
                : "Latest Announcements & Notices"}
            </h2>
          </div>
          <Link
            href="/resources"
            className="text-xs sm:text-sm font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
          >
            <span>{locale === "mr" ? "सर्व सूचना व संग्रह" : "All notices & archive"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {announcements.map((item) => (
            <article
              key={item.id}
              className={`card-outlined hover-lift p-4 flex flex-col justify-between ${
                item.isUrgent ? "border-t-3 border-t-[#C98A1A]" : "border-t-3 border-t-[#0F294A]"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-semibold ${
                      item.isUrgent
                        ? "bg-amber-50 text-amber-900 border border-amber-200"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.isUrgent && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    )}
                    {item.category}
                  </span>
                  <time
                    dateTime={item.publishedAt.toISOString()}
                    className="text-[#64748B] tabular-nums"
                  >
                    {formatShortDate(item.publishedAt, locale)}
                  </time>
                </div>
                <h3 className="font-semibold text-[#0F294A] text-sm leading-snug">
                  {locale === "mr" ? item.titleMr : item.titleEn}
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                  {locale === "mr" ? item.summaryMr : item.summaryEn}
                </p>
              </div>
              {item.sourceLabel && (
                <p className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] text-[#64748B] font-medium truncate">
                  {locale === "mr" ? "जारीकर्ता:" : "Issued by:"} {item.sourceLabel}
                </p>
              )}
            </article>
          ))}
        </div>
      </Section>

      {/* 5. Mission pillars — bento-style photo-led grid */}
      <Section size="lg" reveal revealDelay={0.5} className="bg-white border-y border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9A650C]">
              {locale === "mr" ? "आमचे कार्यक्षेत्र" : "Our Six Mission Pillars"}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {locale === "mr"
                ? "शिक्षण, रोजगार, कल्याण आणि समाज संघटन"
                : "Community Programmes Across Vidarbha"}
            </h2>
          </div>
          <Link
            href="/our-work"
            className="text-sm font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
          >
            <span>{locale === "mr" ? "सर्व ६ उपक्रम पहा" : "View full programme guide"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Link
            href="/our-work#women-youth-empowerment"
            className="card-full hover-lift group relative overflow-hidden flex flex-col justify-end min-h-[300px] sm:min-h-[320px] shadow-md"
          >
            <Image
              src="/images/women-youth-workshop.jpg"
              alt="Women and youth participating in a Vidarbha career and skills workshop"
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091B33]/95 via-[#0F294A]/70 to-[#0F294A]/15" />
            <div className="relative z-10 p-6 sm:p-7 text-white space-y-2">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                {locale === "mr" ? "शिक्षण व सक्षमीकरण" : "Education & Empowerment"}
              </span>
              <h3 className="font-serif font-bold text-lg sm:text-xl leading-snug">
                {locale === "mr"
                  ? "महिला, युवक कौशल्य विकास व करिअर मार्गदर्शन"
                  : "Women, Youth Skills & Career Mentoring"}
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                {locale === "mr"
                  ? "डिजिटल साक्षरता, स्पर्धा परीक्षा कार्यशाळा आणि आर्थिक साक्षरता उपक्रम."
                  : "Digital literacy workshops, financial literacy, and verified career mentoring."}
              </p>
              <span className="pt-2 text-xs font-semibold text-[#FDE68A] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>{locale === "mr" ? "अधिक माहिती" : "Read programme"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            href="/our-work#community-welfare-referrals"
            className="card-full hover-lift group relative overflow-hidden flex flex-col justify-end min-h-[300px] sm:min-h-[320px] shadow-md"
          >
            <Image
              src="/images/welfare-helpdesk.jpg"
              alt="Community volunteers assisting a student and parent at a Society help desk"
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B3B36]/95 via-[#0F766E]/70 to-[#0F294A]/15" />
            <div className="relative z-10 p-6 sm:p-7 text-white space-y-2">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                {locale === "mr" ? "समुदाय कल्याण" : "Welfare & Support Desk"}
              </span>
              <h3 className="font-serif font-bold text-lg sm:text-xl leading-snug">
                {locale === "mr"
                  ? "कौटुंबिक मदत, शिष्यवृत्ती सहाय्य व आरोग्य शिबिरे"
                  : "Student Aid, Health Drives & Confidential Referrals"}
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                {locale === "mr"
                  ? "गरजू कुटुंबांसाठी गोपनीय केस मार्गदर्शन आणि शासकीय योजना सहाय्य."
                  : "DPDP-protected caseworker assistance and verified public scheme guidance."}
              </p>
              <span className="pt-2 text-xs font-semibold text-[#FDE68A] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>{locale === "mr" ? "अधिक माहिती" : "Read programme"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {programmes.map((prog) => (
            <article
              key={prog.id}
              className="card-ghost hover-lift p-5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                    {pillarIcons[prog.pillarCode] ?? (
                      <BookOpen className="w-5 h-5 text-[#0F294A]" />
                    )}
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-[#475569]">
                    {prog.districtsCovered}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base text-[#0F294A]">
                  {locale === "mr" ? prog.titleMr : prog.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {locale === "mr" ? prog.objectiveMr : prog.objectiveEn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[#64748B] truncate max-w-[175px]">
                  {prog.responsibleOffice}
                </span>
                <Link
                  href={`/our-work#${prog.slug}`}
                  className="font-semibold text-[#1D4ED8] hover:underline shrink-0"
                >
                  {locale === "mr" ? "तपशील →" : "Details →"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* 6. Upcoming Events — calendar grid with date badges */}
      <Section size="lg" reveal revealDelay={0.6} className="bg-white border-y border-slate-200">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                {locale === "mr" ? "समाज दिनदर्शिका" : "Community Calendar"}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
                {locale === "mr"
                  ? "आगामी कार्यक्रम आणि कार्यशाळा"
                  : "Upcoming Programmes & Events"}
              </h2>
            </div>
            <Link
              href="/events"
              className="text-sm font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
            >
              <span>{locale === "mr" ? "सर्व कार्यक्रम व नोंदणी" : "Full calendar & register"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingEvents.map((evt) => {
              const day = evt.eventDate.toLocaleDateString("en-IN", { day: "2-digit" });
              const month = evt.eventDate
                .toLocaleDateString("en-IN", { month: "short" })
                .toUpperCase();
              return (
                <article
                  key={evt.id}
                  className="card-outlined hover-lift p-5 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-14 h-14 rounded-xl bg-[#0F294A] text-white flex flex-col items-center justify-center shrink-0 border-b-3 border-[#C98A1A]">
                        <span className="text-lg font-bold leading-none tabular-nums">
                          {day}
                        </span>
                        <span className="text-[10px] font-semibold tracking-wider text-[#FDE68A] mt-0.5">
                          {month}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8]">
                          {evt.district}
                        </span>
                        <h3 className="font-serif font-bold text-base text-[#0F294A] leading-snug">
                          {locale === "mr" ? evt.titleMr : evt.titleEn}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {locale === "mr" ? evt.descriptionMr : evt.descriptionEn}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#64748B] truncate">
                      {locale === "mr" ? evt.venueMr : evt.venueEn}
                    </span>
                    <Link
                      href={`/events?register=${evt.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold shrink-0 transition-colors"
                    >
                      {locale === "mr" ? "नोंदणी करा" : "Register"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Section>

      {/* 7. Membership — stepper visual + membership portal CTA (no pricing on homepage) */}
      <Section size="lg" reveal revealDelay={0.7}>
        <div className="card-ghost p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A650C]">
                {locale === "mr"
                  ? "सदस्यत्व आणि नूतनीकरण"
                  : "Membership & Annual Renewal"}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F294A]">
                {t.membership.title}
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                {t.membership.subtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(locale === "mr"
                  ? [
                      "प्राथमिक माहिती, स्वयं-घोषणापत्र आणि जात प्रमाणपत्र दस्तऐवज (PDF/JPG/PNG) अपलोड करा.",
                      "अधिकृत पदाधिकारी पात्रता आणि जात प्रमाणपत्राची पडताळणी करतील (स्वयंचलित मंजुरी नाही).",
                      "पात्रता मंजूर झाल्यावर सोसायटीच्या यूपीआयद्वारे सदस्यत्व शुल्क भरून UPI संदर्भ क्रमांक (UTR) नोंदवा.",
                      "वित्त समीक्षक (Finance Reviewer) यूपीआय संदर्भ तपासून अधिकृत सदस्यत्व क्रमांक, पावती आणि पीडीएफ प्रमाणपत्र देतील.",
                    ]
                  : [
                      "Submit application details, self-declaration, and Caste Certificate document (PDF/JPG/PNG).",
                      "Office-bearer verifies eligibility and Caste Certificate (no automatic approval).",
                      "Once approved, complete the membership contribution via Society UPI and submit your UPI Reference (UTR).",
                      "Finance Reviewer verifies the UPI reference and issues your official Membership ID, Receipt, and PDF Certificate.",
                    ]
                ).map((stepText, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F4] border border-slate-200"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-[#0F172A] leading-relaxed">{stepText}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-xl bg-[#0F294A] text-white space-y-3 border-l-4 border-[#C98A1A] shadow-md">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FDE68A] block">
                  {locale === "mr"
                    ? "अधिकृत सदस्यत्व पोर्टल"
                    : "Verified Membership Gateway"}
                </span>
                <h3 className="font-serif text-xl font-bold leading-snug">
                  {locale === "mr"
                    ? "नवीन सदस्यत्व अर्ज किंवा वार्षिक नूतनीकरण"
                    : "Apply for Membership or Annual Renewal"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {locale === "mr"
                    ? "सदस्यत्व शुल्क तपशील, पात्रता अटी, यूपीआय (UPI) भरणा टप्पे आणि प्रमाणपत्र डाउनलोड सुविधा पुढील सदस्यत्व पृष्ठावर उपलब्ध आहेत."
                    : "View membership contribution details, eligibility requirements, post-approval UPI instructions, and certificate download on the membership page."}
                </p>
                <ul className="space-y-1.5 text-xs text-slate-200 pt-1">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C98A1A]" />
                    <span>
                      {locale === "mr"
                        ? "DPDP सुरक्षित दस्तऐवज पडताळणी"
                        : "DPDP-protected document verification"}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C98A1A]" />
                    <span>
                      {locale === "mr"
                        ? "वित्त समीक्षक पडताळणीनंतर अधिकृत प्रमाणपत्र"
                        : "Official Membership ID & PDF Certificate"}
                    </span>
                  </li>
                </ul>
              </div>

              <Link
                href="/join-us"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#0F294A] text-white font-semibold text-sm shadow-sm transition-all"
              >
                <span>
                  {locale === "mr"
                    ? "सदस्यत्वासाठी अर्ज किंवा नूतनीकरण करा →"
                    : "Proceed to Membership & Renewal →"}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* 8. Stats band — full-width dark band with counter stats */}
      <section className="relative overflow-hidden bg-[#091B33] text-white py-14">
        <Image
          src="/images/deekshabhoomi-heritage.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-15"
        />
        <div className="radial-glow-blue" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                {locale === "mr"
                  ? "पारदर्शक समुदाय स्थिती अहवाल"
                  : "Verified Portal & Reach Snapshot"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {locale === "mr"
                  ? "स्रोत: थेट सोसायटी डेटाबेस (अंदाजित आकडे नाही) • अहवाल कालावधी: २०२६-२७"
                  : "Source: Live Society Database Records (Verified counts only — no estimates) • Period: FY 2026-27"}
              </p>
            </div>
            <Link
              href="/transparency"
              className="text-xs font-semibold text-[#FDE68A] hover:underline"
            >
              {locale === "mr"
                ? "पारदर्शकता व धोरणे पहा →"
                : "View definitions & disclosures →"}
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                val: activeMembersCount,
                label:
                  locale === "mr"
                    ? "सक्रिय प्रमाणित सदस्य"
                    : "Verified Active Members",
              },
              {
                val: volunteersCount,
                label:
                  locale === "mr"
                    ? "नोंदणीकृत स्वयंसेवक"
                    : "Registered Volunteers",
              },
              {
                val: opportunitiesCount,
                label:
                  locale === "mr"
                    ? "प्रमाणित शिष्यवृत्ती व संधी"
                    : "Verified Opportunities",
              },
              {
                val: 11,
                label:
                  locale === "mr"
                    ? "विदर्भातील सर्व जिल्हे"
                    : "Vidarbha Districts Covered",
              },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-5"
              >
                <p className="text-3xl sm:text-4xl font-bold tabular-nums text-[#FDE68A]">
                  {stat.val}
                </p>
                <p className="text-xs sm:text-sm text-slate-200 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Transparency & Vidarbha District Network */}
      <Section size="lg" reveal revealDelay={0.8}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-outlined p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0F766E]">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                {locale === "mr"
                  ? "पारदर्शकता आणि प्रशासन केंद्र"
                  : "Transparency & Accountability"}
              </h2>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              {locale === "mr"
                ? "सोसायटीचे वार्षिक अहवाल, लेखापरीक्षित हिशेब, DPDP गोपनीयता धोरण, व नोंदणी तपशील पाहण्यासाठी पारदर्शकता केंद्राला भेट द्या."
                : "Access governance policies, DPDP Caste Certificate safeguards, editable Society registration details, and annual disclosure schedules."}
            </p>
            <div className="text-xs text-[#475569] bg-[#FAF8F4] border border-slate-200 rounded-xl p-4 space-y-1.5">
              <p>
                <strong className="text-[#0F294A]">
                  {locale === "mr" ? "नोंदणी क्रमांक:" : "Registration Status:"}
                </strong>{" "}
                {settings.registrationNumber}
              </p>
              <p>
                <strong className="text-[#0F294A]">
                  {locale === "mr" ? "देणगी स्थिती:" : "Online Donations:"}
                </strong>{" "}
                {settings.tax80gNotice}
              </p>
            </div>
            <Link
              href="/transparency"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>
                {locale === "mr"
                  ? "पारदर्शकता दस्तऐवज पहा"
                  : "Visit Transparency Centre"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="card-outlined p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1D4ED8]">
                <MapPin className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                {locale === "mr"
                  ? "विदर्भ जिल्हा जाळे"
                  : "Vidarbha District Network & Diaspora"}
              </h2>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              {locale === "mr"
                ? "दीक्षाभूमी (नागपूर) येथील ऐतिहासिक धम्मक्रांती आणि समतामूल्यांपासून प्रेरणा घेऊन विदर्भातील सर्व ११ जिल्ह्यांत सेवा कार्य."
                : "Connecting chapters, volunteers, and community members across all 11 districts of Vidarbha as well as diaspora families."}
            </p>
            <div className="flex flex-wrap gap-2">
              {VIDARBHA_DISTRICTS.map((dist) => (
                <span
                  key={dist}
                  className="px-3 py-1 text-xs font-medium bg-[#FAF8F4] border border-slate-200 rounded-full text-[#0F294A]"
                >
                  {dist}
                </span>
              ))}
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline pt-1"
            >
              <span>
                {locale === "mr"
                  ? "संपर्क आणि तक्रार निवारण"
                  : "Contact & Grievance Support"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* 10. Heritage split — layered photo composition + editorial triad (above footer) */}
      <Section size="lg" reveal revealDelay={0.9} className="bg-white border-t border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
          <div className="lg:col-span-6 relative pb-8 sm:pb-12">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden shadow-lg border border-slate-200">
              <Image
                src="/images/deekshabhoomi-heritage.jpg"
                alt="Monumental white stupa symbolizing Vidarbha and Deekshabhoomi Buddhist heritage"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-0 sm:right-4 sm:w-64 card-glass p-2">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                <Image
                  src="/images/constitutional-legacy.jpg"
                  alt="Constitutional volumes, pen, eyeglasses, and bronze Ashoka Dharmachakra emblem"
                  fill
                  sizes="256px"
                  className="object-cover"
                />
              </div>
              <p className="text-[11px] font-semibold text-[#0F294A] px-1 pt-2 pb-1 text-center">
                {locale === "mr"
                  ? "संविधान मूल्ये व धम्म वारसा"
                  : "Constitutional Values & Dhamma Legacy"}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9A650C]">
              {locale === "mr"
                ? "दीक्षाभूमी प्रेरणा व डॉ. बाबासाहेब आंबेडकर विचार"
                : "Rooted in Vidarbha • Guided by Constitutional Ideals"}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F294A] leading-snug">
              “{locale === "mr" ? AMBEDKAR_QUOTES.triad.mr : AMBEDKAR_QUOTES.triad.en}”
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {locale === "mr"
                ? "नागपूरच्या पवित्र दीक्षाभूमीची समतावादी परंपरा आणि भारतीय संविधानातील स्वातंत्र्य, समता, बंधुता व वैज्ञानिक दृष्टिकोन यांचा संगम साधून आम्ही विदर्भातील समाजाला शिक्षित, संघटित व सक्षम करण्यासाठी कार्यरत आहोत."
                : "Drawing strength from Nagpur's historic Deekshabhoomi awakening and Dr. B. R. Ambedkar's vision of Liberty, Equality, Fraternity, and Scientific Temper alongside Buddhist Karuna (Compassion), Pragya (Wisdom), and Sheel (Ethical Conduct)."}
            </p>

            <div className="space-y-3">
              {[
                {
                  step: "01",
                  title: locale === "mr" ? "शिका (Educate)" : "Educate",
                  desc:
                    locale === "mr"
                      ? "शिष्यवृत्ती, स्पर्धा परीक्षा मार्गदर्शन आणि डिजिटल साक्षरता."
                      : "Scholarships awareness, mentoring, and study circles for youth.",
                },
                {
                  step: "02",
                  title: locale === "mr" ? "जागृत व्हा (Agitate)" : "Agitate (Awaken)",
                  desc:
                    locale === "mr"
                      ? "संवैधानिक हक्क, महिला सक्षमीकरण व सामाजिक समता जनजागृती."
                      : "Constitutional literacy, dignity, and rights awareness drives.",
                },
                {
                  step: "03",
                  title: locale === "mr" ? "संघटित व्हा (Organise)" : "Organise",
                  desc:
                    locale === "mr"
                      ? "११ जिल्ह्यांत स्वयंसेवक जाळे, पारदर्शक सदस्यत्व व कल्याण सहाय्य."
                      : "District chapters, verified membership, and collective support.",
                },
              ].map((pillar) => (
                <div
                  key={pillar.step}
                  className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#FAF8F4] border border-slate-200"
                >
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0F294A] text-[#FDE68A] shrink-0">
                    {pillar.step}
                  </span>
                  <div>
                    <h3 className="font-semibold text-sm text-[#0F294A]">{pillar.title}</h3>
                    <p className="text-xs text-[#475569] mt-0.5">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/about-us"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>
                  {locale === "mr"
                    ? "सोसायटीचा इतिहास व उद्दिष्टे वाचा"
                    : "Explore Society History & Governance"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function HomePage(props: PageProps<"/">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <HomeContent searchParams={props.searchParams} />
    </Suspense>
  );
}
