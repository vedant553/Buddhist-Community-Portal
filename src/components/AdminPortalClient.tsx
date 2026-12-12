"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  Lock,
  LogOut,
  MessageSquareWarning,
  Newspaper,
  Settings,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { SocietyCrest } from "./BrandEmblems";
import { VIDARBHA_DISTRICTS } from "@/lib/constants";
import { getRoleLabel, hasPermission } from "@/lib/rbac";

type AdminTab =
  | "members"
  | "payments"
  | "volunteers"
  | "events"
  | "cases"
  | "grievances"
  | "content"
  | "settings"
  | "audit";

interface AdminMemberRow {
  id: string;
  applicationRef: string;
  membershipId: string | null;
  fullName: string;
  nationality: string;
  communityCategory: string;
  phone: string;
  email: string | null;
  district: string;
  taluka: string | null;
  address: string;
  status: string;
  currentCycleYear: number;
  applicableFeeInr: number;
  validFrom: string | null;
  validUntil: string | null;
  casteCertOriginalName: string;
  approverName: string | null;
  eligibilityRemarks: string | null;
  createdAt: string;
}

interface AdminPaymentRow {
  id: string;
  memberId: string;
  applicationRef: string;
  membershipId: string | null;
  memberName: string;
  district: string;
  phone: string;
  email: string | null;
  cycleType: string;
  targetCycleYear: number;
  amountInr: number;
  paymentMode: string;
  upiReferenceUtr: string | null;
  payerUpiApp: string | null;
  utrSubmittedAt: string | null;
  verificationStatus: string;
  verifierName: string | null;
  verifiedAt: string | null;
  verificationRemarks: string | null;
  receiptNumber: string | null;
  certificateNumber: string | null;
  certificateSentAt: string | null;
}

interface DashboardPayload {
  session: {
    userId: string;
    email: string;
    fullName: string;
    role: string;
  };
  members: AdminMemberRow[];
  payments: AdminPaymentRow[];
  volunteers: {
    id: string;
    volunteerRef: string;
    fullName: string;
    phone: string;
    district: string;
    areasOfInterest: string;
    skills: string;
    availability: string;
    languages: string;
    status: string;
    createdAt: string;
  }[];
  eventRegistrations: {
    id: string;
    registrationRef: string;
    eventTitle: string;
    eventDate: string;
    participantName: string;
    phone: string;
    district: string;
    commsConsent: boolean;
    photoConsent: boolean;
    createdAt: string;
  }[];
  helpCases: {
    id: string;
    caseRef: string;
    applicantName: string;
    phone: string;
    district: string;
    supportCategory: string;
    essentialSummary: string;
    status: string;
    caseworkerName: string | null;
    caseworkerNotes: string | null;
    referralOutcome: string | null;
    createdAt: string;
  }[];
  grievances: {
    id: string;
    ticketRef: string;
    ticketType: string;
    senderName: string;
    phone: string;
    category: string;
    subject: string;
    message: string;
    status: string;
    resolutionSummary: string | null;
    createdAt: string;
  }[];
  announcements: {
    id: string;
    titleEn: string;
    titleMr: string;
    category: string;
    isUrgent: boolean;
    isArchived: boolean;
    publishedAt: string;
  }[];
  settings: {
    societyLegalNameEn: string;
    societyLegalNameMr: string;
    registrationNumber: string;
    registrationDatePlace: string;
    charityTrustNumber: string;
    registeredAddressEn: string;
    registeredAddressMr: string;
    officialEmail: string;
    officialPhone: string;
    grievanceEmail: string;
    societyUpiId: string;
    societyUpiName: string;
    donationsEnabled: boolean;
    tax80gNotice: string;
  } | null;
  auditLogs: {
    id: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
    createdAt: string;
    actor: { fullName: string } | null;
  }[];
}

function getStatusBadgeClass(status: string): string {
  if (status === "ACTIVE" || status === "VERIFIED" || status === "RESOLVED" || status === "CLOSED") {
    return "bg-emerald-100 text-emerald-900 border-emerald-200";
  }
  if (status === "PAYMENT_PENDING") {
    return "bg-blue-100 text-blue-900 border-blue-200";
  }
  if (status === "REJECTED" || status === "LAPSED") {
    return "bg-red-100 text-red-900 border-red-200";
  }
  return "bg-amber-100 text-amber-900 border-amber-200";
}

