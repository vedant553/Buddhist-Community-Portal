import React, { Suspense } from "react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import { getRequestLocale } from "@/lib/locale-server";
import { getSiteSettings } from "@/lib/site-data";

async function LegalContent({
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
        eyebrow={locale === "mr" ? "कायदेशीर व गोपनीयता सूचना" : "Legal & Privacy"}
        title={
          locale === "mr"
            ? "गोपनीयता धोरण, अटी व सुलभता निवेदन"
            : "Privacy Notice, Terms, Disclaimers & Accessibility"
        }
        subtitle={
          locale === "mr"
            ? settings.societyLegalNameMr
            : settings.societyLegalNameEn
        }
        currentLabel={locale === "mr" ? "कायदेशीर अटी" : "Legal & Privacy"}
      />

      <Section size="md" reveal revealDelay={0.1}>
        <div className="max-w-4xl mx-auto space-y-6 text-sm leading-relaxed">
          <section id="privacy" className="card-outlined p-6 sm:p-7 space-y-3 scroll-mt-24">
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">
              1. Privacy Notice (DPDP Act, 2023 & Rules, 2025 Alignment)
            </h2>
            <p className="text-[#0F172A]">
              <strong>Data Fiduciary:</strong> {settings.societyLegalNameEn}.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#475569]">
              <li>
                <strong>What we collect & why:</strong> Membership applications collect contact, district,
                nationality (Indian), eligible community category (Buddhist/Mahar), self-declaration,
                Caste Certificate proof, and UPI UTR references solely to verify membership eligibility,
                reconcile ₹1,000 / ₹600 subscription fees, and issue official Membership Certificates.
              </li>
              <li>
                <strong>Private Document Isolation:</strong> Uploaded Caste Certificates are stored
                in private, non-public storage accessible strictly to authorised Eligibility Approvers
                and Super Administrators. Beneficiary Help Requests are accessible strictly to
                designated Welfare Caseworkers.
              </li>
              <li>
                <strong>No Public Exposure:</strong> Member lists, documents, and help request cases
                are never published on public URLs or indexed by search engines.
              </li>
              <li>
                <strong>Correction & Erasure Requests:</strong> Write to{" "}
                <a href={`mailto:${settings.grievanceEmail}`} className="text-[#1D4ED8] underline">
                  {settings.grievanceEmail}
                </a>{" "}
                or submit a ticket on the Contact & Grievance page, subject to statutory financial and
                society record-retention obligations.
              </li>
            </ul>
          </section>

          <section id="terms" className="card-outlined p-6 sm:p-7 space-y-3 scroll-mt-24">
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">
              2. Terms of Use & Membership Rules
            </h2>
            <p className="text-[#475569]">
              Submitting a membership, volunteer, or welfare form does not confer automatic approval.
              Membership fees (₹1,000 for Year 1; ₹600/year for Year 2 onwards including lapsed renewals)
              should be remitted via Society UPI only after eligibility approval notification.
            </p>
          </section>

          <section id="disclaimer" className="card-outlined p-6 sm:p-7 space-y-3 scroll-mt-24">
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">
              3. Disclaimer (Opportunities, Welfare & Donations)
            </h2>
            <p className="text-[#475569]">
              External job, apprenticeship, and scholarship notices carry source links and last-verified
              dates on a best-effort basis; applicants must verify deadlines on official portals.
              The Society does not promise employment, scholarships, or guaranteed financial aid.
              Online public donations and 80G tax claims remain deferred until legal registration and
              tax approvals are confirmed.
            </p>
          </section>

          <section id="accessibility" className="card-outlined p-6 sm:p-7 space-y-3 scroll-mt-24">
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">
              4. Accessibility Commitment (WCAG 2.2 AA)
            </h2>
            <p className="text-[#475569]">
              This website is engineered for mobile-first low-bandwidth access, keyboard navigation,
              visible focus states, high colour contrast, and Marathi/English Unicode readability.
              For accessibility assistance or offline/phone support, contact {settings.officialEmail}.
            </p>
          </section>
        </div>
      </Section>
    </PublicShell>
  );
}

export default function LegalPage(props: PageProps<"/legal">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <LegalContent searchParams={props.searchParams} />
    </Suspense>
  );
}
