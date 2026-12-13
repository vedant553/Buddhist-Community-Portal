import { prisma } from "./prisma";
import type { FooterSettingsInfo } from "@/components/SiteFooter";

export interface PublicSiteSettings extends FooterSettingsInfo {
  shortName: string;
  registrationDatePlace: string;
  societyUpiId: string;
  societyUpiName: string;
  donationsEnabled: boolean;
  tax80gNotice: string;
}

const FALLBACK_SETTINGS: PublicSiteSettings = {
  societyLegalNameEn:
    "Buddhist Ambedkarait People's Vidarbha Help Association Society",
  societyLegalNameMr:
    "बौद्ध आंबेडकरवादी पीपल्स विदर्भ हेल्प असोसिएशन सोसायटी",
  shortName: "BAP Vidarbha Help Association Society",
  registrationNumber: "[Pending Official Verification — Update in Admin Settings]",
  registrationDatePlace: "Vidarbha Region, Maharashtra",
  charityTrustNumber: "[Update Maharashtra Public Trust / Charity Commissioner Reg. No.]",
  registeredAddressEn: "Nagpur, Vidarbha, Maharashtra",
  registeredAddressMr: "नागपूर, विदर्भ, महाराष्ट्र",
  officialEmail: "contact@bapvidarbha.org",
  officialPhone: "+91-712-000-0000",
  grievanceEmail: "grievance@bapvidarbha.org",
  societyUpiId: process.env.DEFAULT_SOCIETY_UPI_ID || "bapvidarbha@upi",
  societyUpiName:
    process.env.DEFAULT_SOCIETY_UPI_NAME ||
    "BAP Vidarbha Help Association Society",
  donationsEnabled: false,
  tax80gNotice:
    "Online public donations are deferred pending confirmation of Society bank and 12AB/80G registrations.",
  lastUpdatedAt: new Date("2026-12-13T00:00:00Z"),
};

export async function safeQuery<T>(
  queryFn: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await queryFn();
  } catch (err) {
    console.error("Database query fallback triggered:", err);
    return fallback;
  }
}

export async function getSiteSettings(): Promise<PublicSiteSettings> {
  try {
    const row = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });
    if (!row) return FALLBACK_SETTINGS;
    return row;
  } catch {
    return FALLBACK_SETTINGS;
  }
}
