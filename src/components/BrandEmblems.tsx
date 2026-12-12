import React from "react";
import Image from "next/image";

/**
 * 24-Spoked Ashoka Dharmachakra vector (representing Buddhist Dhamma & Indian Constitutional values).
 */
export function DharmachakraSvg({
  className = "w-10 h-10",
  strokeColor = "currentColor",
}: {
  className?: string;
  strokeColor?: string;
}) {
  const spokes = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / 24;
    const x1 = 60 + 12 * Math.cos(angle);
    const y1 = 60 + 12 * Math.sin(angle);
    const x2 = 60 + 48 * Math.cos(angle);
    const y2 = 60 + 48 * Math.sin(angle);
    return {
      idx,
      x1: x1.toFixed(2),
      y1: y1.toFixed(2),
      x2: x2.toFixed(2),
      y2: y2.toFixed(2),
    };
  });

  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <circle cx="60" cy="60" r="54" stroke={strokeColor} strokeWidth="4" />
      <circle cx="60" cy="60" r="48" stroke={strokeColor} strokeWidth="1.5" />
      <circle cx="60" cy="60" r="12" stroke={strokeColor} strokeWidth="3" />
      <circle cx="60" cy="60" r="4.5" fill={strokeColor} />
      {spokes.map((s) => (
        <line
          key={s.idx}
          x1={s.x1}
          y1={s.y1}
          x2={s.x2}
          y2={s.y2}
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/**
 * Traditional 8-Spoked Dharma Wheel (Dhammachakra) symbolizing the Noble Eightfold Path.
 */
export function DharmaWheelSvg({
  className = "w-12 h-12",
  strokeColor = "#C98A1A",
}: {
  className?: string;
  strokeColor?: string;
}) {
  const spokes = Array.from({ length: 8 }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / 8;
    const x1 = 60 + 14 * Math.cos(angle);
    const y1 = 60 + 14 * Math.sin(angle);
    const x2 = 60 + 44 * Math.cos(angle);
    const y2 = 60 + 44 * Math.sin(angle);
    const tipX = 60 + 54 * Math.cos(angle);
    const tipY = 60 + 54 * Math.sin(angle);
    return {
      idx,
      x1: x1.toFixed(2),
      y1: y1.toFixed(2),
      x2: x2.toFixed(2),
      y2: y2.toFixed(2),
      tipX: tipX.toFixed(2),
      tipY: tipY.toFixed(2),
    };
  });

  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <circle cx="60" cy="60" r="44" stroke={strokeColor} strokeWidth="4" />
      <circle cx="60" cy="60" r="38" stroke={strokeColor} strokeWidth="1.4" />
      <circle cx="60" cy="60" r="14" stroke={strokeColor} strokeWidth="3" />
      <circle cx="60" cy="60" r="5" fill={strokeColor} />
      {spokes.map((s) => (
        <g key={s.idx}>
          <line
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke={strokeColor}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx={s.tipX} cy={s.tipY} r="3.4" fill={strokeColor} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Sacred Bodhi Leaf (Pipal / Ficus religiosa) vector motif.
 */
export function BodhiLeafSvg({
  className = "w-8 h-8",
  color = "#C98A1A",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <path
        d="M32 6C34.5 14 48 20 50 33C51.5 42.5 43.5 50 32 50C20.5 50 12.5 42.5 14 33C16 20 29.5 14 32 6Z"
        stroke={color}
        strokeWidth="2.4"
        fill="none"
      />
      <path
        d="M32 10V58"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M32 26L42 21M32 33L44 29M32 40L42 37M32 26L22 21M32 33L20 29M32 40L22 37"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Ceremonial Buddhist Heritage Section Divider combining Lotus petals, Bodhi leaves, and Dharma Wheel.
 */
export function BuddhistHeritageDivider({ label }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-4 py-2 text-[#C98A1A]"
      aria-hidden="true"
    >
      <div className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent via-[#C98A1A]/60 to-[#C98A1A]" />
      <BodhiLeafSvg className="w-5 h-5" color="#0F766E" />
      <DharmaWheelSvg className="w-7 h-7" strokeColor="#C98A1A" />
      <BodhiLeafSvg className="w-5 h-5" color="#0F766E" />
      <div className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent via-[#C98A1A]/60 to-[#C98A1A]" />
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}

/**
 * Official BAP-VHA Society logo crest.
 */
export function SocietyCrest({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full bg-white border-2 border-[#C98A1A] overflow-hidden shadow-xs shrink-0 ${className}`}
    >
      <Image
        src="/images/bap-vha-logo.jpg"
        alt="Buddhist Ambedkarait People's Vidarbha Help Association (BAP-VHA) Logo"
        fill
        sizes="64px"
        className="object-contain p-0.5"
      />
    </div>
  );
}

/**
 * Ultra-thin 3px Panchsheel Buddhist ribbon honoring Dhamma heritage subtly.
 */
export function PanchsheelRibbon() {
  return (
    <div className="grid grid-cols-5 h-[3px] w-full" aria-hidden="true">
      <div className="bg-[#1D4ED8]" />
      <div className="bg-[#EAB308]" />
      <div className="bg-[#DC2626]" />
      <div className="bg-[#FFFFFF]" />
      <div className="bg-[#EA580C]" />
    </div>
  );
}
