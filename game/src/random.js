// Seeded random so a shared seed replays the same lake.
export function makeRng(seedText) {
  let h = 2166136261;
  for (const ch of String(seedText || 'lanternfin')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  let s = h >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
