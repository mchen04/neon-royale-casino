"use client";

import React from "react";

export const CHIP_COLORS: { max: number; ring: string; body: string; text: string }[] = [
  { max: 5, ring: "#f5f5f5", body: "#d9534f", text: "#fff" },
  { max: 25, ring: "#1b8a5a", body: "#147a4d", text: "#eafff3" },
  { max: 100, ring: "#222", body: "#111", text: "#fff" },
  { max: 500, ring: "#7c3aed", body: "#5b21b6", text: "#fff" },
  { max: 1000, ring: "#f5d060", body: "#caa022", text: "#1a1300" },
  { max: Infinity, ring: "#22e1ff", body: "#0e7490", text: "#eafdff" },
];

function schemeFor(value: number) {
  return CHIP_COLORS.find((c) => value <= c.max) ?? CHIP_COLORS[CHIP_COLORS.length - 1];
}

interface ChipProps {
  value: number;
  size?: number;
  showValue?: boolean;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

export const Chip = React.memo(function Chip({
  value,
  size = 56,
  showValue = true,
  selected = false,
  onClick,
  className = "",
}: ChipProps) {
  const s = schemeFor(value);
  const label = value >= 1000 ? `${value / 1000}K` : String(value);
  const content = (
    <>
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${s.body} 0%, ${s.body} 55%, rgba(0,0,0,0.35) 100%)`,
          boxShadow: selected
            ? `0 0 0 3px ${s.ring}, 0 0 18px ${s.ring}, 0 6px 14px rgba(0,0,0,0.5)`
            : "0 6px 14px rgba(0,0,0,0.5)",
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          inset: size * 0.1,
          border: `${Math.max(2, size * 0.05)}px dashed ${s.ring}`,
          opacity: 0.85,
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          inset: size * 0.2,
          border: "1px solid rgba(255,255,255,0.25)",
        }}
      />
      {showValue && (
        <span
          className="relative font-bold"
          style={{ color: s.text, fontSize: size * 0.26, lineHeight: 1 }}
        >
          {label}
        </span>
      )}
    </>
  );

  const chipStyle = { width: size, height: size };

  if (!onClick) {
    return (
      <div
        className={`relative grid cursor-default place-items-center rounded-full ${className}`}
        style={chipStyle}
      >
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative grid cursor-pointer place-items-center rounded-full transition-transform duration-150 hover:-translate-y-1 hover:scale-105 active:scale-90 ${className}`}
      style={chipStyle}
      aria-label={`${value} chip`}
    >
      {content}
    </button>
  );
});
