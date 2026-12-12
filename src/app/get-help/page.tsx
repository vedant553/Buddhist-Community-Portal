import React, { Suspense } from "react";
import { AlertTriangle, Clock, PhoneCall, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { HelpRequestForm } from "@/components/HelpRequestForm";
import { getRequestLocale } from "@/lib/locale-server";
import { getSiteSettings } from "@/lib/site-data";

async function GetHelpContent({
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
        eyebrow={locale === "mr" ? "मदत व मार्गदर्शन" : "Get Help & Referrals"}
        title={
          locale === "mr"
            ? "शैक्षणिक व कल्याणकारी मदत विनंती"
            : "Confidential Education & Welfare Support Pathway"
        }
        subtitle={
          locale === "mr"
            ? "सोसायटी काय मदत देऊ शकते, पात्रता मर्यादा आणि अपेक्षित प्रतिसाद कालावधी तपासून गोपनीय विनंती नोंदवा."
            : "Read service limits clearly before submitting. Assistance is subject to verification, referral availability, and Society budget."
        }
        currentLabel={locale === "mr" ? "मदत मिळवा" : "Get Help"}
        imageSrc="/images/welfare-helpdesk.jpg"
        imageAlt="Volunteers guiding a student and family at the community help desk"
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="space-y-5 text-sm">
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 space-y-2">
            <h2 className="font-bold text-red-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                {locale === "mr" ? "आणीबाणी सूचना" : "Emergency Disclaimer"}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-red-950">
              {locale === "mr"
                ? "तातडीच्या वैद्यकीय, पोलीस किंवा जीवघेण्या संकटात ऑनलाइन अर्जावर अवलंबून राहू नका—त्वरित ११२ (पोलीस/आणीबाणी) किंवा १०८ (रुग्णवाहिका) वर कॉल करा."
                : "This form is not for life-threatening or immediate medical emergencies. Call 112 (Emergency) or 108 (Ambulance) immediately."}
            </p>
          </div>

          <div className="card-outlined p-5 space-y-3">
            <h2 className="font-serif font-bold text-[#0F294A] text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1D4ED8]" />
              <span>
                {locale === "mr" ? "सेवा मर्यादा व कालावधी" : "Service Scope & Response"}
              </span>
            </h2>
            <ul className="space-y-2 text-xs text-[#475569] list-disc pl-4">
              <li>Response window: 3 to 5 working days via phone or email.</li>
              <li>Financial or material support is never guaranteed automatically.</li>
              <li>
                No sensitive caste/health/bank files are requested on this initial intake form.
              </li>
              <li>Case details are never published publicly.</li>
            </ul>
          </div>

          <div className="card-ghost p-5 space-y-2">
            <h2 className="font-semibold text-[#0F294A] flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-[#0F766E]" />
              <span>
                {locale === "mr" ? "फोन / प्रत्यक्ष पर्याय" : "Phone / In-Person Option"}
              </span>
            </h2>
            <p className="text-xs text-[#475569]">
              {locale === "mr"
                ? "इंटरनेट सुविधा मर्यादित असल्यास अधिकृत क्रमांकावर संपर्क साधा:"
                : "For applicants with limited digital access, contact our helpline:"}{" "}
              <strong className="text-[#0F294A]">{settings.officialPhone}</strong>
            </p>
            <p className="text-xs text-[#475569] flex items-center gap-1 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
              <span>{settings.officialEmail}</span>
            </p>
          </div>
        </aside>

        <div className="lg:col-span-2">
          <HelpRequestForm locale={locale} />
        </div>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function GetHelpPage(props: PageProps<"/get-help">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <GetHelpContent searchParams={props.searchParams} />
    </Suspense>
  );
}
