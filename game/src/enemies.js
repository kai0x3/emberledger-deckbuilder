// The ink-wraiths of the archive: stats, art keys, and intent patterns.
// An intent is what the enemy will do on its turn, shown before it happens:
// { kind: 'attack'|'attackMulti'|'block'|'buff'|'debuff'|'attackDebuff', n, hits, label }
const E = (id, name, hp, art, scale, moves, extra = {}) =>
  ({ id, name, hp, art, scale, moves, ...extra });

export const ENEMIES = [
  E('margin_moth', 'Margin Moth', [28, 34], 'moth', 0.92, [
    { kind: 'attack', n: 7, w: 3 }, { kind: 'debuff', n: 1, w: 1, status: 'weak' },
    { kind: 'attack', n: 10, w: 2 },
  ]),
  E('soot_imp', 'Soot Imp', [24, 30], 'imp', 0.85, [
    { kind: 'attackMulti', n: 3, hits: 2, w: 3 }, { kind: 'attack', n: 8, w: 2 },
    { kind: 'buff', n: 2, w: 1, status: 'strength' },
  ]),
  E('drowned_scribe', 'Drowned Scribe', [40, 48], 'scribe', 1.0, [
    { kind: 'attack', n: 9, w: 3 }, { kind: 'block', n: 10, w: 2 },
    { kind: 'attackDebuff', n: 6, w: 2, status: 'vulnerable' },
  ]),
  E('wax_golem', 'Wax Golem', [52, 62], 'golem', 1.12, [
    { kind: 'attack', n: 12, w: 3 }, { kind: 'block', n: 14, w: 2 },
    { kind: 'attack', n: 7, w: 1 },
  ]),
  E('bell_ringer', 'Bell Ringer', [38, 46], 'ringer', 1.0, [
    { kind: 'attackMulti', n: 4, hits: 3, w: 2 }, { kind: 'debuff', n: 2, w: 1, status: 'vulnerable' },
    { kind: 'attack', n: 11, w: 2 },
  ]),
  E('ink_hound', 'Ink Hound', [32, 40], 'hound', 0.95, [
    { kind: 'attack', n: 10, w: 3 }, { kind: 'attackMulti', n: 4, hits: 2, w: 2 },
    { kind: 'buff', n: 3, w: 1, status: 'strength' },
  ]),
  E('tide_librarian', 'Tide Librarian', [58, 68], 'librarian', 1.05, [
    { kind: 'attackDebuff', n: 8, w: 2, status: 'weak' }, { kind: 'block', n: 16, w: 2 },
    { kind: 'attack', n: 14, w: 2 },
  ]),
  E('candle_witch', 'Candle Witch', [44, 52], 'witch', 1.0, [
    { kind: 'attack', n: 11, w: 3 }, { kind: 'debuff', n: 2, w: 1, status: 'weak' },
    { kind: 'buff', n: 2, w: 1, status: 'strength' },
  ]),
  E('paper_serpent', 'Paper Serpent', [46, 56], 'serpent', 1.08, [
    { kind: 'attackMulti', n: 5, hits: 2, w: 3 }, { kind: 'attack', n: 13, w: 2 },
    { kind: 'block', n: 12, w: 1 },
  ]),
  E('flood_knight', 'Flood Knight', [70, 82], 'knight', 1.15, [
    { kind: 'attack', n: 15, w: 3 }, { kind: 'block', n: 18, w: 2 },
    { kind: 'attackDebuff', n: 10, w: 2, status: 'vulnerable' },
  ]),
];

export const ELITES = [
  E('the_indexer', 'The Indexer', [105, 120], 'indexer', 1.3, [
    { kind: 'attackMulti', n: 5, hits: 3, w: 2 }, { kind: 'buff', n: 3, w: 1, status: 'strength' },
    { kind: 'attack', n: 18, w: 2 }, { kind: 'block', n: 20, w: 1 },
  ], { elite: true }),
  E('mother_of_moths', 'Mother of Moths', [95, 110], 'mother', 1.28, [
    { kind: 'attackDebuff', n: 12, w: 2, status: 'weak' }, { kind: 'attackMulti', n: 4, hits: 4, w: 2 },
    { kind: 'debuff', n: 2, w: 1, status: 'vulnerable' }, { kind: 'attack', n: 16, w: 2 },
  ], { elite: true }),
];

export const BOSS = E('the_drowned_keeper', 'The Drowned Keeper', [195, 195], 'keeper', 1.55, [
  { kind: 'attack', n: 20, w: 2 }, { kind: 'attackMulti', n: 6, hits: 3, w: 2 },
  { kind: 'buff', n: 3, w: 1, status: 'strength' }, { kind: 'block', n: 25, w: 1 },
  { kind: 'attackDebuff', n: 14, w: 2, status: 'vulnerable' },
], { boss: true });

// Encounter tables by depth: early floors are gentler, later floors pair foes up.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return [BOSS];
  if (kind === 'elite') return [rng.pick(ELITES)];
  const early = ENEMIES.slice(0, 5);
  const mid = ENEMIES.slice(2, 8);
  const late = ENEMIES.slice(4);
  if (floor <= 2) return [rng.pick(early)];
  if (floor <= 5) return rng.chance(0.45) ? [rng.pick(early), rng.pick(early)] : [rng.pick(mid)];
  if (floor <= 9) return rng.chance(0.6) ? [rng.pick(mid), rng.pick(early)] : [rng.pick(late)];
  return rng.chance(0.55) ? [rng.pick(late), rng.pick(mid)] : [rng.pick(late)];
}

export function intentLabel(intent, enemy) {
  const str = enemy.strength || 0;
  switch (intent.kind) {
    case 'attack': return `${intent.n + str}`;
    case 'attackMulti': return `${intent.n + str}×${intent.hits}`;
    case 'attackDebuff': return `${intent.n + str} +${statusName(intent.status)}`;
    case 'block': return `Block ${intent.n}`;
    case 'buff': return `+${intent.n} Strength`;
    case 'debuff': return `${intent.n} ${statusName(intent.status)}`;
    default: return '?';
  }
}

export function statusName(s) {
  return { weak: 'Weak', vulnerable: 'Vuln', strength: 'Str' }[s] || s;
}
