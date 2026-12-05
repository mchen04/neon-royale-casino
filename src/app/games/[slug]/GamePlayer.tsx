"use client";

import React, { Suspense, useEffect, useState } from "react";
import { getGame, houseEdge, EDGE_NOTE } from "@/lib/games";
import { getLazyGame } from "@/lib/gameLoaders";
import { GameShell } from "@/components/GameShell";
import { MotionProvider } from "@/components/MotionProvider";

function Loading({ accent }: { accent: string }) {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className="h-14 w-14 animate-spin rounded-full border-4 border-white/10"
          style={{ borderTopColor: accent }}
        />
        <p className="text-sm text-white/50">Dealing you in…</p>
      </div>
    </div>
  );
}

export function GamePlayer({ slug }: { slug: string }) {
  const meta = getGame(slug);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const Game = meta ? getLazyGame(meta.slug) : null;

  if (!meta || !Game) {
    return (
      <GameShell title="Unknown Game">
        <div className="grid min-h-[40vh] place-items-center text-white/60">
          That game doesn’t exist yet.
        </div>
      </GameShell>
    );
  }

  return (
    <GameShell
      title={meta.name}
      subtitle={meta.blurb}
      accent={meta.accent}
      houseEdge={houseEdge(meta.slug)}
      edgeNote={EDGE_NOTE[meta.slug]}
    >
      <MotionProvider>
        {mounted ? (
          <Suspense fallback={<Loading accent={meta.accent} />}>
            <Game />
          </Suspense>
        ) : (
          <Loading accent={meta.accent} />
        )}
      </MotionProvider>
    </GameShell>
  );
}
