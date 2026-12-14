import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Scale,
  Shield,
  Users,
  Heart,
  GraduationCap,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageShellFallback } from "@/components/PageShellFallback";
import { Section } from "@/components/Section";
import {
  BodhiLeafSvg,
  DharmachakraSvg,
} from "@/components/BrandEmblems";
import { getRequestLocale } from "@/lib/locale-server";
import {
  LEADERSHIP_MEMBERS,
  EXECUTIVE_MEMBERS,
} from "@/lib/members";

async function AboutContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getRequestLocale(searchParams);
  const isMr = locale === "mr";

  return (
    <PublicShell locale={locale}>
      {/* 2. WHO WE ARE */}
      <Section size="md" reveal revealDelay={0.1}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#9A650C]">
                <Building2 className="w-3.5 h-3.5" />
                {isMr ? "आमच्याबद्दल" : "About Us"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0F294A] tracking-tight">
                Who We Are
              </h2>
            </div>

            <p className="text-[#0F172A] text-sm sm:text-base leading-relaxed text-[#475569]">
              Buddhist Ambedkarite Peoples Vidarbh Help Association (BAP-VHA) is a
              community-oriented organisation committed to the upliftment,
              empowerment and collective development of the Buddhist Ambedkarite
              community.
            </p>

            <div className="space-y-4">
              <p className="text-[#0F172A] text-sm sm:text-base leading-relaxed text-[#475569]">
                Rooted in the values of equality, liberty, fraternity, compassion and
                social justice, we believe that every individual deserves access to
                opportunities, guidance and the resources needed to build a better
                future.
              </p>
              <p className="text-[#0F172A] text-sm sm:text-base leading-relaxed text-[#475569]">
                Our aim is to create a supportive and connected community where
                individuals can seek assistance, share knowledge, discover
                opportunities and contribute towards the progress of others.
              </p>
              <p className="text-[#0F172A] text-sm sm:text-base leading-relaxed text-[#475569]">
                Through community support, educational encouragement, business
                guidance, networking and social welfare initiatives, we aspire to
                bridge gaps and help people move forward together.
              </p>
              <p className="text-[#0F172A] text-sm sm:text-base leading-relaxed text-[#475569]">
                We believe that meaningful progress happens when a community stands
                united, supports its members and creates opportunities for everyone.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative aspect-[4/5] rounded-xl overflow-hidden border border-slate-200 shadow-sm">
            <Image
              src="/images/constitutional-legacy.jpg"
              alt="Constitutional volumes, pen, eyeglasses, and Ashoka Dharmachakra emblem"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F294A]/20 via-transparent to-transparent" />
          </div>
        </section>
      </Section>

      {/* 3. MISSION AND VISION */}
      <Section size="md" reveal revealDelay={0.2}>
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article
            className="card-outlined p-6 sm:p-8 rounded-xl relative overflow-hidden border-[#C98A1A]/20 group"
          >
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-10 h-10 rounded-full bg-[#C98A1A]/10 flex items-center justify-center text-[#C98A1A] group-hover:bg-[#C98A1A] group-hover:text-white transition-colors">
                <Scale className="w-5 h-5" />
              </span>
              <h3 className="font-serif text-xl font-bold text-[#0F294A] mb-0">
                Our Mission
              </h3>
            </div>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              To empower the Buddhist Ambedkarite community through education,
              financial guidance, business development, networking and collective
              social support.
            </p>
          </article>

          <article
            className="card-outlined p-6 sm:p-8 rounded-xl relative overflow-hidden border-[#1D4ED8]/20 group"
          >
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-10 h-10 rounded-full bg-[#1D4ED8]/10 flex items-center justify-center text-[#1D4ED8] group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h3 className="font-serif text-xl font-bold text-[#0F294A] mb-0">
                Our Vision
              </h3>
            </div>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              To build an educated, united, self-reliant and progressive community
              where every individual has the opportunity to grow and contribute.
            </p>
          </article>
        </section>
      </Section>

      {/* 4. CORE VALUES */}
      <Section size="md" reveal revealDelay={0.3}>
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#9A650C]">
                <Heart className="w-3.5 h-3.5" />
                {isMr ? "आमचे मुख्य मूल्ये" : "Our Core Values"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0F294A] tracking-tight">
                Our Core Values
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                id: "equality",
                titleEn: "Equality",
                titleMr: "समानता",
                descEn: "Equal opportunities, dignity and respect for all.",
                descMr: "सर्वांसाठी समान संधी, आदर आणि प्रतिष्ठा.",
                icon: Scale,
                color: "#0F294A",
              },
              {
                id: "fraternity",
                titleEn: "Fraternity",
                titleMr: "बंधुता",
                descEn: "Unity, mutual support and collective progress.",
                descMr: "एकता, परस्पर सहकार आणि सामूहिक प्रगती.",
                icon: Users,
                color: "#C98A1A",
              },
              {
                id: "education",
                titleEn: "Education",
                titleMr: "शिक्षण",
                descEn: "Knowledge as a foundation for empowerment.",
                descMr: "सक्षमीकरणाचा पाया म्हणून ज्ञान.",
                icon: GraduationCap,
                color: "#1D4ED8",
              },
              {
                id: "compassion",
                titleEn: "Compassion",
                titleMr: "करुणा",
                descEn: "Helping people with understanding and empathy.",
                descMr: "समजदारी आणि सहानुभूतीने लोकांना मदत करणे.",
                icon: Heart,
                color: "#0F766E",
              },
              {
                id: "unity",
                titleEn: "Unity",
                titleMr: "एकता",
                descEn: "Working together towards shared goals.",
                descMr: "सामायिक उद्दिष्टांसाठी एकत्र काम करणे.",
                icon: Shield,
                color: "#0F294A",
              },
              {
                id: "empowerment",
                titleEn: "Empowerment",
                titleMr: "सक्षमीकरण",
                descEn: "Creating opportunities for sustainable growth.",
                descMr: "टिकाऊ वाढीसाठी संधी निर्माण करणे.",
                icon: Sparkles,
                color: "#C98A1A",
              },
            ].map((value) => (
              <article
                key={value.id}
                className="card-outlined p-6 sm:p-7 rounded-xl border-[#FAF8F4] group hover:border-[#C98A1A]/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FAF8F4] flex items-center justify-center text-[value.color] mb-3 group-hover:bg-[value.color] group-hover:text-white transition-colors">
                  <value.icon className="w-5 h-5" />
                </div>
                <h4 className="font-serif text-lg font-bold text-[#0F294A] mb-2">
                  {isMr ? value.titleMr : value.titleEn}
                </h4>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {isMr ? value.descMr : value.descEn}
                </p>
              </article>
            ))}
          </div>
        </section>
      </Section>

      {/* 5. LEADERSHIP AND MEMBERS */}
      <Section size="md" reveal revealDelay={0.4} id="leadership">
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#9A650C]">
                <Users className="w-3.5 h-3.5" />
                {isMr ? "आमचे नेतृत्व व सदस्य" : "The People Behind Our Mission"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0F294A] tracking-tight">
                The People Behind Our Mission
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] max-w-md mt-2 lg:mt-0">
              {isMr
                ? "प्रत्येक अर्थपूर्ण बदल अशा लोकांपासून सुरू होते जे फरक करण्यावर विश्वास ठेवतात. आमच्या समुदायाला नेतृत्व, अनुभव व वचनबद्धता देणारे व्यक्ती ओळखा."
                : "Every meaningful change begins with people who believe in making a difference. Meet the individuals contributing their leadership, experience and commitment to our community."}
            </p>
          </div>

          {/* Leadership - Prominent */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {LEADERSHIP_MEMBERS.map((member) => {
              const isPresident = member.id === "president";
              return (
                <article
                  key={member.id}
                  className={`card-outlined p-6 sm:p-8 rounded-xl relative overflow-hidden border-[#FAF8F4] group ${
                    isPresident
                      ? "ring-2 ring-[#0F294A] bg-white"
                      : ""
                  }`}
                >
                  {isPresident && (
                    <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#0F294A] text-[10px] font-bold text-white uppercase tracking-tight">
                      President
                    </div>
                  )}
                  <div className="relative h-48 w-full rounded-xl bg-[#FAF8F4] border border-slate-200 flex items-center justify-center mb-6 overflow-hidden">
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={`${member.nameEn} portrait`}
                        fill
                        sizes="(max-width: 768px) 300px, 150px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-white border-4 border-slate-200 flex items-center justify-center text-[#0F294A]/40 shadow-xs">
                        <Users className="w-10 h-10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F294A]/20 via-transparent to-transparent" />
                  </div>
                  <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F294A] mb-1">
                    {isMr ? member.nameMr : member.nameEn}
                  </h4>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#C98A1A]">
                    {isMr ? member.designationMr : member.designationEn}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Executive Members */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF8F4] border border-slate-200 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#0F294A]">
              <Users className="w-3 h-3" />
              {isMr ? "कार्यकारी सदस्य" : "Executive Members"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {EXECUTIVE_MEMBERS.map((member) => (
                <article
                  key={member.id}
                  className="card-outlined p-5 sm:p-6 rounded-xl border-[#FAF8F4] group hover:border-[#C98A1A]/50 transition-colors"
                >
                  <div className="h-32 w-full rounded-lg bg-[#FAF8F4] border border-slate-200 flex items-center justify-center mb-4 overflow-hidden">
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={`${member.nameEn} portrait`}
                        fill
                        sizes="(max-width: 768px) 150px, 100px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-[#0F294A]/40 shadow-xs">
                        <Users className="w-7 h-7" />
                      </div>
                    )}
                  </div>
                  <h5 className="font-serif text-sm font-bold text-[#0F294A] mb-1 leading-tight">
                    {isMr ? member.nameMr : member.nameEn}
                  </h5>
                  <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[#C98A1A]">
                    {isMr ? member.designationMr : member.designationEn}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Section>

      {/* 6. CLOSING CTA */}
      <Section size="md" reveal revealDelay={0.5}>
        <section
          className="relative overflow-hidden rounded-2xl p-6 sm:p-10 bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] border border-[#C98A1A]/30 shadow-xl text-white"
        >
          <div className="absolute -top-10 -right-10 text-[#C98A1A]/10" aria-hidden="true">
            <DharmachakraSvg className="w-[320px] h-[320px]" />
          </div>
          <div className="relative z-10 max-w-2xl text-center space-y-6">
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#C98A1A]">
              <BodhiLeafSvg className="w-3.5 h-3.5" color="#C98A1A" />
              {isMr ? "सामूहिक जबाबदारी" : "Together We Rise"}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-[1.2]">
              {isMr ? "संघटनेसोबत एक अधिक मजबूत उद्याचे निर्माण करूया." : "Together, We Can Create a Stronger Tomorrow."}
            </h2>
            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto">
              {isMr
                ? "प्रगती कोणत्याही वैयक्तिक प्रवासाची नाही. ती एक सामूहिक जबाबदारी आहे. BAP-VHA हात जोडा आणि सहाय्य, संधी आणि सक्षमीकरणाला वचनबद्ध समुदायाचाच एक भाग व्हा."
                : "Progress is not an individual journey. It is a collective responsibility. Join hands with BAP-VHA and become a part of a community committed to support, opportunity and empowerment."}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/join-us"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#C98A1A] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-base shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5"
              >
                {isMr ? "संघटनेत सामील व्हा" : "Join Our Community"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-base transition-colors"
              >
                {isMr ? "संपर्क साधा" : "Contact Us"}
              </Link>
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
