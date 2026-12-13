import React, { Suspense } from "react";
import { Accessibility, Calendar, MapPin } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { EventRegistrationPanel } from "@/components/EventRegistrationPanel";
import { getRequestLocale } from "@/lib/locale-server";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/site-data";

async function EventsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const resolved = await searchParams;
  const preselected =
    typeof resolved?.register === "string" ? resolved.register : undefined;

  const events = await safeQuery(
    () =>
      prisma.event.findMany({
        where: { isPublished: true },
        orderBy: { eventDate: "asc" },
      }),
    [],
  );

  const options = events.map((e) => ({
    id: e.id,
    titleEn: e.titleEn,
    titleMr: e.titleMr,
    eventDate: e.eventDate.toISOString(),
    district: e.district,
  }));

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "कार्यक्रम आणि समाज दिनदर्शिका" : "Programmes & Events"}
        title={
          locale === "mr"
            ? "आगामी शिबिरे, कार्यशाळा व प्रमुख समाज दिन"
            : "Upcoming Community Programmes & Cultural Calendar"
        }
        subtitle={
          locale === "mr"
            ? "सावित्रीबाई फुले जयंती, डॉ. बाबासाहेब आंबेडकर जयंती, बुद्ध पौर्णिमा व धम्मचक्र प्रवर्तन दिन (दीक्षाभूमी, नागपूर) विशेष उपक्रम."
            : "Including Savitribai Phule Jayanti, Dr. B. R. Ambedkar Jayanti, Buddha Purnima, Dhammachakra Pravartan Din (Deekshabhoomi, Nagpur), and Constitution Day."
        }
        currentLabel={locale === "mr" ? "कार्यक्रम" : "Events"}
        imageSrc="/images/deekshabhoomi-heritage.jpg"
        imageAlt="Monumental stupa representing Nagpur Dhammachakra Pravartan Din heritage"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-5">
            {events.map((evt) => {
              const day = evt.eventDate.toLocaleDateString("en-IN", { day: "2-digit" });
              const month = evt.eventDate
                .toLocaleDateString("en-IN", { month: "short" })
                .toUpperCase();
              return (
                <article
                  key={evt.id}
                  className="card-outlined p-6 space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-[#0F294A] text-white flex flex-col items-center justify-center shrink-0 border-b-3 border-[#C98A1A]">
                      <span className="text-lg font-bold leading-none tabular-nums">
                        {day}
                      </span>
                      <span className="text-[10px] font-semibold tracking-wider text-[#FDE68A] mt-0.5">
                        {month}
                      </span>
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] font-semibold">
                          {evt.district}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#64748B] tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#9A650C]" />
                          {evt.eventDate.toISOString().slice(0, 10)}
                        </span>
                      </div>
                      <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                        {locale === "mr" ? evt.titleMr : evt.titleEn}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569]">
                    {locale === "mr" ? evt.descriptionMr : evt.descriptionEn}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#475569] bg-[#FAF8F4] border border-slate-200 rounded-xl p-3.5">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>
                        <strong>{locale === "mr" ? "स्थळ:" : "Venue:"}</strong>{" "}
                        {locale === "mr" ? evt.venueMr : evt.venueEn}
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <Accessibility className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                      <span>
                        <strong>{locale === "mr" ? "सुलभता:" : "Accessibility:"}</strong>{" "}
                        {locale === "mr" ? evt.accessibilityInfoMr : evt.accessibilityInfoEn}
                      </span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-28">
            <EventRegistrationPanel
              events={options}
              preselectedEventId={preselected}
              locale={locale}
            />
          </div>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function EventsPage(props: PageProps<"/events">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <EventsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
