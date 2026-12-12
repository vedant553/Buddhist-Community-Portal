"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  FileUp,
  IndianRupee,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { VIDARBHA_DISTRICTS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n";

interface StatusResult {
  applicationRef: string;
  membershipId: string | null;
  fullName: string;
  district: string;
  communityCategory: string;
  status: string;
  eligibilityRemarks: string | null;
  currentCycleYear: number;
  validFrom: string | null;
  validUntil: string | null;
  applicableFee: {
    amountInr: number;
    cycleType: string;
    targetCycleYear: number;
  };
  societyUpiId: string;
  societyUpiName: string;
  upiDeepLink: string;
  latestPayment: {
    id: string;
    amountInr: number;
    cycleType: string;
    targetCycleYear: number;
    upiReferenceUtr: string | null;
    verificationStatus: string;
    verificationRemarks: string | null;
    receiptNumber: string | null;
    certificateNumber: string | null;
    certificateSentAt: string | null;
  } | null;
  verifiedPayments: {
    id: string;
    amountInr: number;
    targetCycleYear: number;
    receiptNumber: string | null;
    certificateNumber: string | null;
    verifiedAt: string | null;
  }[];
}

export function JoinUsClient({ locale }: { locale: Locale }) {
  const [activeTab, setActiveTab] = useState<"apply" | "status" | "renew">("apply");

  const [fullName, setFullName] = useState("");
  const [nationality, setNationality] = useState("Indian");
  const [communityCategory, setCommunityCategory] = useState<"BUDDHIST" | "MAHAR">("BUDDHIST");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<string>(VIDARBHA_DISTRICTS[0]);
  const [taluka, setTaluka] = useState("");
  const [address, setAddress] = useState("");
  const [occupation, setOccupation] = useState("");
  const [casteCertFile, setCasteCertFile] = useState<File | null>(null);
  const [selfDeclarationAccepted, setSelfDeclarationAccepted] = useState(false);
  const [codeOfConductAccepted, setCodeOfConductAccepted] = useState(false);
  const [privacyConsentAccepted, setPrivacyConsentAccepted] = useState(false);
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [lookupRef, setLookupRef] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [statusData, setStatusData] = useState<StatusResult | null>(null);

  const [upiUtr, setUpiUtr] = useState("");
  const [payerUpiApp, setPayerUpiApp] = useState("Google Pay / PhonePe / BHIM");
  const [upiSubmitting, setUpiSubmitting] = useState(false);
  const [upiError, setUpiError] = useState<string | null>(null);
  const [upiSuccessMsg, setUpiSuccessMsg] = useState<string | null>(null);

  async function handleApplySubmit(e: React.FormEvent) {
    e.preventDefault();
    setApplyError(null);
    if (nationality !== "Indian") {
      setApplyError(
        "Membership is restricted exclusively to Indian citizens from the Buddhist or Mahar community.",
      );
      return;
    }
    if (!casteCertFile) {
      setApplyError("Please upload your Caste Certificate document (PDF/JPG/PNG).");
      return;
    }

    setApplySubmitting(true);
    try {
      const fd = new FormData();
      fd.set("fullName", fullName);
      fd.set("nationality", nationality);
      fd.set("communityCategory", communityCategory);
      fd.set("phone", phone);
      fd.set("email", email);
      fd.set("district", district);
      fd.set("taluka", taluka);
      fd.set("address", address);
      fd.set("occupation", occupation);
      fd.set("selfDeclarationAccepted", String(selfDeclarationAccepted));
      fd.set("codeOfConductAccepted", String(codeOfConductAccepted));
      fd.set("privacyConsentAccepted", String(privacyConsentAccepted));
      fd.set("casteCertificate", casteCertFile);

      const res = await fetch("/api/membership/apply", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setApplyError(data.error || "Could not submit application.");
      } else {
        setSubmittedRef(data.applicationRef);
        setLookupRef(data.applicationRef);
        setLookupPhone(phone);
      }
    } catch {
      setApplyError("Network error while uploading application.");
    } finally {
      setApplySubmitting(false);
    }
  }

  async function fetchStatus(refValue: string, phoneValue: string) {
    setLookupError(null);
    setUpiError(null);
    setUpiSuccessMsg(null);
    setLookupLoading(true);
    try {
      const qs = new URLSearchParams({
        ref: refValue.trim(),
        phone: phoneValue.trim(),
      });
      const res = await fetch(`/api/membership/status?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setStatusData(null);
        setLookupError(data.error || "Record not found.");
      } else {
        setStatusData(data);
      }
    } catch {
      setLookupError("Unable to reach status service.");
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleLookupSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetchStatus(lookupRef, lookupPhone);
  }

  async function handleUpiSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!statusData) return;
    setUpiError(null);
    setUpiSuccessMsg(null);
    setUpiSubmitting(true);
    try {
      const res = await fetch("/api/membership/submit-upi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ref: statusData.membershipId || statusData.applicationRef,
          phone: lookupPhone,
          upiReferenceUtr: upiUtr,
          payerUpiApp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUpiError(data.error || "Unable to submit UPI reference.");
      } else {
        setUpiSuccessMsg(data.message);
        setUpiUtr("");
        await fetchStatus(
          statusData.membershipId || statusData.applicationRef,
          lookupPhone,
        );
      }
    } catch {
      setUpiError("Network error submitting UPI reference.");
    } finally {
      setUpiSubmitting(false);
    }
  }

  const canSubmitUpiPayment =
    statusData &&
    (statusData.status === "PAYMENT_PENDING" ||
      statusData.status === "ACTIVE" ||
      statusData.status === "LAPSED") &&
    statusData.latestPayment?.verificationStatus !== "PENDING_FINANCE_REVIEW";

  const stageStep = !statusData
    ? 0
    : statusData.status === "ACTIVE"
      ? 4
      : statusData.status === "PENDING_FINANCE_REVIEW"
        ? 3
        : statusData.status === "PAYMENT_PENDING"
          ? 2
          : 1;

  return (
    <div className="space-y-8">
      {/* Segmented Modern Pill Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200 inline-flex flex-wrap gap-1.5 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveTab("apply")}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "apply"
              ? "bg-[#0F294A] text-white shadow-xs"
              : "text-[#334155] hover:text-[#0F294A] hover:bg-white/60"
          }`}
        >
          {locale === "mr"
            ? "१. नवीन सदस्यत्व अर्ज (₹१,०००)"
            : "1. New Membership Application (₹1,000)"}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("status")}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "status"
              ? "bg-[#0F294A] text-white shadow-xs"
              : "text-[#334155] hover:text-[#0F294A] hover:bg-white/60"
          }`}
        >
          {locale === "mr"
            ? "२. स्थिती / UPI नोंदवा / प्रमाणपत्र"
            : "2. Track Status / UPI & Certificate"}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("renew")}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "renew"
              ? "bg-[#0F766E] text-white shadow-xs"
              : "text-[#0F766E] hover:bg-white/60"
          }`}
        >
          {locale === "mr"
            ? "३. वार्षिक नूतनीकरण (₹६००)"
            : "3. Annual Renewal — Year 2+ (₹600)"}
        </button>
      </div>

      {/* TAB 1: NEW APPLICATION */}
      {activeTab === "apply" && (
        <div className="civic-card p-6 sm:p-8">
          {submittedRef ? (
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-lg">
                <CheckCircle2 className="w-6 h-6" />
                <span>
                  {locale === "mr"
                    ? "अर्ज यशस्वीरित्या नोंदवला गेला (पात्रता पडताळणी प्रलंबित)"
                    : "Application Received — Pending Eligibility Verification"}
                </span>
              </div>
              <p className="text-sm text-emerald-950">
                {locale === "mr"
                  ? "तुमचा अर्ज संदर्भ क्रमांक:"
                  : "Application Reference Number:"}{" "}
                <strong className="font-mono text-base bg-white px-3 py-1 rounded-lg border border-emerald-300">
                  {submittedRef}
                </strong>
              </p>
              <p className="text-xs sm:text-sm text-emerald-900">
                {locale === "mr"
                  ? "अधिकृत पदाधिकारी तुमचे स्वयं-घोषणापत्र व जात प्रमाणपत्र तपासतील. पात्रता मंजूर झाल्यानंतरच ₹१,००० यूपीआय पेमेंटचा टप्पा सुरू होईल."
                  : "An authorised Office-bearer will review your self-declaration and Caste Certificate. No payment is collected now—UPI payment (₹1,000) opens only after eligibility approval."}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("status")}
                className="px-5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {locale === "mr"
                  ? "अर्ज स्थिती तपासा →"
                  : "Check Application Status →"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplySubmit} className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="font-serif text-2xl font-bold text-[#0F294A]">
                  {locale === "mr"
                    ? "सदस्यत्व नोंदणी अर्ज (प्रथम वर्ष: ₹१,०००)"
                    : "Membership Application Form (Year 1: ₹1,000)"}
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  {locale === "mr"
                    ? "फक्त भारतीय नागरिक आणि बौद्ध किंवा महार समुदायातील व्यक्तींसाठी. अर्ज सबमिट करताना शुल्क भरायचे नाही."
                    : "Open strictly to Indian citizens from the Buddhist or Mahar community. Payment happens only after Office-bearer verification."}
                </p>
              </div>

              {applyError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-sm text-red-900"
                >
                  {applyError}
                </div>
              )}

              {/* Step 1: Eligibility */}
              <div className="p-5 bg-[#FAF8F4] border border-slate-200 rounded-xl space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#0F294A] text-[#FDE68A] text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#0F294A]">
                    {locale === "mr"
                      ? "पात्रता निकष (भारतीय + बौद्ध किंवा महार)"
                      : "Eligibility Verification Criteria"}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "राष्ट्रीयत्व *" : "Nationality *"}
                    </label>
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    >
                      <option value="Indian">Indian</option>
                      <option value="Other">Other (Not Eligible)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr"
                        ? "समुदाय / प्रवर्ग *"
                        : "Eligible Community Category *"}
                    </label>
                    <select
                      value={communityCategory}
                      onChange={(e) =>
                        setCommunityCategory(e.target.value as "BUDDHIST" | "MAHAR")
                      }
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    >
                      <option value="BUDDHIST">Buddhist (बौद्ध)</option>
                      <option value="MAHAR">Mahar (महार)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 2: Personal Details */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#0F294A] text-[#FDE68A] text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#0F294A]">
                    {locale === "mr"
                      ? "वैयक्तिक आणि संपर्क तपशील"
                      : "Applicant Details"}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "संपूर्ण नाव *" : "Full Name (as on certificate) *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "मोबाईल क्रमांक *" : "Mobile Number *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base tabular-nums bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "ईमेल (प्रमाणपत्रासाठी)" : "Email (for certificate copy)"}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "जिल्हा *" : "District *"}
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    >
                      {VIDARBHA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "तालुका / शहर" : "Taluka / City"}
                    </label>
                    <input
                      type="text"
                      value={taluka}
                      onChange={(e) => setTaluka(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                      {locale === "mr" ? "व्यवसाय / शिक्षण" : "Occupation / Student"}
                    </label>
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                    {locale === "mr" ? "निवासी पत्ता *" : "Residential Address *"}
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-base bg-white"
                  />
                </div>
              </div>

              {/* Step 3: Caste Certificate Dropzone */}
              <div className="p-5 bg-blue-50/60 border-2 border-dashed border-blue-300 rounded-xl space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <label className="block text-sm font-bold text-[#0F294A] flex items-center gap-2">
                    <FileUp className="w-4 h-4 text-[#1D4ED8]" />
                    <span>
                      {locale === "mr"
                        ? "जात प्रमाणपत्र अपलोड (PDF / JPG / PNG, कमाल ५ MB) *"
                        : "Upload Caste Certificate Document (PDF / JPG / PNG, max 5 MB) *"}
                    </span>
                  </label>
                </div>
                <input
                  type="file"
                  required
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => setCasteCertFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm text-[#0F172A] file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0F294A] file:text-white hover:file:bg-[#1D4ED8] cursor-pointer"
                />
                {casteCertFile && (
                  <p className="text-xs font-semibold text-[#0F766E]">
                    Selected: {casteCertFile.name} ({Math.round(casteCertFile.size / 1024)} KB)
                  </p>
                )}
                <p className="text-xs text-[#475569]">
                  {locale === "mr"
                    ? "गोपनीयता संरक्षण: तुमचे जात प्रमाणपत्र खाजगी सुरक्षित सर्व्हरवर साठवले जाते व केवळ अधिकृत पात्रता तपासणी अधिकारीच पाहू शकतात."
                    : "DPDP Safeguard: Stored in private non-public storage visible only to authorised Eligibility Approvers (never publicly indexed)."}
                </p>
              </div>

              {/* Step 4: Self-Declaration & Consent */}
              <div className="space-y-3 pt-4 border-t border-slate-200 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="w-6 h-6 rounded-full bg-[#0F294A] text-[#FDE68A] text-xs font-bold flex items-center justify-center">
                    4
                  </span>
                  <span className="text-sm font-bold uppercase tracking-wide text-[#0F294A]">
                    {locale === "mr"
                      ? "स्वयं-घोषणापत्र व संमती"
                      : "Self-Declaration & Consent"}
                  </span>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={selfDeclarationAccepted}
                    onChange={(e) => setSelfDeclarationAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0F294A]"
                  />
                  <span>
                    <strong>Self-Declaration:</strong> I solemnly declare that I am an Indian
                    citizen belonging to the{" "}
                    {communityCategory === "BUDDHIST" ? "Buddhist" : "Mahar"} community, and
                    the attached Caste Certificate is genuine.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={codeOfConductAccepted}
                    onChange={(e) => setCodeOfConductAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0F294A]"
                  />
                  <span>
                    I agree to abide by the Society Constitution, Code of Conduct, and fee
                    schedule (₹1,000 first year; ₹600/year from Year 2 onwards).
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={privacyConsentAccepted}
                    onChange={(e) => setPrivacyConsentAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0F294A]"
                  />
                  <span>
                    I consent to the Society processing my personal data and Caste Certificate
                    for membership verification in accordance with the Privacy Notice.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={applySubmitting}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#0F294A] text-white font-semibold text-sm sm:text-base shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {applySubmitting
                  ? locale === "mr"
                    ? "अर्ज सादर होत आहे..."
                    : "Submitting Application..."
                  : locale === "mr"
                    ? "पात्रता तपासणीसाठी अर्ज पाठवा"
                    : "Submit Application for Eligibility Review"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 2 & TAB 3: LOOKUP, UPI PAYMENT & RENEWAL */}
      {(activeTab === "status" || activeTab === "renew") && (
        <div className="space-y-6">
          <form
            onSubmit={handleLookupSubmit}
            className="civic-card p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">
              {activeTab === "renew"
                ? locale === "mr"
                  ? "वार्षिक सदस्यत्व नूतनीकरण (₹६००) — जुन्या व थकीत सदस्यांसाठी"
                  : "Annual Membership Renewal (₹600) — Year 2+ & Returning Lapsed Members"
                : locale === "mr"
                  ? "अर्जाची स्थिती तपासा, UPI संदर्भ नोंदवा किंवा प्रमाणपत्र डाउनलोड करा"
                  : "Track Application, Submit UPI Reference & Download Certificate"}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              {activeTab === "renew"
                ? "Enter your existing Membership ID (e.g., BAPV-NGP-2025-0001) and registered phone number. Even if you missed previous renewal year(s), your renewal fee remains ₹600."
                : "Enter your Application Reference (APP-...) or Membership ID (BAPV-...) along with your registered mobile number."}
            </p>

            {lookupError && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-sm text-red-900">
                {lookupError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#0F294A] mb-1">
                  {activeTab === "renew"
                    ? "Membership ID *"
                    : "Application Ref or Membership ID *"}
                </label>
                <input
                  type="text"
                  required
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder={
                    activeTab === "renew" ? "BAPV-NGP-2025-0001" : "APP-2026-100102"
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base font-mono uppercase bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#0F294A] mb-1">
                  Registered Mobile *
                </label>
                <input
                  type="tel"
                  required
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-lg text-base tabular-nums bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>{lookupLoading ? "Checking..." : "Lookup Record"}</span>
              </button>
            </div>
          </form>

          {statusData && (
            <div className="civic-card p-6 sm:p-8 space-y-6">
              {/* Visual Progress Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { num: 1, label: "Submitted" },
                  { num: 2, label: "Eligibility Approved" },
                  { num: 3, label: "UPI Submitted" },
                  { num: 4, label: "Active & Certificate" },
                ].map((s) => {
                  const done = stageStep >= s.num;
                  return (
                    <div
                      key={s.num}
                      className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                        done
                          ? "bg-blue-50 border-blue-300 text-[#0F294A] font-semibold"
                          : "bg-slate-50 border-slate-200 text-[#64748B]"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center shrink-0 ${
                          done ? "bg-[#0F294A] text-white" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {s.num}
                      </span>
                      <span className="truncate">{s.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Summary Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-mono text-[#64748B]">
                    Ref: {statusData.applicationRef}
                    {statusData.membershipId && (
                      <>
                        {" "}
                        • ID: <strong className="text-[#0F294A]">{statusData.membershipId}</strong>
                      </>
                    )}
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-[#0F294A] mt-0.5">
                    {statusData.fullName}
                  </h3>
                  <p className="text-sm text-[#475569]">
                    Indian • {statusData.communityCategory} • {statusData.district}
                  </p>
                </div>

                <div className="text-right space-y-1">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      statusData.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-900"
                        : statusData.status === "PAYMENT_PENDING"
                          ? "bg-blue-100 text-blue-900"
                          : statusData.status === "REJECTED"
                            ? "bg-red-100 text-red-900"
                            : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {statusData.status.replace(/_/g, " ")}
                  </span>
                  {statusData.validUntil && (
                    <p className="text-xs text-[#64748B] tabular-nums">
                      Valid until: {statusData.validUntil.slice(0, 10)}
                    </p>
                  )}
                </div>
              </div>

              {/* Stage Messages */}
              {statusData.status === "PENDING_ELIGIBILITY" && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-sm text-amber-950">
                  <Clock className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Awaiting Office-Bearer Eligibility Review</p>
                    <p className="text-xs mt-1">
                      Your Caste Certificate and declaration are under review. UPI payment (₹1,000)
                      will unlock here as soon as an Approver approves your eligibility.
                    </p>
                  </div>
                </div>
              )}

              {statusData.status === "REJECTED" && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-950">
                  <p className="font-semibold">Application Not Approved</p>
                  <p className="text-xs mt-1">
                    {statusData.eligibilityRemarks || "Please contact the Society office for clarification."}
                  </p>
                </div>
              )}

              {statusData.latestPayment?.verificationStatus === "PENDING_FINANCE_REVIEW" && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3 text-sm text-blue-950">
                  <ShieldCheck className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      UPI Reference {statusData.latestPayment.upiReferenceUtr} Submitted — Pending Finance Verification
                    </p>
                    <p className="text-xs mt-1">
                      Amount: ₹{statusData.latestPayment.amountInr}. Our Finance Reviewer will match
                      this UTR against the Society bank/UPI statement and issue your Membership Certificate.
                    </p>
                  </div>
                </div>
              )}

              {/* UPI Payment & UTR Submission Box */}
              {canSubmitUpiPayment && (
                <div className="border-2 border-[#1D4ED8] bg-blue-50/40 rounded-xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase text-[#1D4ED8]">
                        {statusData.applicableFee.cycleType === "INITIAL_YEAR_1"
                          ? "Eligibility Approved — Year 1 Payment Open"
                          : `Year ${statusData.applicableFee.targetCycleYear} Renewal — Fixed ₹600 Rate`}
                      </span>
                      <h4 className="font-serif text-xl font-bold text-[#0F294A] flex items-center gap-1 mt-0.5">
                        <IndianRupee className="w-5 h-5" />
                        <span>
                          Pay ₹{statusData.applicableFee.amountInr.toLocaleString("en-IN")} via Society UPI
                        </span>
                      </h4>
                    </div>
                    <a
                      href={statusData.upiDeepLink}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#0F294A] transition-colors"
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Open UPI App</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white border border-slate-200 rounded-lg p-3.5">
                    <p>
                      <strong>Society UPI ID:</strong>{" "}
                      <span className="font-mono text-[#0F294A]">{statusData.societyUpiId}</span>
                    </p>
                    <p>
                      <strong>Payee Name:</strong> {statusData.societyUpiName}
                    </p>
                  </div>

                  {upiError && (
                    <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-300 text-xs sm:text-sm text-red-900">
                      {upiError}
                    </div>
                  )}
                  {upiSuccessMsg && (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-emerald-900">
                      {upiSuccessMsg}
                    </div>
                  )}

                  <form onSubmit={handleUpiSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                        UPI Reference / UTR Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={upiUtr}
                        onChange={(e) => setUpiUtr(e.target.value)}
                        placeholder="12-digit UTR e.g. 634512890456"
                        className="w-full min-h-[44px] px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono uppercase bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                        UPI App Used
                      </label>
                      <input
                        type="text"
                        value={payerUpiApp}
                        onChange={(e) => setPayerUpiApp(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={upiSubmitting}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>
                        {upiSubmitting ? "Submitting..." : "Submit UTR for Verification"}
                      </span>
                    </button>
                  </form>
                </div>
              )}

              {/* Verified Certificates & Receipts */}
              {statusData.verifiedPayments.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <h4 className="font-serif font-bold text-lg text-[#0F294A]">
                    Official Membership Certificates & Receipts
                  </h4>
                  <div className="space-y-2.5">
                    {statusData.verifiedPayments.map((vp) => {
                      const certUrl = `/api/membership/certificate?paymentId=${encodeURIComponent(
                        vp.id,
                      )}&ref=${encodeURIComponent(
                        statusData.membershipId || statusData.applicationRef,
                      )}&phone=${encodeURIComponent(lookupPhone)}`;

                      return (
                        <div
                          key={vp.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-sm"
                        >
                          <div>
                            <p className="font-semibold text-[#0F294A]">
                              Cycle Year {vp.targetCycleYear} — ₹{vp.amountInr.toLocaleString("en-IN")} Paid
                            </p>
                            <p className="text-xs text-[#475569] font-mono">
                              Certificate: {vp.certificateNumber} • Receipt: {vp.receiptNumber}
                            </p>
                          </div>
                          <a
                            href={certUrl}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0F294A] text-white font-semibold text-xs sm:text-sm transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download Certificate (PDF)</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
