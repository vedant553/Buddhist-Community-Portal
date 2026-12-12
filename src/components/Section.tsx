import React from "react";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  reveal?: boolean;
  revealDelay?: number;
  className?: string;
  id?: string;
}

const padBySize: Record<string, string> = {
  sm: "py-8 sm:py-10",
  md: "py-10 sm:py-14",
  lg: "py-14 sm:py-18",
};

export function Section({
  children,
  size = "md",
  reveal = false,
  revealDelay = 0,
  className = "",
  id,
  ...props
}: SectionProps) {
  const delayStyle =
    revealDelay > 0 ? { animationDelay: `${revealDelay}s` } : undefined;

  return (
    <section
      id={id}
      className={`relative ${padBySize[size]} ${reveal ? "reveal" : ""} ${className}`}
      style={delayStyle}
      {...props}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}
