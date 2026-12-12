import React from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { getSiteSettings } from "@/lib/site-data";
import type { Locale } from "@/lib/i18n";

export async function PublicShell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const displayName =
    locale === "mr"
      ? settings.societyLegalNameMr
      : settings.societyLegalNameEn;

  return (
    <div lang={locale} className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <SiteHeader
        locale={locale}
        societyName={displayName}
        officialPhone={settings.officialPhone}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter locale={locale} settings={settings} />
    </div>
  );
}
