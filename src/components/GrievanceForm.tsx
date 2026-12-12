"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { VIDARBHA_DISTRICTS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n";

export function GrievanceForm({ locale }: { locale: Locale }) {
  const [ticketType, setTicketType] = useState<"ENQUIRY" | "GRIEVANCE" | "CORRECTION">("ENQUIRY");
  const [senderName, setSenderName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<string>(VIDARBHA_DISTRICTS[0]);
  const [category, setCategory] = useState("General Enquiry");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketRef, setTicketRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketType,
          senderName,
          phone,
          email,
          district,
          category,
          subject,
          message,
          privacyConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to log enquiry/grievance.");
      } else {
        setTicketRef(data.ticketRef);
      }
    } catch {
      setError("Network error while submitting.");
    } finally {
      setSubmitting(false);
    }
  }

  if (ticketRef) {
    return (
      <div className="bg-emerald-50 border border-emerald-300 rounded p-6 space-y-2">
        <div className="flex items-center gap-2 font-bold text-emerald-900 text-lg">
          <CheckCircle2 className="w-6 h-6" />
          <span>
            {locale === "mr" ? "नोंदणी प्राप्त झाली" : "Ticket Logged Successfully"}
          </span>
        </div>
        <p className="text-sm text-emerald-950">
          {locale === "mr" ? "संदर्भ क्रमांक:" : "Reference Ticket ID:"}{" "}
          <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-300">
            {ticketRef}
          </strong>
        </p>
        <p className="text-xs sm:text-sm text-emerald-900">
          Our Website Coordinator or Grievance Approver will review and respond via your preferred contact.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="civic-card p-6 sm:p-8 space-y-4"
    >
      <h2 className="font-serif text-xl font-bold text-[#0F294A]">
        {locale === "mr"
          ? "चौकशी, तक्रार किंवा माहिती दुरुस्ती फॉर्म"
          : "Enquiry, Grievance & Correction Form"}
      </h2>

      {error && (
        <div role="alert" className="p-3 rounded bg-red-50 border border-red-300 text-sm text-red-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "प्रकार *" : "Submission Type *"}
          </label>
          <select
            value={ticketType}
            onChange={(e) =>
              setTicketType(e.target.value as "ENQUIRY" | "GRIEVANCE" | "CORRECTION")
            }
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base bg-white"
          >
            <option value="ENQUIRY">General Enquiry</option>
            <option value="GRIEVANCE">Confidential Grievance / Complaint</option>
            <option value="CORRECTION">Data / Website Correction Request</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "विषय श्रेणी *" : "Category *"}
          </label>
          <input
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "पूर्ण नाव *" : "Full Name *"}
          </label>
          <input
            type="text"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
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
            {locale === "mr" ? "जिल्हा" : "District"}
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
          {locale === "mr" ? "विषय *" : "Subject *"}
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#0F294A] mb-1">
          {locale === "mr" ? "संदेश / तपशील *" : "Detailed Message *"}
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-base"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs sm:text-sm cursor-pointer">
        <input
          type="checkbox"
          required
          checked={privacyConsent}
          onChange={(e) => setPrivacyConsent(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#0F294A]"
        />
        <span>
          {locale === "mr"
            ? "माझी चौकशी किंवा तक्रार तपासण्यासाठी व उत्तरासाठी संपर्क वापरण्यास संमती आहे."
            : "I consent to the Society reviewing this enquiry/grievance and contacting me."}
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-3 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
      >
        {submitting
          ? locale === "mr"
            ? "पाठवत आहे..."
            : "Submitting..."
          : locale === "mr"
            ? "संदेश पाठवा"
            : "Submit Enquiry / Grievance"}
      </button>
    </form>
  );
}
