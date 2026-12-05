"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GAMES,
  CATEGORY_ORDER,
  houseEdge,
  formatHouseEdge,
  type GameCategory,
  type GameMeta,
} from "@/lib/games";
import { useWallet } from "@/lib/wallet";
import { formatChips } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ClaimBonus } from "@/components/ClaimBonus";
import { sfx } from "@/lib/sound";
import { apiLeaderboard } from "@/lib/auth-client";
import type { LeaderboardEntry } from "@/lib/kv";

const CATEGORY_LABEL: Record<GameCategory, string> = {
  Cards: "Cards",
  Table: "Table",
  Slots: "Slots",
  Wheel: "Wheels",
  Dice: "Dice",
  Modern: "Modern",
  Lottery: "Lottery",
};

function edgeColor(edge: number): string {
  if (edge <= 1.5) return "#34d399";
  if (edge <= 3.5) return "#f5d060";
  if (edge <= 6) return "#f59e0b";
  return "#f87171";
}

const GameCard = React.memo(function GameCard({ game }: { game: GameMeta }) {
  const edge = houseEdge(game.slug);
  return (
    <Link
      href={`/games/${game.slug}`}
      onClick={() => sfx.chip()}
      className="group relative block h-full overflow-hidden rounded-2xl border border-white/10 bg-ink-panel/80 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-white/25 active:scale-[0.99]"
      style={{ boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}
    >
      <span
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-70"
        style={{ background: game.accent }}
      />
      <span
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
        style={{ background: `linear-gradient(90deg, transparent, ${game.accent}, transparent)` }}
      />

      <div className="relative flex items-start justify-between">
        <span
          className="grid h-12 w-12 place-items-center rounded-xl text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
          style={{ background: `${game.accent}22`, border: `1px solid ${game.accent}55` }}
        >
          {game.emoji}
        </span>
        {game.players === "multi" && (
          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/60">
            vs bots
          </span>
        )}
      </div>

      <h3
        className="mt-4 font-display text-lg font-bold text-white transition-colors"
        style={{ textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}
      >
        {game.name}
      </h3>
      <p className="mt-1 text-sm leading-snug text-white/60">{game.blurb}</p>

      <div className="mt-4 flex items-center gap-2">
        <span
          className="rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: game.accent, background: `${game.accent}1a` }}
        >
          {game.category}
        </span>
        {edge !== undefined && (
          <span
            className="rounded-md px-2 py-0.5 text-[10px] font-semibold tabular-nums"
            title={`House edge — the casino's long-run advantage on ${game.name}`}
            style={{ color: edgeColor(edge), background: `${edgeColor(edge)}1a` }}
          >
            {formatHouseEdge(edge)} edge
          </span>
        )}
        <span className="ml-auto text-sm font-semibold text-gold opacity-85 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
          Play →
        </span>
      </div>
    </Link>
  );
});

const MEDALS = ["🥇", "🥈", "🥉"];

function HeroLeaderboard() {
  const wallet = useWallet();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiLeaderboard(6).then((data) => {
      setEntries(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="relative w-full shrink-0 lg:w-72 xl:w-80">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-white/50">
          🏆 Top Players
        </span>
        <Link
          href="/leaderboard"
          className="inline-flex min-h-[44px] items-center px-1 text-[11px] uppercase tracking-widest text-white/45 transition hover:text-gold"
        >
          View all →
        </Link>
      </div>

      {loading ? (
        <div className="space-y-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-9 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <p className="py-4 text-center text-xs text-white/35">No players yet.</p>
      ) : (
        <ul className="space-y-1">
          {entries.map((entry, idx) => {
            const isMe = wallet.username?.toLowerCase() === entry.username.toLowerCase();
            return (
              <li
                key={entry.username}
                className={`${idx >= 3 ? "hidden lg:flex" : "flex"} items-center gap-3 rounded-xl px-3 py-2 ${
                  isMe ? "border border-gold/25 bg-gold/10" : "border border-white/5 bg-white/5"
                }`}
              >
                <span className="w-5 shrink-0 text-center text-sm leading-none">
                  {entry.rank <= 3
                    ? MEDALS[entry.rank - 1]
                    : <span className="text-xs text-white/35">#{entry.rank}</span>}
                </span>
                <span className={`flex-1 truncate text-sm font-semibold ${isMe ? "gold-text" : "text-white/85"}`}>
                  {entry.username}
                  {isMe && <span className="ml-1.5 text-[9px] uppercase tracking-widest text-gold/60">you</span>}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-white/50">
                  {formatChips(entry.balance)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

type ConfirmAction = "reset" | "delete" | null;

function ProfileModal({ onClose }: { onClose: () => void }) {
  const wallet = useWallet();
  const router = useRouter();
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    await wallet.rescue();
    sfx.jackpot();
    setConfirm(null);
    onClose();
  }

  async function handleDelete() {
    setLoading(true);
    await wallet.deleteAccount();
    sfx.click();
    setLoading(false);
    onClose();
    router.push("/login");
  }

  const rtp =
    wallet.totalWagered > 0
      ? ((wallet.totalReturned / wallet.totalWagered) * 100).toFixed(1)
      : "—";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-ink-panel shadow-2xl">
        <div className="border-b border-white/10 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/40">Account</p>
              <p className="font-display text-lg font-bold text-white">{wallet.username}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="grid h-11 w-11 place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="px-6 py-4">
          <p className="mb-3 text-[10px] uppercase tracking-widest text-white/40">Stats</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Balance", value: formatChips(wallet.balance) },
              { label: "Rounds", value: wallet.rounds.toLocaleString() },
              { label: "Wagered", value: formatChips(wallet.totalWagered) },
              { label: "Biggest Win", value: formatChips(wallet.biggestWin) },
              { label: "Returned", value: formatChips(wallet.totalReturned) },
              { label: "RTP", value: rtp === "—" ? "—" : rtp + "%" },
              { label: "Resets", value: wallet.resets.toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl border border-white/5 bg-black/30 px-3 py-2">
                <p className="text-[10px] text-white/40">{label}</p>
                <p className="mt-0.5 text-sm font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-6 border-t border-white/10" />

        <div className="px-6 py-4">
          <p className="mb-3 text-[10px] uppercase tracking-widest text-white/40">Settings</p>

          {confirm === "reset" ? (
            <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
              <p className="text-sm font-semibold text-yellow-300">Claim bailout?</p>
              <p className="mt-1 text-xs text-white/55">
                Adds {formatChips(5000)} chips when your balance runs out. Stats stay intact.
              </p>
              <div className="mt-3 flex gap-2">
                <Button variant="ghost" size="sm" className="min-h-[44px]" onClick={() => setConfirm(null)}>
                  Cancel
                </Button>
                <Button variant="gold" size="sm" className="min-h-[44px]" onClick={handleReset}>
                  Claim
                </Button>
              </div>
            </div>
          ) : confirm === "delete" ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
              <p className="text-sm font-semibold text-red-400">Delete account?</p>
              <p className="mt-1 text-xs text-white/55">
                Permanently deletes your account, balance, and stats.
              </p>
              <div className="mt-3 flex gap-2">
                <Button variant="ghost" size="sm" className="min-h-[44px]" onClick={() => setConfirm(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  className="min-h-[44px]"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  {loading ? "Deleting…" : "Delete"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setConfirm("reset")}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <span>Bailout (+{formatChips(5000)} when broke)</span>
                <span className="text-white/30">→</span>
              </button>
              <button
                onClick={() => setConfirm("delete")}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-left text-sm text-red-400/80 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <span>Delete account</span>
                <span className="text-red-500/30">→</span>
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-white/10 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            className="min-h-[44px]"
            onClick={() => {
              wallet.logout();
              sfx.click();
              onClose();
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  const wallet = useWallet();
  const router = useRouter();
  const [filter, setFilter] = useState<GameCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GAMES.filter((g) => {
      const matchCat = filter === "All" || g.category === filter;
      const matchQ =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.blurb.toLowerCase().includes(q) ||
        g.tags?.some((t) => t.includes(q));
      return matchCat && matchQ;
    });
  }, [filter, query]);

  const categories: (GameCategory | "All")[] = ["All", ...CATEGORY_ORDER];

  const categoryCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const g of GAMES) m[g.category] = (m[g.category] ?? 0) + 1;
    return m;
  }, []);

  const launchRandom = () => {
    const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
    sfx.chip();
    router.push(`/games/${pick.slug}`);
  };

  return (
    <div
      className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8"
      style={{
        paddingTop: "max(1.25rem, env(safe-area-inset-top))",
        paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
        <span className="text-xs font-medium text-white/45">
          {GAMES.length} games · Play money only
        </span>
        <div className="flex items-center gap-2">
          {wallet.username ? (
            <Button
              variant="ghost"
              size="sm"
              className="min-h-[44px]"
              onClick={() => {
                sfx.click();
                setProfileOpen(true);
              }}
            >
              👤 {wallet.username}
            </Button>
          ) : (
            <Button
              variant="gold"
              size="sm"
              className="min-h-[44px]"
              onClick={() => router.push("/login")}
            >
              Sign in
            </Button>
          )}
        </div>
      </div>

      <section className="relative mb-5 overflow-hidden rounded-3xl border border-gold/20 bg-gradient-to-b from-ink-panel/90 to-ink/90 px-5 py-6 sm:mb-6 sm:px-10 sm:py-8">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <span className="pointer-events-none absolute left-1/4 top-0 h-40 w-[50%] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="gold-text-anim font-display text-4xl font-black tracking-tight sm:text-6xl">
              NEON ROYALE
            </h1>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-black/50 px-5 py-2.5">
                <span className="sheen-layer" aria-hidden />
                <div className="text-[10px] uppercase tracking-widest text-white/45">
                  Balance
                </div>
                <div className="gold-text text-2xl font-black tabular-nums sm:text-3xl">
                  {wallet.ready ? formatChips(wallet.balance) : "—"}
                </div>
              </div>

              <ClaimBonus />

              {wallet.ready && wallet.balance < 100 && (
                <Button
                  variant="gold"
                  className="min-h-[44px]"
                  onClick={() => {
                    void wallet.rescue();
                    sfx.jackpot();
                  }}
                >
                  Claim {formatChips(5000)} chips
                </Button>
              )}

              <Button
                variant="gold"
                className="min-h-[44px]"
                onClick={() => {
                  sfx.chip();
                  router.push("/games/blackjack");
                }}
              >
                🃏 Play Blackjack
              </Button>

              <Button
                variant="ghost"
                className="min-h-[44px]"
                onClick={launchRandom}
              >
                🎲 Random Game
              </Button>
            </div>
          </div>

          <div className="hidden w-px self-stretch bg-white/10 lg:block" />

          <HeroLeaderboard />
        </div>
      </section>

      <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {categories.map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                onClick={() => {
                  setFilter(c);
                  sfx.click();
                }}
                className={`min-h-[44px] whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-gradient-to-b from-gold-light to-gold-dark text-ink shadow-gold"
                    : "border border-white/10 bg-white/5 text-white/65 hover:text-white"
                }`}
              >
                {c === "All"
                  ? `All (${GAMES.length})`
                  : `${CATEGORY_LABEL[c]} (${categoryCounts[c] ?? 0})`}
              </button>
            );
          })}
        </div>
        <div className="relative sm:w-64">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games…"
            aria-label="Search games"
            className="min-h-[44px] w-full rounded-full border border-white/10 bg-black/40 py-2 pl-9 pr-9 text-base text-white placeholder:text-white/35 focus:border-gold/50 focus:outline-none sm:text-sm"
          />
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40">🔍</span>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-xs text-white/50 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((game) => (
          <GameCard key={game.slug} game={game} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-white/45">No games match &ldquo;{query}&rdquo;.</p>
      )}

      <footer className="mt-14 border-t border-white/10 pt-6 text-center text-xs text-white/35">
        Neon Royale · Play money only · No real-money wagering
      </footer>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
