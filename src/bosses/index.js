// Boss order for arcade mode. After the last one, the list loops with a higher level.
import { RatKing } from "./ratKing.js";
import { ShadowTyper } from "./shadowTyper.js";
import { Vacuum } from "./vacuum.js";
import { Weaver } from "./weaver.js";
import { Dog } from "./dog.js";
import { Demon } from "./demon.js";
import { Imposter } from "./imposter.js";

export const BOSS_INFO = [
  { cls: RatKing, name: "RAT KING", sprite: "ratKing", tip: "every hit sends rats. keep them off you" },
  { cls: ShadowTyper, name: "SHADOW TYPER", sprite: "shadowTyper", tip: "he blinks around. his word stays up top" },
  { cls: Vacuum, name: "THE VACUUM", sprite: "vacuum", tip: "each word shoves it back. dont let it reach you" },
  { cls: Weaver, name: "SPELL WEAVER", sprite: "weaver", tip: "type the spell before the bar fills" },
  { cls: Dog, name: "THE DOG", sprite: "dog", tip: "type DODGE words in time. dazed = double damage" },
  { cls: Demon, name: "WORD DEMON", sprite: "demon", tip: "pop the 3 orbs, then hit him fast" },
  { cls: Imposter, name: "THE IMPOSTER", sprite: "imposter", tip: "the real one has a shadow and a tail" },
];

export function makeBoss(play, n) {
  const info = BOSS_INFO[n % BOSS_INFO.length];
  const b = new info.cls(play, Math.floor(n / BOSS_INFO.length));
  b.tip = info.tip;
  return b;
}
