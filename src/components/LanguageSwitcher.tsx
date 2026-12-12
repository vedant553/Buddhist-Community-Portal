"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function LanguageSwitcher({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function switchLanguage(next: Locale) {
    document.cookie = `bapv_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.set("lang", next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    router.refresh();
  }

  const nextLocale: Locale = locale === "en" ? "mr" : "en";

  return (
    <div
      className="inline-flex items-center rounded border border-white/25 bg-white/10 p-0.5 text-xs font-medium"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => switchLanguage("en")}
        className={`px-2 py-1 rounded-xs transition-colors cursor-pointer ${
          locale === "en"
            ? "bg-white text-[#0F294A] font-semibold"
            : "text-white/90 hover:text-white"
        }`}
        aria-pressed={locale === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLanguage("mr")}
        className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
          locale === "mr"
            ? "bg-white text-[#0F294A] font-semibold"
            : "text-white/90 hover:text-white"
        }`}
        aria-pressed={locale === "mr"}
      >
        मराठी
      </button>
      {!compact && (
        <button
          type="button"
          onClick={() => switchLanguage(nextLocale)}
          className="sr-only"
        >
          <Languages className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
