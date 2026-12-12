import React from "react";

export function PageShellFallback() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <div className="h-[3px] bg-[#0F294A]" />
      <div className="h-10 bg-[#0B1F3A]" />
      <div className="h-18 bg-white border-b border-slate-200" />
      <div className="max-w-7xl mx-auto w-full px-4 py-12 space-y-6 animate-pulse">
        <div className="h-56 w-full bg-slate-200/70 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-36 bg-white rounded-xl border border-slate-200" />
          <div className="h-36 bg-white rounded-xl border border-slate-200" />
          <div className="h-36 bg-white rounded-xl border border-slate-200" />
        </div>
      </div>
    </div>
  );
}
