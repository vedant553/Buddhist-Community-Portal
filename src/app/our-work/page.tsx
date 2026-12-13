import React, { Suspense } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, FileText, MapPin } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { getRequestLocale } from "@/lib/locale-server";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/site-data";

async function OurWorkContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const programmes = await safeQuery(
    () =>
      prisma.programme.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "asc" },
      }),
    [],
  );

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "आमचे उपक्रम आणि कार्यक्रम" : "Our Work & Programmes"}
        title={
          locale === "mr"
            ? "विदर्भातील सहा मुख्य सामाजिक व शैक्षणिक उपक्रम"
            : "Six Community Programme Areas Across Vidarbha"
        }
        subtitle={
          locale === "mr"
            ? "प्रत्येक कार्यक्रमाची पात्रता, अर्ज प्रक्रिया, आवश्यक कागदपत्रे, मर्यादा आणि जबाबदार कार्यालय यांचे पारदर्शक तपशील खालीलप्रमाणे आहेत."
            : "Every programme publishes clear eligibility, application steps, required documents, verification/budget limits, responsible office, and outcome reporting."
        }
        currentLabel={locale === "mr" ? "आमचे कार्य" : "Our Work"}
        imageSrc="/images/women-youth-workshop.jpg"
        imageAlt="Women and youth participating in a career and digital literacy workshop"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="space-y-8">
        {programmes.map((prog) => (
          <section
            id={prog.slug}
            key={prog.id}
            className="card-outlined overflow-hidden scroll-mt-24"
          >
            <div className="bg-[#FAF8F4] border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] px-2.5 py-0.5 rounded-full bg-blue-50 mb-1">
                  {prog.pillarCode.replace("_", " & ")}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0F294A]">
                  {locale === "mr" ? prog.titleMr : prog.titleEn}
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1 bg-white border border-slate-200 px-3 py-1 rounded-full">
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E]" />
                  {prog.districtsCovered}
                </span>
                <span className="tabular-nums">
                  {locale === "mr" ? "अद्यतनित:" : "Last updated:"}{" "}
                  {prog.lastUpdatedAt.toISOString().slice(0, 10)}
                </span>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-[#0F294A] mb-1">
                    {locale === "mr" ? "उद्दिष्ट व लक्ष्य गट" : "Objective & Target Group"}
                  </h3>
                  <p className="text-[#0F172A]">
                    {locale === "mr" ? prog.objectiveMr : prog.objectiveEn}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    <strong>{locale === "mr" ? "लक्ष्य गट:" : "Target group:"}</strong>{" "}
                    {locale === "mr" ? prog.targetGroupMr : prog.targetGroupEn}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-[#0F294A] mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                    <span>{locale === "mr" ? "पात्रता निकष" : "Who Can Apply (Eligibility)"}</span>
                  </h3>
                  <p className="text-[#475569]">
                    {locale === "mr" ? prog.eligibilityMr : prog.eligibilityEn}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-[#0F294A] mb-1">
                    {locale === "mr" ? "अर्ज / मार्गदर्शन प्रक्रिया" : "How to Apply"}
                  </h3>
                  <p className="text-[#475569]">
                    {locale === "mr" ? prog.howToApplyMr : prog.howToApplyEn}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl space-y-1.5">
                  <h3 className="font-semibold text-[#0F294A] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#1D4ED8]" />
                    <span>{locale === "mr" ? "आवश्यक कागदपत्रे" : "Required Documents"}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569]">
                    {locale === "mr" ? prog.requiredDocsMr : prog.requiredDocsEn}
                  </p>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                  <h3 className="font-semibold text-amber-900 flex items-center gap-1.5 text-xs uppercase tracking-wide">
                    <AlertCircle className="w-4 h-4" />
                    <span>
                      {locale === "mr"
                        ? "मर्यादा व पडताळणी सूचना"
                        : "Budget & Verification Limits"}
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-950">
                    {locale === "mr" ? prog.budgetLimitNoteMr : prog.budgetLimitNoteEn}
                  </p>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl space-y-1 text-xs">
                  <p className="font-semibold text-[#0F294A]">
                    {locale === "mr" ? "अहवाल व परिणाम" : "Outcome Reporting"} ({prog.reportingPeriod})
                  </p>
                  <p className="text-[#475569]">
                    {locale === "mr" ? prog.outcomesSummaryMr : prog.outcomesSummaryEn}
                  </p>
                  <p className="pt-2 text-[#0F294A]">
                    <strong>{locale === "mr" ? "जबाबदार कार्यालय:" : "Responsible Office:"}</strong>{" "}
                    {prog.responsibleOffice} ({prog.officialContact})
                  </p>
                </div>
              </div>
            </div>
          </section>
        ))}

        <div className="bg-gradient-to-r from-[#0F294A] to-[#173B69] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div>
            <h2 className="font-serif text-xl font-bold">
              {locale === "mr"
                ? "मदत हवी आहे किंवा स्वयंसेवक व्हायचे आहे?"
                : "Need Programme Support or Want to Volunteer?"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {locale === "mr"
                ? "गोपनीय मदतीसाठी 'मदत मिळवा' वापरा किंवा जिल्हा स्तरावर काम करण्यासाठी स्वयंसेवक नोंदणी करा."
                : "Use our private Get Help referral form or sign up as a district volunteer."}
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/get-help"
              className="px-4 py-2.5 rounded-xl bg-white text-[#0F294A] font-semibold text-sm hover:bg-slate-100 transition-colors"
            >
              {locale === "mr" ? "मदत मिळवा" : "Get Help"}
            </Link>
            <Link
              href="/volunteer"
              className="px-4 py-2.5 rounded-xl bg-[#C98A1A] text-white font-semibold text-sm hover:bg-[#B45309] transition-colors"
            >
              {locale === "mr" ? "स्वयंसेवक व्हा" : "Volunteer"}
            </Link>
          </div>
        </div>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function OurWorkPage(props: PageProps<"/our-work">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <OurWorkContent searchParams={props.searchParams} />
    </Suspense>
  );
}
