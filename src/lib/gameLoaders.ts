import { lazy, type ComponentType, type LazyExoticComponent } from "react";

const LOADERS: Record<string, () => Promise<{ default: ComponentType }>> = {
  blackjack: () => import("@/games/blackjack"),
  "spanish-21": () => import("@/games/spanish-21"),
  baccarat: () => import("@/games/baccarat"),
  "video-poker": () => import("@/games/video-poker"),
  "texas-holdem": () => import("@/games/texas-holdem"),
  "ultimate-texas": () => import("@/games/ultimate-texas"),
  "three-card-poker": () => import("@/games/three-card-poker"),
  "caribbean-stud": () => import("@/games/caribbean-stud"),
  "let-it-ride": () => import("@/games/let-it-ride"),
  "pai-gow-poker": () => import("@/games/pai-gow-poker"),
  "casino-war": () => import("@/games/casino-war"),
  "red-dog": () => import("@/games/red-dog"),
  "dragon-tiger": () => import("@/games/dragon-tiger"),
  "andar-bahar": () => import("@/games/andar-bahar"),
  "teen-patti": () => import("@/games/teen-patti"),
  "hi-lo": () => import("@/games/hi-lo"),
  roulette: () => import("@/games/roulette"),
  craps: () => import("@/games/craps"),
  "sic-bo": () => import("@/games/sic-bo"),
  "money-wheel": () => import("@/games/money-wheel"),
  "coin-flip": () => import("@/games/coin-flip"),
  "tiannas-treasury": () => import("@/games/tiannas-treasury"),
  "slots-classic": () => import("@/games/slots-classic"),
  "slots-fruit": () => import("@/games/slots-fruit"),
  "slots-egypt": () => import("@/games/slots-egypt"),
  "slots-megaways": () => import("@/games/slots-megaways"),
  dice: () => import("@/games/dice"),
  limbo: () => import("@/games/limbo"),
  crash: () => import("@/games/crash"),
  plinko: () => import("@/games/plinko"),
  mines: () => import("@/games/mines"),
  keno: () => import("@/games/keno"),
  scratch: () => import("@/games/scratch"),
  bingo: () => import("@/games/bingo"),
};

const LAZY_CACHE = new Map<string, LazyExoticComponent<ComponentType>>();

export function getLazyGame(slug: string): LazyExoticComponent<ComponentType> | null {
  const cached = LAZY_CACHE.get(slug);
  if (cached) return cached;
  const loader = LOADERS[slug];
  if (!loader) return null;
  const comp = lazy(loader);
  LAZY_CACHE.set(slug, comp);
  return comp;
}
