"use client";

import React, { useEffect, useState } from "react";

const HERO_BACKGROUND_IMAGES = [
  "/images/hero-slide-1.jpg",
  "/images/hero-slide-2.jpg",
  "/images/hero-slide-3.jpg",
  "/images/hero-slide-4.jpg",
  "/images/hero-slide-5.jpg",
];

const SLIDE_INTERVAL_MS = 3000;

export function HeroBackgroundSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((idx) => (idx + 1) % HERO_BACKGROUND_IMAGES.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      {HERO_BACKGROUND_IMAGES.map((src, idx) => (
        <div
          key={src}
          className={`absolute inset-0 w-full h-full bg-cover bg-center ${
            idx === activeIndex ? "opacity-100" : "opacity-0"
          } transition-opacity duration-1500 ease-in-out`}
          style={{ backgroundImage: `url(${src})` }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[#091B33]/40" />
        </div>
      ))}
    </div>
  );
}
