import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Building2, Scale, Shield, User, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Section } from "@/components/Section";
import {
  BodhiLeafSvg,
  DharmachakraSvg,
  DharmaWheelSvg,
} from "@/components/BrandEmblems";
import { getRequestLocale } from "@/lib/locale-server";
import { getSiteSettings } from "@/lib/site-data";
import { AMBEDKAR_QUOTES } from "@/lib/constants";

async function AboutContent({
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
        eyebrow={
          locale === "mr"
            ? "नमो बुद्धाय • जय भीम | आमच्याबद्दल"
            : "Namo Buddhaya • Jai Bhim | About Us"
        }
        title={
          locale === "mr"
            ? settings.societyLegalNameMr
            : settings.societyLegalNameEn
        }
        subtitle={
          locale === "mr"
            ? "विदर्भातील बौद्ध समाजाला शिक्षण, रोजगार मार्गदर्शन, कल्याणकारी मदत आणि पारदर्शक प्रशासन यांच्याशी जोडणारी नोंदणीकृत धर्मादाय व समाजकल्याण संस्था."
            : "A community-based charitable and social welfare society serving Vidarbha through education, opportunity, welfare pathways, and accountable governance."
        }
        currentLabel={locale === "mr" ? "आमच्याबद्दल" : "About Us"}
        imageSrc="/images/deekshabhoomi-heritage.jpg"
        imageAlt="Serene white stupa symbolizing Vidarbha Deekshabhoomi heritage"
      />

      <Section size="md" reveal revealDelay={0.1}>
        {/* Registration Particulars (CMS Configurable) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 card-outlined p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#0F294A]">
                <Building2 className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
                {locale === "mr"
                  ? "अधिकृत नोंदणी आणि ओळख तपशील"
                  : "Official Registration & Governance Particulars"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl space-y-1">
                <p className="text-xs font-semibold uppercase text-[#64748B]">
                  {locale === "mr" ? "अधिकृत नाव" : "Registered Legal Name"}
                </p>
                <p className="font-semibold text-[#0F294A]">
                  {locale === "mr"
                    ? settings.societyLegalNameMr
                    : settings.societyLegalNameEn}
                </p>
              </div>
              <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl space-y-1">
                <p className="text-xs font-semibold uppercase text-[#64748B]">
                  {locale === "mr"
                    ? "सोसायटी नोंदणी क्रमांक व ठिकाण"
                    : "Registration Number & Place"}
                </p>
                <p className="font-semibold text-[#0F294A]">
                  {settings.registrationNumber}
                </p>
                <p className="text-xs text-[#64748B]">
                  {settings.registrationDatePlace}
                </p>
              </div>
              <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl space-y-1">
                <p className="text-xs font-semibold uppercase text-[#64748B]">
                  {locale === "mr"
                    ? "महाराष्ट्र सार्वजनिक न्यास / धर्मादाय क्रमांक"
                    : "Maharashtra Public Trust / Charity Commissioner ID"}
                </p>
                <p className="font-semibold text-[#0F294A]">
                  {settings.charityTrustNumber}
                </p>
              </div>
              <div className="p-4 bg-[#FAF8F4] border border-slate-200 rounded-xl space-y-1">
                <p className="text-xs font-semibold uppercase text-[#64748B]">
                  {locale === "mr"
                    ? "नोंदणीकृत पत्ता व संपर्क"
                    : "Registered Address & Official Contact"}
                </p>
                <p className="font-medium text-[#0F172A]">
                  {locale === "mr"
                    ? settings.registeredAddressMr
                    : settings.registeredAddressEn}
                </p>
                <p className="text-xs text-[#64748B]">
                  {settings.officialEmail} • {settings.officialPhone}
                </p>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-gradient-to-br from-[#0F294A] to-[#091B33] text-white rounded-2xl border border-[#C98A1A]/30 shadow-xl p-6 sm:p-7 space-y-5 relative overflow-hidden">
            <DharmachakraSvg className="w-28 h-28 text-[#FDE68A]/10 absolute -right-4 -bottom-4 float" />
            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-2 text-[#FDE68A] text-xs font-semibold uppercase tracking-wider">
                <Shield className="w-4 h-4" />
                <span>
                  {locale === "mr" ? "संघटनात्मक रचना" : "Governance & Committee"}
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold">
                {locale === "mr"
                  ? "कार्यकारी समिती व भूमिका विभागणी"
                  : "Executive Committee & Controls"}
              </h3>
              <ul className="text-xs sm:text-sm text-slate-200 space-y-2.5 leading-relaxed">
                <li>• Executive Committee & Approvers (Membership & Policy Review)</li>
                <li>• Finance Reviewer (Independent UPI & Audit Verification)</li>
                <li>• Website & Programme Coordinators (11 Vidarbha Districts)</li>
                <li>• Welfare Caseworkers (Confidential Beneficiary Referrals)</li>
              </ul>
            </div>
            <div className="relative z-10 pt-2">
              <Link
                href="/transparency"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C98A1A] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {locale === "mr"
                    ? "पारदर्शकता केंद्र पहा"
                    : "Explore Transparency Centre"}
                </span>
              </Link>
            </div>
          </aside>
        </section>
      </Section>

      <Section size="md" reveal revealDelay={0.2}>
        {/* Vision, Heritage & Dr. B. R. Ambedkar Inspiration */}
        <section className="card-outlined p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1D4ED8]">
                <Scale className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
                {locale === "mr"
                  ? "दृष्टिकोन, धम्म मूल्ये आणि डॉ. आंबेडकर वारसा"
                  : "Vision, Dhamma Values & Dr. B. R. Ambedkar's Legacy"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <Image
                  src="/images/constitutional-legacy.jpg"
                  alt="Constitutional volumes, pen, eyeglasses, and Ashoka Dharmachakra emblem"
                  fill
                  sizes="(max-width: 768px) 100vw, 300px"
                  className="object-cover"
                />
              </div>
              <div className="md:col-span-7 space-y-4">
                <p className="text-[#0F172A] font-medium leading-relaxed">
                  {locale === "mr"
                    ? "“शिक्षण, सामाजिक सहाय्य, समान संधी, युवक विकास आणि सामूहिक कृतीद्वारे विदर्भात सुशिक्षित, संघटित, सक्षम आणि करुणामय बौद्ध समाज घडवणे.”"
                    : "“To build an educated, organised, empowered and compassionate Buddhist community in Vidarbha through education, social support, equal opportunity, youth development and collective action.”"}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {locale === "mr"
                    ? "१४ ऑक्टोबर १९५६ रोजी नागपूरच्या पवित्र दीक्षाभूमीवर डॉ. बाबासाहेब आंबेडकर यांनी दिलेल्या धम्मदीक्षेची आणि भारतीय संविधानातील स्वातंत्र्य, समता, बंधुता व वैज्ञानिक दृष्टिकोन या मूल्यांची जपणूक करत ही संस्था शैक्षणिक व सामाजिक कल्याणकारी उपक्रम राबवते."
                    : "Inspired by the historic Dhamma Diksha led by Dr. B. R. Ambedkar at Deekshabhoomi, Nagpur (14 October 1956), and grounded in constitutional ideals of Liberty, Equality, Fraternity, Scientific Temper, alongside Buddhist Karuna, Pragya, and Sheel."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <blockquote className="p-4 bg-[#FAF8F4] border-l-4 border-[#1D4ED8] rounded-r-xl">
                <p className="font-serif text-sm italic text-[#0F294A]">
                  “
                  {locale === "mr"
                    ? AMBEDKAR_QUOTES.cultivationOfMind.mr
                    : AMBEDKAR_QUOTES.cultivationOfMind.en}
                  ”
                </p>
                <footer className="text-xs text-[#64748B] mt-1 font-medium">
                  —{" "}
                  {locale === "mr"
                    ? AMBEDKAR_QUOTES.cultivationOfMind.attributionMr
                    : AMBEDKAR_QUOTES.cultivationOfMind.attributionEn}
                </footer>
              </blockquote>

              <blockquote className="p-4 bg-[#FAF8F4] border-l-4 border-[#C98A1A] rounded-r-xl">
                <p className="font-serif text-sm italic text-[#0F294A]">
                  “
                  {locale === "mr"
                    ? AMBEDKAR_QUOTES.womenProgress.mr
                    : AMBEDKAR_QUOTES.womenProgress.en}
                  ”
                </p>
                <footer className="text-xs text-[#64748B] mt-1 font-medium">
                  —{" "}
                  {locale === "mr"
                    ? AMBEDKAR_QUOTES.womenProgress.attributionMr
                    : AMBEDKAR_QUOTES.womenProgress.attributionEn}
                </footer>
              </blockquote>
            </div>
        </section>
      </Section>

      <Section size="md" reveal revealDelay={0.3}>
        {/* Sacred Buddhist Heritage, Dharma Wheel, Bodhi Tree & Architecture */}
        <section className="card-outlined p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9A650C]">
              {locale === "mr"
                ? "धम्म प्रतीके व ऐतिहासिक वारसा"
                : "Buddhist Heritage, Symbols & Architecture"}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
              {locale === "mr"
                ? "धम्मचक्र, बोधी वृक्ष व भारतीय बौद्ध स्थापत्य"
                : "Honouring the Dharma Wheel, Bodhi Tree & Vihara Tradition"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-[#FAF8F4] border border-slate-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#0F294A] flex items-center justify-center">
                  <DharmaWheelSvg className="w-7 h-7" strokeColor="#FDE68A" />
                </div>
                <h3 className="font-serif font-bold text-[#0F294A]">
                  {locale === "mr" ? "धम्मचक्र (Dharma Wheel)" : "Dharma Wheel"}
                </h3>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Represents the Noble Eightfold Path and the timeless wheel of Dhamma, linking
                ethical conduct with social justice.
              </p>
            </div>

            <div className="card-outlined overflow-hidden">
              <div className="relative h-36">
                <Image
                  src="/images/bodhi-tree.jpg"
                  alt="Sacred Bodhi Tree in morning sunlight"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-serif font-bold text-sm text-[#0F294A] flex items-center gap-1.5">
                  <BodhiLeafSvg className="w-4 h-4" color="#0F766E" />
                  <span>{locale === "mr" ? "पवित्र बोधी वृक्ष" : "Sacred Bodhi Tree"}</span>
                </h3>
                <p className="text-xs text-[#475569]">
                  A living emblem of wisdom, enlightenment, and peaceful coexistence.
                </p>
              </div>
            </div>

            <div className="card-outlined overflow-hidden">
              <div className="relative h-36">
                <Image
                  src="/images/buddhist-architecture.jpg"
                  alt="Buddhist stone stupa and carved torana gateway"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-serif font-bold text-sm text-[#0F294A]">
                  {locale === "mr"
                    ? "बौद्ध स्थापत्य व विहार वारसा"
                    : "Stupa & Vihara Architecture"}
                </h3>
                <p className="text-xs text-[#475569]">
                  Honouring Maharashtra&apos;s Buddhist cave viharas, toranas, and Deekshabhoomi.
                </p>
              </div>
            </div>
          </div>
        </section>
      </Section>

      <Section size="md" reveal revealDelay={0.35}>
        {/* Our Members */}
        <section className="card-outlined p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9A650C]">
              {locale === "mr" ? "संस्थेचे सदस्य" : "Society Members"}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
              {locale === "mr" ? "आमचे सदस्य" : "Our Members"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                nameEn: "Dr. Sanjay Khobragade",
                nameMr: "डॉ. संजय खोब्रागडे",
              },
              {
                nameEn: "Mr. Mahendra Mohan Ingle",
                nameMr: "श्री. महेंद्र मोहन इंगळे",
              },
              {
                nameEn: "Mrs. Sunita Khillare",
                nameMr: "सौ. सुनीता खिल्लारे",
              },
            ].map((member) => (
              <article
                key={member.nameEn}
                className="card-outlined overflow-hidden flex flex-col bg-white"
              >
                <div className="h-56 bg-[#FAF8F4] border-b border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400">
                  <div className="w-20 h-20 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                    <User className="w-9 h-9 text-[#0F294A]/40" />
                  </div>
                </div>
                <div className="p-5 text-center space-y-1">
                  <h3 className="font-serif text-lg font-bold text-[#0F294A]">
                    {locale === "mr" ? member.nameMr : member.nameEn}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A650C]">
                    {locale === "mr" ? "सदस्य" : "Member"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </Section>

      <Section size="md" reveal revealDelay={0.4}>
        {/* Constitution & Objects Summary */}
        <section className="card-outlined p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0F766E]">
              <Users className="w-5 h-5" />
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
              {locale === "mr"
                ? "संस्थेची मुख्य उद्दिष्टे (घटनेनुसार सारांश)"
                : "Summary of Society Objects & Scope"}
            </h2>
          </div>
          <p className="text-sm text-[#475569]">
            {locale === "mr"
              ? "सोसायटीची सर्व सार्वजनिक प्रकाशने व कार्यक्रम तिच्या अधिकृत नोंदणीकृत घटना व नियमांच्या अधीन राहून राबवले जातात:"
              : "All public programmes, membership rules, and disclosures remain strictly aligned with the Society's approved constitution and applicable Maharashtra charity/society laws:"}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 border border-slate-200 rounded-xl bg-[#FAF8F4]">
              <h3 className="font-semibold text-[#0F294A]">1. Education & Youth</h3>
              <p className="text-xs text-[#475569] mt-1">
                Scholarships awareness, mentoring, competitive exam readiness, digital literacy, and study circles.
              </p>
            </div>
            <div className="p-4 border border-slate-200 rounded-xl bg-[#FAF8F4]">
              <h3 className="font-semibold text-[#0F294A]">2. Livelihood & Welfare</h3>
              <p className="text-xs text-[#475569] mt-1">
                Verified job/apprenticeship information, health awareness, and confidential referral pathways.
              </p>
            </div>
            <div className="p-4 border border-slate-200 rounded-xl bg-[#FAF8F4]">
              <h3 className="font-semibold text-[#0F294A]">3. Equality & Community</h3>
              <p className="text-xs text-[#475569] mt-1">
                Women empowerment, constitutional awareness, district chapter networks, and transparent membership records.
              </p>
            </div>
          </div>
        </section>
      </Section>
    </PublicShell>
  );
}

export default function AboutPage(props: PageProps<"/about-us">) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <AboutContent searchParams={props.searchParams} />
    </Suspense>
  );
}
