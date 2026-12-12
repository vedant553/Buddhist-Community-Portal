"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { PanchsheelRibbon, SocietyCrest } from "@/components/BrandEmblems";

const DEMO_ROLE_ACCOUNTS = [
  { role: "Approver / Office-Bearer", email: "approver@bapvidarbha.org" },
  { role: "Finance Reviewer (UPI & Certificates)", email: "finance@bapvidarbha.org" },
  { role: "Super Administrator", email: "superadmin@bapvidarbha.org" },
  { role: "Website Coordinator", email: "coordinator@bapvidarbha.org" },
  { role: "Welfare Caseworker (Cases Only)", email: "caseworker@bapvidarbha.org" },
  { role: "Programme Coordinator", email: "programme@bapvidarbha.org" },
  { role: "Content Editor", email: "editor@bapvidarbha.org" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("approver@bapvidarbha.org");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <PanchsheelRibbon />
      <div className="bg-[#0F294A] text-white px-4 py-3 border-b border-[#C98A1A]">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs sm:text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Public Website</span>
          </Link>
          <span className="text-[#FDE68A] font-semibold">
            Restricted Governance & Excel Portal
          </span>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Login Card */}
          <div className="md:col-span-3 bg-white border border-[#CBD5E1] rounded p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <SocietyCrest className="w-11 h-11" />
              <div>
                <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0F294A]">
                  Admin Portal Sign In
                </h1>
                <p className="text-xs text-[#475569]">
                  BAP Vidarbha Help Association Society
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded bg-red-50 border border-red-300 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0F294A] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full min-h-[44px] px-3 py-2 border border-[#CBD5E1] rounded text-base"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] px-4 py-2.5 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                <span>{loading ? "Authenticating..." : "Sign In to Admin Portal"}</span>
              </button>
            </form>

            <p className="text-xs text-[#475569] border-t border-slate-200 pt-3">
              All admin actions—including Caste Certificate previews, UPI payment verification,
              and Excel exports—are logged in the Society Audit Trail.
            </p>
          </div>

          {/* Seeded Role Switcher Helper for Evaluation */}
          <aside className="md:col-span-2 bg-[#0F294A] text-white rounded p-6 space-y-4 border border-[#C98A1A]">
            <div className="flex items-center gap-2 text-[#FDE68A] text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>7-Role RBAC Accounts (Seed)</span>
            </div>
            <p className="text-xs text-slate-300">
              Select a role below to pre-fill its official email (seeded dev password:{" "}
              <code className="bg-white/15 px-1.5 py-0.5 rounded text-white">
                BapAdmin@2026!
              </code>
              ). Change passwords & enable MFA before live launch.
            </p>
            <div className="space-y-1.5">
              {DEMO_ROLE_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  onClick={() => {
                    setEmail(acct.email);
                    setPassword("BapAdmin@2026!");
                  }}
                  className={`w-full text-left px-3 py-2 rounded text-xs transition-colors cursor-pointer border ${
                    email === acct.email
                      ? "bg-white text-[#0F294A] border-[#C98A1A] font-semibold"
                      : "bg-white/10 text-slate-200 border-white/10 hover:bg-white/20"
                  }`}
                >
                  <div>{acct.role}</div>
                  <div className="font-mono text-[11px] opacity-80">{acct.email}</div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
