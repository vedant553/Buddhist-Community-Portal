import type { Metadata } from "next";
import {
  Inter,
  Noto_Sans_Devanagari,
  Noto_Serif,
  Noto_Serif_Devanagari,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const serifDisplay = Noto_Serif({
  variable: "--font-serif-display",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const serifDevanagari = Noto_Serif_Devanagari({
  variable: "--font-serif-devanagari",
  subsets: ["devanagari"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  icons: {
    icon: "/images/bap-vha-logo.jpg",
  },
  title: {
    default:
      "Buddhist Ambedkarait People's Vidarbha Help Association Society",
    template: "%s | BAP Vidarbha Help Association Society",
  },
  description:
    "Official community portal for education, scholarships, employment awareness, welfare referrals, membership, and transparent governance across Vidarbha.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${devanagari.variable} ${serifDisplay.variable} ${serifDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
