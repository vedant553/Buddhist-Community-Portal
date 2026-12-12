"use client";

import type React from "react";
import type { Locale } from "@/lib/i18n";

type HeroVariant = "copy-left" | "image-left";

export function PageHeroBanner(_props: {
  locale: Locale;
  eyebrow: string;
  title: string;
  subtitle?: string;
  currentLabel: string;
  imageSrc?: string;
  imageAlt?: string;
  children?: React.ReactNode;
  variant?: HeroVariant;
}) {
  void _props;
  return null;
}
