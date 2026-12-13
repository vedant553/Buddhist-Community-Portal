import React, { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { OpportunityListClient } from "@/components/OpportunityListClient";
import { getRequestLocale } from "@/lib/locale-server";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/site-data";
import { AMBEDKAR_QUOTES } from "@/lib/constants";

async function EducationCareersContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const opportunities = await safeQuery(
    () =>
      prisma.opportunity.findMany({
        where: { isArchived: false },
        orderBy: { lastVerifiedAt: "desc" },
      }),
    [],
  );

  const serialized = opportunities.map((o) => ({
    id: o.id,
    type: o.type,
    titleEn: o.titleEn,
    titleMr: o.titleMr,
    providerName: o.providerName,
    location: o.location,
    qualification: o.qualification,
    summaryEn: o.summaryEn,
    summaryMr: o.summaryMr,
    sourceUrl: o.sourceUrl,
    deadline: o.deadline ? o.deadline.toISOString() : null,
    lastVerifiedAt: o.lastVerifiedAt.toISOString(),
  }));

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "शिक्षण व करिअर केंद्र" : "Education & Careers"}
        title={
          locale === "mr"
            ? "प्रमाणित शिष्यवृत्ती, परीक्षा आणि रोजगार संधी"
            : "Verified Scholarships, Exam Alerts & Employment Listings"
        }
        subtitle={`“${
          locale === "mr"
            ? AMBEDKAR_QUOTES.cultivationOfMind.mr
            : AMBEDKAR_QUOTES.cultivationOfMind.en
        }” — ${
          locale === "mr"
            ? AMBEDKAR_QUOTES.cultivationOfMind.attributionMr
            : AMBEDKAR_QUOTES.cultivationOfMind.attributionEn
        }`}
        currentLabel={locale === "mr" ? "शिक्षण व करिअर" : "Education & Careers"}
        imageSrc="/images/hero-community.jpg"
        imageAlt="Students studying together with a mentor at a community library"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
            <AlertCircle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <p>
              {locale === "mr"
                ? "महत्त्वाची सूचना: प्रत्येक संधीसोबत अधिकृत स्रोत लिंक व शेवटची पडताळणी तारीख दिलेली आहे. सोसायटी नोकरी किंवा शिष्यवृत्तीची कोणतीही हमी देत नाही—कोणत्याही नोकरीसाठी पैसे देऊ नका."
                : "Notice: Every listing includes its official source link and last-verified date. The Society does not promise jobs or scholarships—never pay unverified agents."}
            </p>
          </div>

          <OpportunityListClient items={serialized} locale={locale} />
        </div>
      </Section>
    </PublicShell>
  );
}

export default function EducationCareersPage(
  props: PageProps<"/education-careers">,
) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <EducationCareersContent searchParams={props.searchParams} />
    </Suspense>
  );
}
