import React, { Suspense } from "react";
import { CheckCircle2, IndianRupee, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { JoinUsClient } from "@/components/JoinUsClient";
import { getRequestLocale } from "@/lib/locale-server";
import { UI_COPY } from "@/lib/i18n";

async function JoinUsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const t = UI_COPY[locale];

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={`${t.greeting} • ${t.nav.joinUs}`}
        title={t.membership.title}
        subtitle={t.membership.subtitle}
        currentLabel={t.nav.joinUs}
        imageSrc="/images/constitutional-legacy.jpg"
        imageAlt="Constitutional volumes and Ashoka Dharmachakra emblem representing Society membership"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="space-y-8">
        {/* Fee & 4-Step Verification Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="card-outlined border-t-4 border-t-[#0F294A] p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#0F294A] font-semibold text-sm">
              <IndianRupee className="w-4 h-4 text-[#C98A1A]" />
              <span>{t.membership.year1Title}</span>
            </div>
            <p className="text-3xl font-bold text-[#0F294A] tabular-nums">
              {t.membership.year1Price}
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">{t.membership.year1Desc}</p>
          </div>

          <div className="card-outlined border-t-4 border-t-[#0F766E] p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#0F766E] font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>{t.membership.renewalTitle}</span>
            </div>
            <p className="text-3xl font-bold text-[#0F766E] tabular-nums">
              {t.membership.renewalPrice}
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">{t.membership.renewalDesc}</p>
          </div>

          <div className="card-ghost p-6 space-y-2.5">
            <h2 className="font-semibold text-sm text-[#0F294A]">
              {t.membership.workflowTitle}
            </h2>
            <ol className="space-y-1.5 text-xs text-[#475569]">
              {t.membership.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <JoinUsClient locale={locale} />
        </div>
      </Section>
    </PublicShell>
  );
}

export default function JoinUsPage(props: PageProps<"/join-us">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <JoinUsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
