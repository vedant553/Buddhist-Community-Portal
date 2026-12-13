import React, { Suspense } from "react";
import Link from "next/link";
import { FileCheck2, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { getRequestLocale } from "@/lib/locale-server";
import { getSiteSettings, safeQuery } from "@/lib/site-data";
import { prisma } from "@/lib/prisma";

async function TransparencyContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const [settings, docs] = await Promise.all([
    getSiteSettings(),
    safeQuery(
      () =>
        prisma.transparencyDocument.findMany({
          where: { isApproved: true },
          orderBy: { lastUpdatedAt: "desc" },
        }),
      [],
    ),
  ]);

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "पारदर्शकता आणि उत्तरदायित्व" : "Transparency Centre"}
        title={
          locale === "mr"
            ? "वार्षिक अहवाल, लेखापरीक्षण व सोसायटी धोरणे"
            : "Annual Reports, Financial Controls & Statutory Disclosures"
        }
        subtitle={
          locale === "mr"
            ? "संस्थेची नोंदणी माहिती, आर्थिक नियंत्रण, DPDP गोपनीयता धोरण आणि दुरुस्ती नोंदवण्याचा मार्ग."
            : "Verified Society particulars, governance policies, plain-language financial notes, and corrections reporting."
        }
        currentLabel={locale === "mr" ? "पारदर्शकता" : "Transparency"}
        imageSrc="/images/constitutional-legacy.jpg"
        imageAlt="Constitutional volumes and bronze Dharmachakra emblem representing transparent governance"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="space-y-8">
          <section className="card-outlined p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0F766E]">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                {locale === "mr"
                  ? "वैधानिक व नोंदणी स्थिती (अद्ययावत करण्यायोग्य)"
                  : "Statutory Identifiers & Phase 3 Donation Notice"}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl">
                <p className="text-xs font-semibold uppercase text-[#64748B]">
                  Society Registration
                </p>
                <p className="font-semibold text-[#0F294A] mt-1">
                  {settings.registrationNumber}
                </p>
              </div>
              <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl">
                <p className="text-xs font-semibold uppercase text-[#64748B]">
                  Charity Commissioner / Public Trust
                </p>
                <p className="font-semibold text-[#0F294A] mt-1">
                  {settings.charityTrustNumber}
                </p>
              </div>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-xs font-semibold uppercase text-amber-900">
                  Donations & 80G Status
                </p>
                <p className="text-xs text-amber-950 mt-1">{settings.tax80gNotice}</p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
              {locale === "mr" ? "प्रकाशित अहवाल व धोरणे" : "Published Policies & Reports"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {docs.map((doc) => (
                <article
                  key={doc.id}
                  className="card-outlined p-6 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0F766E] font-semibold">
                      {doc.docType.replace("_", " ")} • {doc.fiscalYear}
                    </span>
                    <span className="text-[#64748B] tabular-nums">
                      {doc.lastUpdatedAt.toISOString().slice(0, 10)}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#0F294A] flex items-start gap-2">
                    <FileCheck2 className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>{locale === "mr" ? doc.titleMr : doc.titleEn}</span>
                  </h3>
                  <p className="text-sm text-[#475569]">
                    {locale === "mr" ? doc.summaryPlainMr : doc.summaryPlainEn}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="card-ghost p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#0F294A]">
                {locale === "mr"
                  ? "चुकीची माहिती निदर्शनास आणायची आहे का?"
                  : "Report an Inaccuracy or Request a Correction"}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                {locale === "mr"
                  ? "कोणत्याही दस्तऐवजात दुरुस्ती आवश्यक असल्यास कृपया तक्रार व दुरुस्ती कक्षाशी संपर्क साधा."
                  : "Every correction request is logged with a formal reference number and internal record."}
              </p>
            </div>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm shrink-0 transition-colors"
            >
              {locale === "mr" ? "दुरुस्ती कळवा →" : "Submit Correction →"}
            </Link>
          </section>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function TransparencyPage(props: PageProps<"/transparency">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <TransparencyContent searchParams={props.searchParams} />
    </Suspense>
  );
}
