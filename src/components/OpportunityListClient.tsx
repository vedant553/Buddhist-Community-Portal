"use client";

import React, { useState } from "react";
import { ExternalLink, Flag, CheckCircle2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export interface PublicOpportunityItem {
  id: string;
  type: string;
  titleEn: string;
  titleMr: string;
  providerName: string;
  location: string;
  qualification: string;
  summaryEn: string;
  summaryMr: string;
  sourceUrl: string;
  deadline: string | null;
  lastVerifiedAt: string;
}

export function OpportunityListClient({
  items,
  locale,
}: {
  items: PublicOpportunityItem[];
  locale: Locale;
}) {
  const [filterType, setFilterType] = useState<string>("ALL");
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});

  const filtered =
    filterType === "ALL"
      ? items
      : items.filter((item) => item.type === filterType);

  async function reportListing(id: string) {
    setReportedIds((prev) => ({ ...prev, [id]: true }));
    await fetch("/api/opportunities/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opportunityId: id }),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL", labelEn: "All Verified Listings", labelMr: "सर्व प्रमाणित संधी" },
          { key: "SCHOLARSHIP", labelEn: "Scholarships", labelMr: "शिष्यवृत्ती" },
          { key: "VERIFIED_JOB", labelEn: "Jobs & Apprenticeships", labelMr: "नोकरी व शिकाऊ संधी" },
          { key: "SKILL_TRAINING", labelEn: "Skill & Exam Coaching", labelMr: "कौशल्य व परीक्षा" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterType(tab.key)}
            className={`px-3.5 py-2 rounded text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
              filterType === tab.key
                ? "bg-[#0F294A] text-white border-[#0F294A]"
                : "bg-white text-[#0F294A] border-[#CBD5E1] hover:border-[#0F294A]"
            }`}
          >
            {locale === "mr" ? tab.labelMr : tab.labelEn}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="civic-card civic-card-interactive p-6 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8] font-semibold">
                  {item.type.replace("_", " ")}
                </span>
                <span className="text-[#0F766E] font-medium tabular-nums">
                  {locale === "mr" ? "शेवटची पडताळणी:" : "Last verified:"}{" "}
                  {item.lastVerifiedAt.slice(0, 10)}
                </span>
              </div>

              <h2 className="font-serif font-bold text-lg text-[#0F294A]">
                {locale === "mr" ? item.titleMr : item.titleEn}
              </h2>
              <p className="text-xs font-medium text-[#475569]">
                <strong>{locale === "mr" ? "स्रोत / संस्था:" : "Provider:"}</strong>{" "}
                {item.providerName}
              </p>
              <p className="text-sm text-[#0F172A]">
                {locale === "mr" ? item.summaryMr : item.summaryEn}
              </p>

              <div className="text-xs text-[#475569] bg-[#FAF9F6] border border-[#CBD5E1] rounded p-3 space-y-1">
                <p>
                  <strong>{locale === "mr" ? "पात्रता:" : "Qualification:"}</strong>{" "}
                  {item.qualification}
                </p>
                <p>
                  <strong>{locale === "mr" ? "ठिकाण:" : "Location:"}</strong>{" "}
                  {item.location}
                </p>
                {item.deadline && (
                  <p className="tabular-nums text-amber-900 font-semibold">
                    {locale === "mr" ? "अंतिम मुदत:" : "Deadline:"}{" "}
                    {item.deadline.slice(0, 10)}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>
                  {locale === "mr" ? "अधिकृत स्रोत पहा" : "Official Source Link"}
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>

              {reportedIds[item.id] ? (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Reported</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => reportListing(item.id)}
                  className="inline-flex items-center gap-1 text-xs text-[#475569] hover:text-red-700 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>
                    {locale === "mr" ? "तक्रार नोंदवा" : "Report listing"}
                  </span>
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