export function AdminPortalClient() {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("members");

  // Spreadsheet Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Review Modals
  const [reviewMember, setReviewMember] = useState<AdminMemberRow | null>(null);
  const [eligibilityRemarks, setEligibilityRemarks] = useState("");
  const [reviewPayment, setReviewPayment] = useState<AdminPaymentRow | null>(null);
  const [paymentRemarks, setPaymentRemarks] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<DashboardPayload["settings"]>(null);

  // Content quick publish form
  const [noticeForm, setNoticeForm] = useState({
    titleEn: "",
    titleMr: "",
    summaryEn: "",
    summaryMr: "",
    category: "Announcement",
    isUrgent: false,
  });

  const applyDashboardPayload = useCallback(
    (payload: DashboardPayload) => {
      setData(payload);
      setSettingsForm(payload.settings);
      const r = payload.session.role;
      if (!hasPermission(r, "VIEW_MEMBERS_GRID")) {
        if (hasPermission(r, "VIEW_HELP_CASES")) setActiveTab("cases");
        else if (hasPermission(r, "VIEW_VOLUNTEERS")) setActiveTab("volunteers");
        else if (hasPermission(r, "MANAGE_CONTENT")) setActiveTab("content");
      } else if (r === "FINANCE_REVIEWER") {
        setActiveTab("payments");
      }
    },
    [],
  );

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const payload: DashboardPayload = await res.json();
      if (!res.ok) {
        setError("Unable to load admin workspace.");
      } else {
        setError(null);
        applyDashboardPayload(payload);
      }
    } catch {
      setError("Network error loading dashboard.");
    } finally {
      setLoading(false);
    }
  }, [router, applyDashboardPayload]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/dashboard");
        if (!active) return;
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const payload: DashboardPayload = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load admin workspace.");
        } else {
          setError(null);
          applyDashboardPayload(payload);
        }
      } catch {
        if (active) setError("Network error loading dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router, applyDashboardPayload]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function submitEligibilityDecision(decision: "APPROVE" | "REJECT") {
    if (!reviewMember) return;
    setActionBusy(true);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/admin/members/${reviewMember.id}/eligibility`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, remarks: eligibilityRemarks }),
      });
      const json = await res.json();
      if (!res.ok) {
        setActionFeedback(json.error || "Action failed.");
      } else {
        setActionFeedback(
          decision === "APPROVE"
            ? `Eligibility approved for ${reviewMember.fullName}. Applicant can now pay ₹1,000 via UPI.`
            : `Application rejected for ${reviewMember.fullName}.`,
        );
        setReviewMember(null);
        setEligibilityRemarks("");
        await loadDashboard();
      }
    } finally {
      setActionBusy(false);
    }
  }

  async function submitUpiVerification(decision: "VERIFY" | "REJECT") {
    if (!reviewPayment) return;
    setActionBusy(true);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/admin/payments/${reviewPayment.id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, remarks: paymentRemarks }),
      });
      const json = await res.json();
      if (!res.ok) {
        setActionFeedback(json.error || "Verification failed.");
      } else {
        setActionFeedback(
          decision === "VERIFY"
            ? `UPI Verified! Membership ID ${json.updatedMember?.membershipId ?? ""} & Certificate ${json.updatedPayment?.certificateNumber ?? ""} issued.`
            : `UPI reference flagged/rejected for re-submission.`,
        );
        setReviewPayment(null);
        setPaymentRemarks("");
        await loadDashboard();
      }
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm) return;
    setActionBusy(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      if (res.ok) {
        setActionFeedback("Society settings and registration details updated.");
        await loadDashboard();
      } else {
        const j = await res.json();
        setActionFeedback(j.error || "Failed to update settings.");
      }
    } finally {
      setActionBusy(false);
    }
  }

  async function handlePublishNotice(e: React.FormEvent) {
    e.preventDefault();
    setActionBusy(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "ANNOUNCEMENT", ...noticeForm }),
      });
      if (res.ok) {
        setActionFeedback("Bilingual notice published.");
        setNoticeForm({
          titleEn: "",
          titleMr: "",
          summaryEn: "",
          summaryMr: "",
          category: "Announcement",
          isUrgent: false,
        });
        await loadDashboard();
      } else {
        const j = await res.json();
        setActionFeedback(j.error || "Failed to publish notice.");
      }
    } finally {
      setActionBusy(false);
    }
  }

  const filteredMembers = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.toLowerCase();
    return data.members.filter((m) => {
      if (districtFilter && m.district !== districtFilter) return false;
      if (statusFilter && m.status !== statusFilter) return false;
      if (categoryFilter && m.communityCategory !== categoryFilter) return false;
      if (
        q &&
        !m.fullName.toLowerCase().includes(q) &&
        !m.applicationRef.toLowerCase().includes(q) &&
        !(m.membershipId ?? "").toLowerCase().includes(q) &&
        !m.phone.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, searchQuery, districtFilter, statusFilter, categoryFilter]);

  const filteredPayments = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.toLowerCase();
    return data.payments.filter((p) => {
      if (districtFilter && p.district !== districtFilter) return false;
      if (
        q &&
        !p.memberName.toLowerCase().includes(q) &&
        !(p.upiReferenceUtr ?? "").toLowerCase().includes(q) &&
        !(p.membershipId ?? "").toLowerCase().includes(q) &&
        !p.applicationRef.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, searchQuery, districtFilter]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0F294A] font-semibold">
        Loading Admin Excel Workspace...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="bg-white border border-red-300 p-6 rounded text-red-900 space-y-3">
          <p>{error || "Unable to load admin session."}</p>
          <Link href="/admin/login" className="underline text-[#1D4ED8]">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  const role = data.session.role;
  const exportUrlForSheet = (sheet: string) => {
    const qs = new URLSearchParams({ sheet });
    if (districtFilter) qs.set("district", districtFilter);
    if (statusFilter) qs.set("status", statusFilter);
    if (categoryFilter) qs.set("category", categoryFilter);
    return `/api/admin/export?${qs.toString()}`;
  };

  const navItems: { id: AdminTab; label: string; show: boolean; icon: React.ReactNode }[] = [
    {
      id: "members",
      label: "Members Master Sheet",
      show: hasPermission(role, "VIEW_MEMBERS_GRID"),
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: "payments",
      label: "UPI Verification & Fee Ledger",
      show: hasPermission(role, "VIEW_FINANCE_LEDGER"),
      icon: <IndianRupee className="w-4 h-4" />,
    },
    {
      id: "volunteers",
      label: "Volunteers Sheet",
      show: hasPermission(role, "VIEW_VOLUNTEERS"),
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      id: "events",
      label: "Event Registrations",
      show: hasPermission(role, "MANAGE_EVENTS"),
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: "cases",
      label: "Confidential Help Cases",
      show: hasPermission(role, "VIEW_HELP_CASES"),
      icon: <Lock className="w-4 h-4" />,
    },
    {
      id: "grievances",
      label: "Grievances & Corrections",
      show: hasPermission(role, "MANAGE_GRIEVANCES"),
      icon: <MessageSquareWarning className="w-4 h-4" />,
    },
    {
      id: "content",
      label: "Notices & Content",
      show: hasPermission(role, "MANAGE_CONTENT"),
      icon: <Newspaper className="w-4 h-4" />,
    },
    {
      id: "settings",
      label: "Society Reg. & UPI Settings",
      show:
        hasPermission(role, "MANAGE_SETTINGS") ||
        hasPermission(role, "APPROVE_TRANSPARENCY"),
      icon: <Settings className="w-4 h-4" />,
    },
    {
      id: "audit",
      label: "Audit Trail",
      show: hasPermission(role, "VIEW_AUDIT_LOGS"),
      icon: <ShieldCheck className="w-4 h-4" />,
    },
  ];

  const verifiedTotalInr = data.payments
    .filter((p) => p.verificationStatus === "VERIFIED")
    .reduce((acc, p) => acc + p.amountInr, 0);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] text-[#0F172A]">
      {/* Role-Aware Sidebar */}
      <aside className="w-full lg:w-68 bg-[#0F294A] text-white shrink-0 flex flex-col justify-between border-r border-[#C98A1A]">
        <div className="p-5 space-y-6">
          <div className="flex items-center gap-3">
            <SocietyCrest className="w-10 h-10" />
            <div className="min-w-0">
              <p className="font-serif font-bold text-sm leading-tight truncate">
                BAP Vidarbha Admin
              </p>
              <p className="text-[11px] text-[#FDE68A] truncate">
                Excel & Governance Portal
              </p>
            </div>
          </div>

          <div className="p-3 rounded bg-white/10 border border-white/15 text-xs space-y-1">
            <p className="font-semibold text-white truncate">{data.session.fullName}</p>
            <p className="text-[#FDE68A] font-medium">{getRoleLabel(role)}</p>
          </div>

          <nav className="space-y-1">
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? "bg-white text-[#0F294A] font-semibold"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
          </nav>
        </div>

        <div className="p-4 border-t border-white/15 space-y-2 text-xs">
          <Link
            href="/"
            className="block w-full text-center px-3 py-2 rounded border border-white/25 hover:bg-white/10"
          >
            View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-red-900/50 hover:bg-red-800 text-red-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Spreadsheet Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Action & Excel Toolbar */}
        <div className="bg-white border border-[#CBD5E1] rounded p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F294A]">
              {navItems.find((i) => i.id === activeTab)?.label ?? "Admin Workspace"}
            </h1>
            <p className="text-xs text-[#475569]">
              Spreadsheet-ready views & formatted Excel (`.xlsx`) downloads scoped to{" "}
              <strong>{getRoleLabel(role)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={exportUrlForSheet("all")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#0F766E] hover:bg-[#0F294A] text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Master Excel (.xlsx)</span>
            </a>
          </div>
        </div>

        {actionFeedback && (
          <div className="p-3.5 rounded bg-emerald-50 border border-emerald-300 text-sm text-emerald-950 flex items-center justify-between">
            <span>{actionFeedback}</span>
            <button
              type="button"
              onClick={() => setActionFeedback(null)}
              className="text-xs underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB: MEMBERS MASTER SHEET */}
        {activeTab === "members" && (
          <section className="space-y-4">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Total Records Shown</p>
                <p className="text-xl font-bold text-[#0F294A] tabular-nums">
                  {filteredMembers.length}
                </p>
              </div>
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Pending Eligibility Review</p>
                <p className="text-xl font-bold text-amber-800 tabular-nums">
                  {data.members.filter((m) => m.status === "PENDING_ELIGIBILITY").length}
                </p>
              </div>
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Pending Finance UPI</p>
                <p className="text-xl font-bold text-[#1D4ED8] tabular-nums">
                  {data.members.filter((m) => m.status === "PENDING_FINANCE_REVIEW").length}
                </p>
              </div>
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Active Verified Members</p>
                <p className="text-xl font-bold text-[#0F766E] tabular-nums">
                  {data.members.filter((m) => m.status === "ACTIVE").length}
                </p>
              </div>
            </div>

            {/* Spreadsheet Filter Toolbar */}
            <div className="bg-white border border-[#CBD5E1] rounded p-4 flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Name, Ref, ID, Phone..."
                className="min-h-[38px] px-3 py-1.5 border border-[#CBD5E1] rounded text-sm flex-1 min-w-[200px]"
              />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="min-h-[38px] px-3 py-1.5 border border-[#CBD5E1] rounded text-sm bg-white"
              >
                <option value="">All Districts</option>
                {VIDARBHA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-h-[38px] px-3 py-1.5 border border-[#CBD5E1] rounded text-sm bg-white"
              >
                <option value="">All Categories</option>
                <option value="BUDDHIST">Buddhist</option>
                <option value="MAHAR">Mahar</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[38px] px-3 py-1.5 border border-[#CBD5E1] rounded text-sm bg-white"
              >
                <option value="">All Statuses</option>
                <option value="PENDING_ELIGIBILITY">Pending Eligibility</option>
                <option value="PAYMENT_PENDING">Payment Pending</option>
                <option value="PENDING_FINANCE_REVIEW">Pending Finance Review</option>
                <option value="ACTIVE">Active</option>
                <option value="LAPSED">Lapsed (₹600 Renewal)</option>
                <option value="REJECTED">Rejected</option>
              </select>
              <a
                href={exportUrlForSheet("members")}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#0F766E] text-[#0F766E] hover:bg-teal-50 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Filtered .xlsx</span>
              </a>
            </div>

            {/* Excel-Style Spreadsheet Table */}
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto shadow-2xs">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white sticky top-0">
                  <tr>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      App Ref / Member ID
                    </th>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      Full Name
                    </th>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      Eligibility
                    </th>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      District
                    </th>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      Phone
                    </th>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      Cycle / Next Fee
                    </th>
                    <th className="px-3 py-2.5 border-r border-white/15 font-semibold whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-3 py-2.5 font-semibold whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {filteredMembers.map((m, idx) => (
                    <tr key={m.id} className={idx % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
                      <td className="px-3 py-2.5 border-r border-slate-200 font-mono text-xs whitespace-nowrap">
                        <div className="font-semibold text-[#0F294A]">
                          {m.membershipId || m.applicationRef}
                        </div>
                        {m.membershipId && (
                          <div className="text-[11px] text-[#475569]">{m.applicationRef}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 font-medium">
                        {m.fullName}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 whitespace-nowrap">
                        {m.nationality} • {m.communityCategory}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 whitespace-nowrap">
                        {m.district}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 tabular-nums whitespace-nowrap">
                        {m.phone}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 tabular-nums whitespace-nowrap">
                        {m.currentCycleYear === 0
                          ? "Year 1 (₹1,000)"
                          : `Year ${m.currentCycleYear} → Next ₹600`}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-bold ${getStatusBadgeClass(
                            m.status,
                          )}`}
                        >
                          {m.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {hasPermission(role, "APPROVE_ELIGIBILITY") ? (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewMember(m);
                              setEligibilityRemarks(m.eligibilityRemarks || "");
                            }}
                            className="px-2.5 py-1 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                          >
                            {m.status === "PENDING_ELIGIBILITY"
                              ? "Review Eligibility"
                              : "View Details"}
                          </button>
                        ) : (
                          <span className="text-xs text-[#475569]">View only</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: UPI VERIFICATION & FEE LEDGER */}
        {activeTab === "payments" && (
          <section className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Verified Fee Total</p>
                <p className="text-xl font-bold text-[#0F766E] tabular-nums">
                  ₹{verifiedTotalInr.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Pending UPI Checks</p>
                <p className="text-xl font-bold text-amber-800 tabular-nums">
                  {
                    data.payments.filter(
                      (p) => p.verificationStatus === "PENDING_FINANCE_REVIEW",
                    ).length
                  }
                </p>
              </div>
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Year 1 (₹1,000) Entries</p>
                <p className="text-xl font-bold text-[#0F294A] tabular-nums">
                  {data.payments.filter((p) => p.cycleType === "INITIAL_YEAR_1").length}
                </p>
              </div>
              <div className="bg-white border border-[#CBD5E1] rounded p-3.5">
                <p className="text-xs text-[#475569]">Renewal (₹600) Entries</p>
                <p className="text-xl font-bold text-[#1D4ED8] tabular-nums">
                  {data.payments.filter((p) => p.cycleType === "RENEWAL_YEAR_2_PLUS").length}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#CBD5E1] rounded p-4 flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Member, UTR Reference, Membership ID..."
                className="min-h-[38px] px-3 py-1.5 border border-[#CBD5E1] rounded text-sm flex-1 min-w-[220px]"
              />
              <a
                href={exportUrlForSheet("payments")}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#0F766E] text-[#0F766E] hover:bg-teal-50 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Fee Ledger (.xlsx)</span>
              </a>
            </div>

            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto shadow-2xs">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white">
                  <tr>
                    <th className="px-3 py-2.5 border-r border-white/15">Member</th>
                    <th className="px-3 py-2.5 border-r border-white/15">Cycle</th>
                    <th className="px-3 py-2.5 border-r border-white/15 text-right">Amount</th>
                    <th className="px-3 py-2.5 border-r border-white/15">UPI UTR</th>
                    <th className="px-3 py-2.5 border-r border-white/15">Status</th>
                    <th className="px-3 py-2.5 border-r border-white/15">Receipt / Cert</th>
                    <th className="px-3 py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {filteredPayments.map((p, idx) => (
                    <tr key={p.id} className={idx % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
                      <td className="px-3 py-2.5 border-r border-slate-200">
                        <div className="font-semibold text-[#0F294A]">{p.memberName}</div>
                        <div className="text-[11px] font-mono text-[#475569]">
                          {p.membershipId || p.applicationRef} • {p.district}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 whitespace-nowrap">
                        {p.cycleType === "INITIAL_YEAR_1"
                          ? "Initial (Year 1)"
                          : `Renewal (Year ${p.targetCycleYear})`}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 text-right font-bold tabular-nums whitespace-nowrap">
                        ₹{p.amountInr.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 font-mono text-xs whitespace-nowrap">
                        {p.upiReferenceUtr || "—"}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-bold ${getStatusBadgeClass(
                            p.verificationStatus,
                          )}`}
                        >
                          {p.verificationStatus.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200 font-mono text-[11px] whitespace-nowrap">
                        {p.certificateNumber ? (
                          <div>
                            <div>{p.certificateNumber}</div>
                            <div className="text-[#475569]">{p.receiptNumber}</div>
                          </div>
                        ) : (
                          "Not Issued"
                        )}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {p.verificationStatus === "PENDING_FINANCE_REVIEW" &&
                        hasPermission(role, "VERIFY_UPI_PAYMENT") ? (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewPayment(p);
                              setPaymentRemarks("");
                            }}
                            className="px-2.5 py-1 rounded bg-[#1D4ED8] hover:bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                          >
                            Verify UPI & Issue Cert
                          </button>
                        ) : p.verificationStatus === "VERIFIED" ? (
                          <a
                            href={`/api/membership/certificate?paymentId=${encodeURIComponent(
                              p.id,
                            )}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0F294A]"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Certificate PDF</span>
                          </a>
                        ) : (
                          <span className="text-xs text-[#475569]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: VOLUNTEERS */}
        {activeTab === "volunteers" && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <a
                href={exportUrlForSheet("volunteers")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#0F766E] text-[#0F766E] text-xs font-semibold bg-white"
              >
                <Download className="w-4 h-4" />
                <span>Download Volunteers (.xlsx)</span>
              </a>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white">
                  <tr>
                    <th className="px-3 py-2.5">Ref</th>
                    <th className="px-3 py-2.5">Name</th>
                    <th className="px-3 py-2.5">District</th>
                    <th className="px-3 py-2.5">Skills & Focus</th>
                    <th className="px-3 py-2.5">Availability</th>
                    <th className="px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {data.volunteers.map((v) => (
                    <tr key={v.id}>
                      <td className="px-3 py-2.5 font-mono text-xs">{v.volunteerRef}</td>
                      <td className="px-3 py-2.5 font-medium">
                        {v.fullName}
                        <div className="text-[11px] text-[#475569] tabular-nums">{v.phone}</div>
                      </td>
                      <td className="px-3 py-2.5">{v.district}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium">{v.areasOfInterest}</div>
                        <div className="text-xs text-[#475569]">{v.skills}</div>
                      </td>
                      <td className="px-3 py-2.5 text-xs">{v.availability}</td>
                      <td className="px-3 py-2.5">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-semibold">
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: EVENT REGISTRATIONS */}
        {activeTab === "events" && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <a
                href={exportUrlForSheet("events")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#0F766E] text-[#0F766E] text-xs font-semibold bg-white"
              >
                <Download className="w-4 h-4" />
                <span>Download Event Registrations (.xlsx)</span>
              </a>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white">
                  <tr>
                    <th className="px-3 py-2.5">Reg Ref</th>
                    <th className="px-3 py-2.5">Event</th>
                    <th className="px-3 py-2.5">Participant</th>
                    <th className="px-3 py-2.5">District</th>
                    <th className="px-3 py-2.5">Consents</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {data.eventRegistrations.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2.5 font-mono text-xs">{r.registrationRef}</td>
                      <td className="px-3 py-2.5">{r.eventTitle}</td>
                      <td className="px-3 py-2.5">
                        {r.participantName} ({r.phone})
                      </td>
                      <td className="px-3 py-2.5">{r.district}</td>
                      <td className="px-3 py-2.5 text-xs">
                        Comms: {r.commsConsent ? "Yes" : "No"} | Photo:{" "}
                        {r.photoConsent ? "Yes" : "No"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: CONFIDENTIAL HELP CASES */}
        {activeTab === "cases" && (
          <section className="space-y-4">
            <div className="p-3.5 rounded bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex items-center justify-between gap-3">
              <span>
                <strong>Confidential Case Isolation:</strong> Visible strictly to Welfare
                Caseworkers, Approvers, and Super Admins (blocked from Finance & Content roles).
              </span>
              <a
                href={exportUrlForSheet("cases")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0F766E] text-white text-xs font-semibold shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Cases (.xlsx)</span>
              </a>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white">
                  <tr>
                    <th className="px-3 py-2.5">Case Ref</th>
                    <th className="px-3 py-2.5">Applicant</th>
                    <th className="px-3 py-2.5">District & Category</th>
                    <th className="px-3 py-2.5">Essential Summary</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Quick Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {data.helpCases.map((c) => (
                    <tr key={c.id}>
                      <td className="px-3 py-2.5 font-mono text-xs">{c.caseRef}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium">{c.applicantName}</div>
                        <div className="text-xs text-[#475569] tabular-nums">{c.phone}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div>{c.district}</div>
                        <div className="text-xs text-[#475569]">{c.supportCategory}</div>
                      </td>
                      <td className="px-3 py-2.5 max-w-xs text-xs">{c.essentialSummary}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${getStatusBadgeClass(
                            c.status,
                          )}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={c.status}
                          onChange={async (e) => {
                            await fetch(`/api/admin/cases/${c.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadDashboard();
                          }}
                          className="px-2 py-1 border border-[#CBD5E1] rounded text-xs bg-white"
                        >
                          <option value="RECEIVED">RECEIVED</option>
                          <option value="IN_ASSESSMENT">IN_ASSESSMENT</option>
                          <option value="REFERRED">REFERRED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: GRIEVANCES */}
        {activeTab === "grievances" && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <a
                href={exportUrlForSheet("grievances")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#0F766E] text-[#0F766E] text-xs font-semibold bg-white"
              >
                <Download className="w-4 h-4" />
                <span>Download Grievances (.xlsx)</span>
              </a>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#0F294A] text-white">
                  <tr>
                    <th className="px-3 py-2.5">Ticket</th>
                    <th className="px-3 py-2.5">Sender</th>
                    <th className="px-3 py-2.5">Subject & Message</th>
                    <th className="px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {data.grievances.map((g) => (
                    <tr key={g.id}>
                      <td className="px-3 py-2.5 font-mono text-xs">
                        <div>{g.ticketRef}</div>
                        <div className="text-[#475569]">{g.ticketType}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium">{g.senderName}</div>
                        <div className="text-xs text-[#475569]">{g.phone}</div>
                      </td>
                      <td className="px-3 py-2.5 max-w-md">
                        <div className="font-semibold text-[#0F294A]">{g.subject}</div>
                        <div className="text-xs text-[#475569]">{g.message}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={g.status}
                          onChange={async (e) => {
                            await fetch(`/api/admin/grievances/${g.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadDashboard();
                          }}
                          className="px-2 py-1 border border-[#CBD5E1] rounded text-xs bg-white"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                          <option value="ESCALATED">ESCALATED</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: CONTENT & NOTICES */}
        {activeTab === "content" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handlePublishNotice}
              className="bg-white border border-[#CBD5E1] rounded p-5 space-y-3"
            >
              <h2 className="font-serif text-lg font-bold text-[#0F294A]">
                Publish Bilingual Announcement
              </h2>
              <input
                type="text"
                required
                placeholder="English Title"
                value={noticeForm.titleEn}
                onChange={(e) => setNoticeForm({ ...noticeForm, titleEn: e.target.value })}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
              <input
                type="text"
                required
                placeholder="Marathi Title (मराठी शीर्षक)"
                value={noticeForm.titleMr}
                onChange={(e) => setNoticeForm({ ...noticeForm, titleMr: e.target.value })}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="English Summary"
                value={noticeForm.summaryEn}
                onChange={(e) => setNoticeForm({ ...noticeForm, summaryEn: e.target.value })}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Marathi Summary (मराठी सारांश)"
                value={noticeForm.summaryMr}
                onChange={(e) => setNoticeForm({ ...noticeForm, summaryMr: e.target.value })}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={noticeForm.isUrgent}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, isUrgent: e.target.checked })
                    }
                  />
                  <span>Mark Urgent Notice</span>
                </label>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="px-4 py-2 rounded bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                >
                  Publish Notice
                </button>
              </div>
            </form>

            <div className="bg-white border border-[#CBD5E1] rounded p-5 space-y-3">
              <h2 className="font-serif text-lg font-bold text-[#0F294A]">
                Published & Archived Notices
              </h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {data.announcements.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 border border-[#CBD5E1] rounded flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0F294A]">{a.titleEn}</p>
                      <p className="text-[#475569]">{a.titleMr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/content", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            kind: "ARCHIVE_ANNOUNCEMENT",
                            id: a.id,
                            isArchived: !a.isArchived,
                          }),
                        });
                        await loadDashboard();
                      }}
                      className="px-2.5 py-1 rounded border border-[#CBD5E1] hover:bg-slate-50 cursor-pointer shrink-0"
                    >
                      {a.isArchived ? "Restore" : "Archive"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB: SOCIETY REGISTRATION & UPI SETTINGS */}
        {activeTab === "settings" && settingsForm && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-[#CBD5E1] rounded p-6 space-y-4 max-w-4xl"
          >
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">
              Society Registration, Address & UPI Configuration
            </h2>
            <p className="text-xs text-[#475569]">
              Update official Society registration numbers, Charity Commissioner ID, and UPI ID
              once original documents are finalized. Changes reflect immediately on About Us,
              Transparency, Footer, and PDF Certificates.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Society Registration Number
                </label>
                <input
                  type="text"
                  value={settingsForm.registrationNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, registrationNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Charity Commissioner / Public Trust ID
                </label>
                <input
                  type="text"
                  value={settingsForm.charityTrustNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, charityTrustNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Society Official UPI ID (for ₹1,000 / ₹600)
                </label>
                <input
                  type="text"
                  value={settingsForm.societyUpiId}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, societyUpiId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  UPI Payee Name
                </label>
                <input
                  type="text"
                  value={settingsForm.societyUpiName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, societyUpiName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  value={settingsForm.officialEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, officialEmail: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Official Helpline Phone
                </label>
                <input
                  type="text"
                  value={settingsForm.officialPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, officialPhone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                Registered Address (English)
              </label>
              <input
                type="text"
                value={settingsForm.registeredAddressEn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, registeredAddressEn: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                Donations / 80G Notice
              </label>
              <input
                type="text"
                value={settingsForm.tax80gNotice}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, tax80gNotice: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={actionBusy}
              className="px-5 py-2.5 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
            >
              Save Society Configuration
            </button>
          </form>
        )}

        {/* TAB: AUDIT TRAIL */}
        {activeTab === "audit" && (
          <section className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#0F294A] text-white">
                <tr>
                  <th className="px-3 py-2.5">Timestamp</th>
                  <th className="px-3 py-2.5">Actor</th>
                  <th className="px-3 py-2.5">Action</th>
                  <th className="px-3 py-2.5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBD5E1]">
                {data.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2 tabular-nums whitespace-nowrap">
                      {log.createdAt.slice(0, 19).replace("T", " ")}
                    </td>
                    <td className="px-3 py-2">
                      {log.actor?.fullName || "System"} ({log.actorRole})
                    </td>
                    <td className="px-3 py-2 font-mono">{log.action}</td>
                    <td className="px-3 py-2">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>

      {/* ELIGIBILITY REVIEW DRAWER / MODAL (APPROVER ONLY) */}
      {reviewMember && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#CBD5E1] rounded max-w-xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-mono text-[#475569]">
                  {reviewMember.applicationRef}
                </p>
                <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                  Eligibility & Caste Certificate Review
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewMember(null)}
                className="text-sm text-[#475569] hover:text-black cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#CBD5E1] rounded p-3">
              <p>
                <strong>Name:</strong> {reviewMember.fullName}
              </p>
              <p>
                <strong>Category:</strong> {reviewMember.nationality} •{" "}
                {reviewMember.communityCategory}
              </p>
              <p>
                <strong>District:</strong> {reviewMember.district}
              </p>
              <p>
                <strong>Phone:</strong> {reviewMember.phone}
              </p>
              <p className="col-span-2">
                <strong>Address:</strong> {reviewMember.address}
              </p>
            </div>

            {hasPermission(role, "VIEW_CASTE_CERTIFICATE") && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded flex items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-[#0F294A]">Private Caste Certificate</p>
                  <p className="text-[#475569]">{reviewMember.casteCertOriginalName}</p>
                </div>
                <a
                  href={`/api/admin/members/${reviewMember.id}/certificate-doc`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D4ED8] text-white text-xs font-semibold"
                >
                  <span>Inspect Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                Review Remarks
              </label>
              <textarea
                rows={2}
                value={eligibilityRemarks}
                onChange={(e) => setEligibilityRemarks(e.target.value)}
                placeholder="Notes on Caste Certificate verification or rejection reason..."
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
            </div>

            {reviewMember.status === "PENDING_ELIGIBILITY" && (
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => submitEligibilityDecision("APPROVE")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-[#0F766E] hover:bg-[#0F294A] text-white text-sm font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve Eligibility (Unlock ₹1,000 UPI)</span>
                </button>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => submitEligibilityDecision("REJECT")}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-red-700 hover:bg-red-800 text-white text-sm font-semibold cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* UPI VERIFICATION & CERTIFICATE DRAWER (FINANCE REVIEWER ONLY) */}
      {reviewPayment && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#CBD5E1] rounded max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-mono text-[#475569]">
                  {reviewPayment.membershipId || reviewPayment.applicationRef}
                </p>
                <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                  Verify UPI Reference & Send Certificate
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewPayment(null)}
                className="text-sm text-[#475569] hover:text-black cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="bg-[#FAF9F6] border border-[#CBD5E1] rounded p-4 space-y-2 text-sm">
              <p>
                <strong>Member:</strong> {reviewPayment.memberName} ({reviewPayment.district})
              </p>
              <p>
                <strong>Expected Subscription:</strong>{" "}
                <span className="font-bold text-[#0F294A]">
                  ₹{reviewPayment.amountInr.toLocaleString("en-IN")}
                </span>{" "}
                ({reviewPayment.cycleType === "INITIAL_YEAR_1" ? "Year 1 Initial" : `Year ${reviewPayment.targetCycleYear} Renewal`})
              </p>
              <p>
                <strong>Submitted UPI UTR:</strong>{" "}
                <span className="font-mono font-bold text-[#1D4ED8] bg-white px-2 py-0.5 rounded border border-blue-200">
                  {reviewPayment.upiReferenceUtr}
                </span>
              </p>
              {reviewPayment.payerUpiApp && (
                <p className="text-xs text-[#475569]">
                  App: {reviewPayment.payerUpiApp}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                Finance Reconciliation Remarks
              </label>
              <input
                type="text"
                value={paymentRemarks}
                onChange={(e) => setPaymentRemarks(e.target.value)}
                placeholder="Matched with bank/UPI statement..."
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => submitUpiVerification("VERIFY")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-[#0F766E] hover:bg-[#0F294A] text-white text-sm font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm UPI & Issue Membership Certificate</span>
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => submitUpiVerification("REJECT")}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-red-700 hover:bg-red-800 text-white text-sm font-semibold cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Mismatch</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
