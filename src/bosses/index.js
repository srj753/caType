// Boss order for arcade mode. After the last one, the list loops with a higher level.
import { RatKing } from "./ratKing.js";
import { ShadowTyper } from "./shadowTyper.js";
import { Vacuum } from "./vacuum.js";
import { Weaver } from "./weaver.js";
import { Dog } from "./dog.js";
import { Demon } from "./demon.js";
import { Imposter } from "./imposter.js";

export const BOSS_ORDER = [RatKing, ShadowTyper, Vacuum, Weaver, Dog, Demon, Imposter];
export const BOSS_NAMES = ["Rat King", "Shadow Typer", "The Vacuum", "Spell Weaver", "The Dog", "Word Demon", "The Imposter"];

export function makeBoss(play, n) {
  const Cls = BOSS_ORDER[n % BOSS_ORDER.length];
  return new Cls(play, Math.floor(n / BOSS_ORDER.length));
}
