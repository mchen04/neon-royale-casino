"use client";

import React, { useEffect, useMemo, useState } from "react";
import { randFloat, randInt, pick } from "@/lib/rng";

type Tier = "win" | "big" | "jackpot";

interface CelebrationProps {
  show: boolean;
  seed?: number | string;
  tier?: Tier;
  colors?: string[];
}

const DEFAULT_COLORS = ["#f5d060", "#ffd24a", "#22e1ff", "#ff2bd1", "#8aff80", "#ffffff"];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function Celebration({
  show,
  seed = 0,
  tier = "win",
  colors = DEFAULT_COLORS,
}: CelebrationProps) {
  const reduced = usePrefersReducedMotion();
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (show) setBurstKey((k) => k + 1);
  }, [show, seed]);

  const counts = {
    win: { confetti: 24, coins: 8 },
    big: { confetti: 42, coins: 14 },
    jackpot: { confetti: 64, coins: 22 },
  }[tier];

  const confetti = useMemo(
    () =>
      Array.from({ length: counts.confetti }, (_, i) => ({
        id: i,
        x: randFloat(0, 100),
        delay: randFloat(0, tier === "jackpot" ? 0.5 : 0.3),
        dur: randFloat(1.1, 2.1),
        rot: randInt(180, 720),
        drift: randFloat(-60, 60),
        w: randInt(5, 9),
        h: randInt(9, 16),
        color: pick(colors),
        round: Math.random() > 0.6,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burstKey],
  );

  const coins = useMemo(
    () =>
      Array.from({ length: counts.coins }, (_, i) => ({
        id: i,
        x: randFloat(15, 85),
        dx: randFloat(-90, 90),
        rise: randFloat(120, 320),
        delay: randFloat(0, 0.25),
        dur: randFloat(0.9, 1.5),
        rot: randInt(-360, 360),
        size: randInt(16, 26),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burstKey],
  );

  if (reduced || !show) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden>
      <div key={burstKey} className="absolute inset-0">
        {confetti.map((c) => (
          <span
            key={`c${c.id}`}
            className="absolute top-0"
            style={
              {
                left: `${c.x}%`,
                width: c.w,
                height: c.h,
                background: c.color,
                borderRadius: c.round ? "50%" : 2,
                boxShadow: `0 0 6px ${c.color}aa`,
                "--drift": `${c.drift}px`,
                "--rot": `${c.rot}deg`,
                animation: `confettiFall ${c.dur}s ease-in ${c.delay}s forwards`,
                opacity: 0,
              } as React.CSSProperties
            }
          />
        ))}
        {coins.map((c) => (
          <span
            key={`coin${c.id}`}
            className="absolute"
            style={
              {
                left: `${c.x}%`,
                bottom: "6%",
                fontSize: c.size,
                "--dx": `${c.dx}px`,
                "--rise": `${-c.rise}px`,
                "--rot": `${c.rot}deg`,
                animation: `coinBurst ${c.dur}s ease-out ${c.delay}s forwards`,
                opacity: 0,
              } as React.CSSProperties
            }
          >
            {"\u{1FA99}"}
          </span>
        ))}
      </div>
    </div>
  );
}
