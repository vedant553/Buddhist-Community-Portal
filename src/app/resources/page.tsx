import React, { Suspense } from "react";
import Link from "next/link";
import { BookOpen, FileText } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { getRequestLocale } from "@/lib/locale-server";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/site-data";

async function ResourcesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const [resources, announcements] = await Promise.all([
    safeQuery(
      () =>
        prisma.resourceItem.findMany({
          where: { isPublished: true },
          orderBy: { lastUpdatedAt: "desc" },
        }),
      [],
    ),
    safeQuery(
      () =>
        prisma.announcement.findMany({
          orderBy: [{ isArchived: "asc" }, { publishedAt: "desc" }],
        }),
      [],
    ),
  ]);

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "संसाधने आणि सूचना संग्रह" : "Resources & Public Notices"}
        title={
          locale === "mr"
            ? "डाउनलोड्स, मार्गदर्शक पुस्तिका आणि सार्वजनिक सूचना"
            : "Study Guides, Checklists & Notice Archive"
        }
        subtitle={
          locale === "mr"
            ? "मराठी आणि इंग्रजीतील शैक्षणिक मार्गदर्शक, सदस्यत्व माहिती व सर्व जुन्या-नव्या सूचनांचा संग्रह."
            : "Searchable checklists, membership guides, and archived Society public notices in Marathi and English."
        }
        currentLabel={locale === "mr" ? "संसाधने" : "Resources"}
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="space-y-10">
          <section className="space-y-5">
            <h2 className="font-serif text-2xl font-bold text-[#0F294A] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#1D4ED8]" />
              <span>
                {locale === "mr" ? "उपयुक्त मार्गदर्शक व नमुने" : "Guides & Checklists"}
              </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {resources.map((res) => (
                <article
                  key={res.id}
                  className="card-outlined p-6 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] font-semibold">
                        {res.category} • {res.language}
                      </span>
                      <span className="text-[#64748B] font-medium">{res.fileSizeLabel}</span>
                    </div>
                    <h3 className="font-serif font-bold text-lg text-[#0F294A]">
                      {locale === "mr" ? res.titleMr : res.titleEn}
                    </h3>
                    <p className="text-sm text-[#475569]">
                      {locale === "mr" ? res.descriptionMr : res.descriptionEn}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[#64748B] tabular-nums">
                      Updated: {res.lastUpdatedAt.toISOString().slice(0, 10)}
                    </span>
                    <Link
                      href={res.fileUrl}
                      className="font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{locale === "mr" ? "उघडा" : "Open Resource"}</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
              {locale === "mr"
                ? "सर्व सूचना आणि संग्रह (Archive)"
                : "Announcements & Notice Archive"}
            </h2>
            <div className="card-outlined divide-y divide-slate-200 overflow-hidden">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className="font-semibold text-[#0F294A] px-2 py-0.5 rounded-full bg-slate-100">
                        {a.category}
                      </span>
                      {a.isArchived && (
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full">
                          Archived
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-[#0F172A] text-sm sm:text-base">
                      {locale === "mr" ? a.titleMr : a.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569]">
                      {locale === "mr" ? a.summaryMr : a.summaryEn}
                    </p>
                  </div>
                  <span className="text-xs text-[#64748B] tabular-nums shrink-0">
                    {a.publishedAt.toISOString().slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function ResourcesPage(props: PageProps<"/resources">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <ResourcesContent searchParams={props.searchParams} />
    </Suspense>
  );
}
