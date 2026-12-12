import React, { Suspense } from "react";
import { ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { VolunteerForm } from "@/components/VolunteerForm";
import { getRequestLocale } from "@/lib/locale-server";

async function VolunteerContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "स्वयंसेवक सहभाग" : "Volunteer With Us"}
        title={
          locale === "mr"
            ? "जिल्हा स्वयंसेवक आणि मार्गदर्शक नोंदणी"
            : "District Volunteer & Mentoring Registration"
        }
        subtitle={
          locale === "mr"
            ? "विदर्भातील ११ जिल्ह्यांमध्ये शिक्षण मार्गदर्शन, शिष्यवृत्ती मदत, आरोग्य व सामाजिक उपक्रमांत सक्रिय सहभागी व्हा."
            : "Contribute time and skills in education mentoring, career camps, or community events across Vidarbha's 11 districts."
        }
        currentLabel={locale === "mr" ? "स्वयंसेवक" : "Volunteer"}
        imageSrc="/images/welfare-helpdesk.jpg"
        imageAlt="Volunteers coordinating books and student mentoring at a Vidarbha community hall"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="space-y-4 text-sm">
          <div className="card-outlined p-5 space-y-3">
            <h2 className="font-serif font-bold text-[#0F294A] text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1D4ED8]" />
              <span>
                {locale === "mr" ? "स्वयंसेवक प्रक्रिया" : "How Volunteering Works"}
              </span>
            </h2>
            <ol className="list-decimal pl-4 space-y-2 text-xs text-[#475569]">
              <li>Select your preferred Vidarbha district and focus area.</li>
              <li>District Coordinator reviews availability and suitability.</li>
              <li>Receive role induction, safeguarding briefing, and reporting contact.</li>
            </ol>
          </div>

          <div className="card-ghost p-5 space-y-2">
            <h3 className="font-semibold text-[#0F294A] flex items-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
              <span>
                {locale === "mr" ? "सुरक्षा व आचारसंहिता" : "Safeguarding & Conduct"}
              </span>
            </h3>
            <p className="text-xs text-[#475569]">
              Volunteers working with students or vulnerable families must uphold dignity,
              confidentiality, and non-discrimination under Society guidelines.
            </p>
          </div>
        </aside>

        <div className="lg:col-span-2">
          <VolunteerForm locale={locale} />
        </div>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function VolunteerPage(props: PageProps<"/volunteer">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <VolunteerContent searchParams={props.searchParams} />
    </Suspense>
  );
}
