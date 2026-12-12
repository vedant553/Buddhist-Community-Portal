"use client";

import React, { useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { VIDARBHA_DISTRICTS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n";

export function HelpRequestForm({ locale }: { locale: Locale }) {
  const [applicantName, setApplicantName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<string>(VIDARBHA_DISTRICTS[0]);
  const [supportCategory, setSupportCategory] = useState("Educational Scholarship Guidance");
  const [essentialSummary, setEssentialSummary] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [caseRef, setCaseRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/help-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantName,
          phone,
          email,
          district,
          supportCategory,
          essentialSummary,
          privacyConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request.");
      } else {
        setCaseRef(data.caseRef);
      }
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  }

  if (caseRef) {
    return (
      <div className="bg-emerald-50 border border-emerald-300 rounded p-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-900 font-bold text-lg">
          <CheckCircle2 className="w-6 h-6" />
          <span>
            {locale === "mr"
              ? "गोपनीय मदत विनंती नोंदवली गेली"
              : "Confidential Help Request Logged"}
          </span>
        </div>
        <p className="text-sm text-emerald-950">
          {locale === "mr"
            ? "तुमचा संदर्भ क्रमांक:"
            : "Your Reference Number:"}{" "}
          <strong className="font-mono text-base bg-white px-2 py-0.5 rounded border border-emerald-300">
            {caseRef}
          </strong>
        </p>
        <p className="text-xs sm:text-sm text-emerald-900">
          {locale === "mr"
            ? "अधिकृत कल्याण केसवर्कर ३ ते ५ कामकाजाच्या दिवसांत संपर्क करतील. तुमची वैयक्तिक माहिती कधीही सार्वजनिक केली जाणार नाही."
            : "A designated Welfare Caseworker will review your request and contact you within 3–5 working days. Case status is never exposed publicly."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="civic-card p-6 sm:p-8 space-y-5"
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E] bg-teal-50 border border-teal-200 px-3 py-2 rounded">
        <Lock className="w-4 h-4 shrink-0" />
        <span>
          {locale === "mr"
            ? "गोपनीय अर्ज: केवळ नियुक्त केसवर्करच ही माहिती पाहू शकतात."
            : "Private Form: Accessible strictly to designated Welfare Caseworkers."}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded bg-red-50 border border-red-300 text-sm text-red-900"
        >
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
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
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
            placeholder="10-digit mobile number"
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white tabular-nums"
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
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "जिल्हा *" : "District *"}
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

      <div>
        <label className="block text-sm font-semibold text-[#0F294A] mb-1">
          {locale === "mr" ? "मदतीचा प्रकार *" : "Support Category *"}
        </label>
        <select
          value={supportCategory}
          onChange={(e) => setSupportCategory(e.target.value)}
          className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
        >
          <option value="Educational Scholarship Guidance">
            Educational Scholarship Guidance
          </option>
          <option value="Career / Skill Counselling">
            Career / Skill Counselling
          </option>
          <option value="Welfare / Govt. Scheme Referral">
            Welfare / Govt. Scheme Referral
          </option>
          <option value="Emergency Family Guidance">
            Emergency Family Guidance (Non-medical referral)
          </option>
          <option value="Legal / Rights Awareness Referral">
            Legal / Rights Awareness Referral
          </option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#0F294A] mb-1">
          {locale === "mr"
            ? "मदतीचा थोडक्यात तपशील (संवेदनशील कागदपत्रे येथे जोडू नयेत) *"
            : "Brief Summary of Need (Keep minimal; do not paste sensitive IDs) *"}
        </label>
        <textarea
          required
          rows={4}
          value={essentialSummary}
          onChange={(e) => setEssentialSummary(e.target.value)}
          placeholder={
            locale === "mr"
              ? "कृपया मदतीची गरज थोडक्यात लिहा..."
              : "Briefly describe how our education or welfare desk can guide you..."
          }
          className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
        />
      </div>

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
            ? "मी गोपनीयता धोरण वाचले असून केवळ मार्गदर्शन व पडताळणीसाठी ही माहिती वापरण्यास संमती देतो/देते."
            : "I confirm the Privacy Notice and consent to the Society reviewing these minimal details solely for welfare/education referral."}
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-3 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:opacity-60"
      >
        {submitting
          ? locale === "mr"
            ? "पाठवत आहे..."
            : "Submitting..."
          : locale === "mr"
            ? "गोपनीय मदत विनंती पाठवा"
            : "Submit Private Help Request"}
      </button>
    </form>
  );
}
