"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "@/lib/wallet";
import { formatChips } from "@/lib/format";
import { isMuted, toggleMuted, sfx } from "@/lib/sound";
import { FitToViewport } from "@/components/FitToViewport";

interface GameShellProps {
  title: string;
  subtitle?: string;
  accent?: string;
  houseEdge?: number;
  edgeNote?: string;
  children: React.ReactNode;
}

export function GameShell({
  title,
  subtitle,
  accent = "#d4af37",
  houseEdge,
  edgeNote,
  children,
}: GameShellProps) {
  const wallet = useWallet();
  const [muted, setMuted] = useState(false);

  React.useEffect(() => setMuted(isMuted()), []);

  return (
    <div className="min-h-screen w-full">
      <header
        className="sticky top-0 z-30 border-b border-white/10 bg-ink/80 backdrop-blur-xl"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5 [@media(max-height:600px)]:py-1.5">
          <Link
            href="/"
            aria-label="Back to lobby"
            className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg px-2 py-1 text-sm text-white/70 transition hover:text-gold sm:justify-start"
          >
            <span className="text-lg transition group-hover:-translate-x-0.5">←</span>
            <span className="hidden sm:inline">Lobby</span>
          </Link>

          <div className="min-w-0 text-center">
            <h1
              className="truncate font-display text-base font-bold sm:text-xl"
              style={{ color: accent, textShadow: `0 0 18px ${accent}55` }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="hidden truncate text-[11px] text-white/45 sm:block">{subtitle}</p>
            )}
            {houseEdge !== undefined && (
              <p className="truncate text-[10px] text-white/40">
                <span className="text-white/55">
                  House edge {houseEdge === 0 ? "0%" : `${houseEdge.toFixed(2)}%`}
                </span>
                {edgeNote ? ` · ${edgeNote}` : ""}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMuted(toggleMuted());
                sfx.click();
              }}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-base transition hover:bg-white/10"
              aria-label={muted ? "Unmute" : "Mute"}
              title={muted ? "Unmute" : "Mute"}
            >
              {muted ? "🔇" : "🔊"}
            </button>

            <div className="rounded-xl border border-gold/30 bg-black/40 px-3 py-1.5 text-right">
              <div className="text-[9px] uppercase tracking-widest text-white/40">
                Balance
              </div>
              <div
                key={wallet.balance}
                className="gold-text text-sm font-bold tabular-nums"
              >
                {formatChips(wallet.balance)}
              </div>
            </div>

            {wallet.ready && wallet.balance < 100 && !wallet.betting && (
              <button
                onClick={() => {
                  void wallet.rescue();
                  sfx.chip();
                }}
                className="min-h-[44px] rounded-lg bg-gradient-to-b from-gold-light to-gold-dark px-3 py-1.5 text-xs font-bold text-ink shadow-gold"
              >
                +5,000
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        className="mx-auto max-w-7xl px-3 py-3 sm:px-5 sm:py-4 [@media(max-height:600px)]:py-1.5"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <FitToViewport>{children}</FitToViewport>
      </main>
    </div>
  );
}
