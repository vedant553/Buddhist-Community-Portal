"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { VIDARBHA_DISTRICTS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n";

export interface PublicEventOption {
  id: string;
  titleEn: string;
  titleMr: string;
  eventDate: string;
  district: string;
}

export function EventRegistrationPanel({
  events,
  preselectedEventId,
  locale,
}: {
  events: PublicEventOption[];
  preselectedEventId?: string;
  locale: Locale;
}) {
  const [eventId, setEventId] = useState(
    preselectedEventId && events.some((e) => e.id === preselectedEventId)
      ? preselectedEventId
      : (events[0]?.id ?? ""),
  );
  const [participantName, setParticipantName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<string>(VIDARBHA_DISTRICTS[0]);
  const [accessibilityNeeds, setAccessibilityNeeds] = useState("");
  const [commsConsent, setCommsConsent] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registrationRef, setRegistrationRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          participantName,
          phone,
          email,
          district,
          accessibilityNeeds,
          commsConsent,
          photoConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete registration.");
      } else {
        setRegistrationRef(data.registrationRef);
      }
    } catch {
      setError("Network error while registering.");
    } finally {
      setSubmitting(false);
    }
  }

  if (events.length === 0) return null;

  if (registrationRef) {
    return (
      <div className="bg-emerald-50 border border-emerald-300 rounded p-6 space-y-2">
        <div className="flex items-center gap-2 font-bold text-emerald-900">
          <CheckCircle2 className="w-5 h-5" />
          <span>
            {locale === "mr"
              ? "कार्यक्रम नोंदणी पूर्ण झाली"
              : "Event Registration Confirmed"}
          </span>
        </div>
        <p className="text-sm text-emerald-950">
          {locale === "mr" ? "नोंदणी संदर्भ:" : "Registration Reference:"}{" "}
          <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-300">
            {registrationRef}
          </strong>
        </p>
        <button
          type="button"
          onClick={() => setRegistrationRef(null)}
          className="text-xs font-semibold text-[#1D4ED8] underline cursor-pointer pt-1"
        >
          {locale === "mr" ? "दुसऱ्या व्यक्तीची नोंदणी करा" : "Register another participant"}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="civic-card p-6 space-y-4"
    >
      <h2 className="font-serif text-xl font-bold text-[#0F294A]">
        {locale === "mr" ? "कार्यक्रम सहभाग नोंदणी" : "Register for an Upcoming Event"}
      </h2>

      {error && (
        <div role="alert" className="p-3 rounded bg-red-50 border border-red-300 text-sm text-red-900">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-[#0F294A] mb-1">
          {locale === "mr" ? "कार्यक्रम निवडा *" : "Select Event *"}
        </label>
        <select
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-sm bg-white"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.eventDate.slice(0, 10)} — {locale === "mr" ? ev.titleMr : ev.titleEn} ({ev.district})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#0F294A] mb-1">
            {locale === "mr" ? "सहभागीचे नाव *" : "Participant Name *"}
          </label>
          <input
            type="text"
            required
            value={participantName}
            onChange={(e) => setParticipantName(e.target.value)}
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
          {locale === "mr"
            ? "विशेष सुलभता गरजा (ऐच्छिक)"
            : "Accessibility / Seating Needs (Optional)"}
        </label>
        <input
          type="text"
          value={accessibilityNeeds}
          onChange={(e) => setAccessibilityNeeds(e.target.value)}
          placeholder="e.g., Wheelchair access, Marathi interpretation"
          className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
        />
      </div>

      <div className="space-y-2.5 pt-2 border-t border-slate-200 text-xs sm:text-sm">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={commsConsent}
            onChange={(e) => setCommsConsent(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0F294A]"
          />
          <span>
            {locale === "mr"
              ? "कार्यक्रमासंबंधित सूचना व वेळापत्रक पाठवण्यास माझी संमती आहे (आवश्यक) *"
              : "I consent to receiving essential event logistics updates (Required) *"}
          </span>
        </label>

        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={photoConsent}
            onChange={(e) => setPhotoConsent(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0F294A]"
          />
          <span>
            {locale === "mr"
              ? "सोसायटीच्या दस्तऐवजीकरणासाठी कार्यक्रम छायाचित्रांसाठी स्वतंत्र संमती (ऐच्छिक)"
              : "Optional Photo Consent: I permit consent-based Society photography at this event."}
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-5 py-2.5 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
      >
        {submitting
          ? locale === "mr"
            ? "नोंदणी सुरू..."
            : "Registering..."
          : locale === "mr"
            ? "सहभाग नोंदवा"
            : "Confirm Event Registration"}
      </button>
    </form>
  );
}
