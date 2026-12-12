import React, { Suspense } from "react";
import { Mail, MapPin, PhoneCall, ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { GrievanceForm } from "@/components/GrievanceForm";
import { getRequestLocale } from "@/lib/locale-server";
import { getSiteSettings } from "@/lib/site-data";

async function ContactContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const settings = await getSiteSettings();

  return (
    <PublicShell locale={locale}>
      <PageHeroBanner
        locale={locale}
        eyebrow={locale === "mr" ? "संपर्क आणि तक्रार निवारण" : "Contact & Grievance"}
        title={
          locale === "mr"
            ? "कार्यालय संपर्क, जिल्हा समन्वय व तक्रार कक्ष"
            : "Official Contact, District Directory & Grievance Channel"
        }
        subtitle={
          locale === "mr"
            ? "सर्वसाधारण चौकशी, गोपनीय तक्रार किंवा माहिती दुरुस्तीसाठी थेट संदर्भ क्रमांकासह नोंदणी करा."
            : "Reach the Society office or submit an enquiry, confidential grievance, or website correction ticket with a formal reference ID."
        }
        currentLabel={locale === "mr" ? "संपर्क" : "Contact"}
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="space-y-5 text-sm">
          <div className="card-outlined p-6 space-y-3">
            <h2 className="font-serif font-bold text-[#0F294A] text-base">
              {locale === "mr" ? "मुख्य कार्यालय" : "Registered Society Office"}
            </h2>
            <p className="flex items-start gap-2 text-xs sm:text-sm text-[#475569]">
              <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                {locale === "mr"
                  ? settings.registeredAddressMr
                  : settings.registeredAddressEn}
              </span>
            </p>
            <p className="flex items-center gap-2 text-xs sm:text-sm text-[#0F172A]">
              <Mail className="w-4 h-4 text-[#0F766E] shrink-0" />
              <a href={`mailto:${settings.officialEmail}`} className="underline">
                {settings.officialEmail}
              </a>
            </p>
            <p className="flex items-center gap-2 text-xs sm:text-sm text-[#0F172A]">
              <PhoneCall className="w-4 h-4 text-[#9A650C] shrink-0" />
              <span className="tabular-nums">{settings.officialPhone}</span>
            </p>
          </div>

          <div className="card-ghost p-6 space-y-2">
            <h3 className="font-semibold text-[#0F294A] flex items-center gap-2 text-sm">
              <ShieldAlert className="w-4 h-4 text-[#9A650C]" />
              <span>
                {locale === "mr" ? "तक्रार निवारण व DPDP संपर्क" : "Grievance & Privacy Escalation"}
              </span>
            </h3>
            <p className="text-xs text-[#475569]">
              Grievances, safeguarding concerns, and personal data correction requests are routed
              to{" "}
              <a href={`mailto:${settings.grievanceEmail}`} className="underline text-[#0F294A]">
                {settings.grievanceEmail}
              </a>{" "}
              with formal ticket closure logs.
            </p>
          </div>
        </aside>

        <div className="lg:col-span-2">
          <GrievanceForm locale={locale} />
        </div>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function ContactPage(props: PageProps<"/contact">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <ContactContent searchParams={props.searchParams} />
    </Suspense>
  );
}
