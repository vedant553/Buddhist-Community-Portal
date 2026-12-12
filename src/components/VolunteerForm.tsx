"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { VIDARBHA_DISTRICTS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n";

export function VolunteerForm({ locale }: { locale: Locale }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<string>(VIDARBHA_DISTRICTS[0]);
  const [areasOfInterest, setAreasOfInterest] = useState("Education Mentoring & Study Circles");
  const [skills, setSkills] = useState("");
  const [availability, setAvailability] = useState("Weekends");
  const [languages, setLanguages] = useState("Marathi, Hindi, English");
  const [safeguardingAgreed, setSafeguardingAgreed] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volunteerRef, setVolunteerRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          district,
          areasOfInterest,
          skills,
          availability,
          languages,
          safeguardingAgreed,
          privacyConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit volunteer form.");
      } else {
        setVolunteerRef(data.volunteerRef);
      }
    } catch {
      setError("Network error while registering.");
    } finally {
      setSubmitting(false);
    }
  }

  if (volunteerRef) {
    return (
      <div className="bg-emerald-50 border border-emerald-300 rounded p-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-900 font-bold text-lg">
          <CheckCircle2 className="w-6 h-6" />
          <span>
            {locale === "mr"
              ? "स्वयंसेवक नोंदणी यशस्वी"
              : "Volunteer Registration Received"}
          </span>
        </div>
        <p className="text-sm text-emerald-950">
          {locale === "mr" ? "नोंदणी क्रमांक:" : "Volunteer Reference:"}{" "}
          <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-300">
            {volunteerRef}
          </strong>
        </p>
        <p className="text-xs sm:text-sm text-emerald-900">
          {locale === "mr"
            ? "संबंधित जिल्हा समन्वयक तुमची उपलब्धता तपासून कार्यपरिचय व मार्गदर्शनासाठी संपर्क करतील."
            : "Your District Coordinator will review availability and share induction & safeguarding guidance."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="civic-card p-6 sm:p-8 space-y-5"
    >
      {error && (
        <div role="alert" className="p-3 rounded bg-red-50 border border-red-300 text-sm text-red-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "पूर्ण नाव *" : "Full Name *"}
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "मोबाईल क्रमांक *" : "Phone Number *"}
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base tabular-nums"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "ईमेल (ऐच्छिक)" : "Email (Optional)"}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "पसंतीचा जिल्हा *" : "Preferred District *"}
          </label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
          >
            {VIDARBHA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "आवडीचे कार्यक्षेत्र *" : "Areas of Interest *"}
          </label>
          <select
            value={areasOfInterest}
            onChange={(e) => setAreasOfInterest(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
          >
            <option value="Education Mentoring & Study Circles">
              Education Mentoring & Study Circles
            </option>
            <option value="Scholarship & Exam Guidance">
              Scholarship & Exam Guidance
            </option>
            <option value="Employment & Career Counselling">
              Employment & Career Counselling
            </option>
            <option value="Women & Youth Empowerment">
              Women & Youth Empowerment
            </option>
            <option value="Event Coordination & Health Camps">
              Event Coordination & Health Camps
            </option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "उपलब्धता *" : "Availability *"}
          </label>
          <input
            type="text"
            required
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="e.g., Weekends, 4 hrs/week"
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "कौशल्ये व अनुभव *" : "Skills & Background *"}
          </label>
          <input
            type="text"
            required
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="e.g., Teaching, Career counselling, Legal aid, First aid"
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "भाषा *" : "Languages Spoken *"}
          </label>
          <input
            type="text"
            required
            value={languages}
            onChange={(e) => setLanguages(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
          />
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-200">
        <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0F172A] cursor-pointer">
          <input
            type="checkbox"
            required
            checked={safeguardingAgreed}
            onChange={(e) => setSafeguardingAgreed(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0F294A]"
          />
          <span>
            {locale === "mr"
              ? "मी सोसायटीच्या स्वयंसेवक आचारसंहितेचे व बाल/महिला सुरक्षा मार्गदर्शक तत्त्वांचे पालन करण्याची हमी देतो/देते."
              : "I acknowledge expected volunteer duties, respectful conduct, and the Society's safeguarding guidelines."}
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0F172A] cursor-pointer">
          <input
            type="checkbox"
            required
            checked={privacyConsent}
            onChange={(e) => setPrivacyConsent(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0F294A]"
          />
          <span>
            {locale === "mr"
              ? "जिल्हा समन्वयनासाठी माझा संपर्क तपशील वापरण्यास मी संमती देतो/देते."
              : "I consent to coordinators contacting me regarding district volunteering opportunities."}
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-3 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:opacity-60"
      >
        {submitting
          ? locale === "mr"
            ? "नोंदणी होत आहे..."
            : "Submitting..."
          : locale === "mr"
            ? "स्वयंसेवक नोंदणी पूर्ण करा"
            : "Submit Volunteer Registration"}
      </button>
    </form>
  );
}
