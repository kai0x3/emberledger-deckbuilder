// The ledger-pages: every card the keeper can tear out and burn.
// Effects are data; combat.js interprets them. `up` overrides fields when upgraded.
const C = (id, name, cost, type, rarity, target, text, effects, extra = {}) =>
  ({ id, name, cost, type, rarity, target, text, effects, ...extra });

export const CARDS = [
  // ---- starter pages ----
  C('ember_strike', 'Ember Strike', 1, 'attack', 'starter', 'enemy',
    'Deal 6 damage.', [{ k: 'damage', n: 6 }],
    { up: { text: 'Deal 9 damage.', effects: [{ k: 'damage', n: 9 }] } }),
  C('ash_guard', 'Ash Guard', 1, 'skill', 'starter', 'self',
    'Gain 5 Block.', [{ k: 'block', n: 5 }],
    { up: { text: 'Gain 8 Block.', effects: [{ k: 'block', n: 8 }] } }),
  C('kindle', 'Kindle', 0, 'skill', 'starter', 'self',
    'Gain 1 Energy. Exhaust.', [{ k: 'energy', n: 1 }], { exhaust: true,
    up: { text: 'Gain 2 Energy. Exhaust.', effects: [{ k: 'energy', n: 2 }] } }),

  // ---- common attacks ----
  C('cinder_fan', 'Cinder Fan', 1, 'attack', 'common', 'all',
    'Deal 4 damage to ALL enemies.', [{ k: 'damageAll', n: 4 }],
    { up: { text: 'Deal 6 damage to ALL enemies.', effects: [{ k: 'damageAll', n: 6 }] } }),
  C('wick_whip', 'Wick Whip', 1, 'attack', 'common', 'enemy',
    'Deal 4 damage twice.', [{ k: 'damage', n: 4, hits: 2 }],
    { up: { text: 'Deal 5 damage twice.', effects: [{ k: 'damage', n: 5, hits: 2 }] } }),
  C('soot_dart', 'Soot Dart', 0, 'attack', 'common', 'enemy',
    'Deal 3 damage. Draw 1 card.', [{ k: 'damage', n: 3 }, { k: 'draw', n: 1 }],
    { up: { text: 'Deal 5 damage. Draw 1 card.', effects: [{ k: 'damage', n: 5 }, { k: 'draw', n: 1 }] } }),
  C('brand', 'Brand', 1, 'attack', 'common', 'enemy',
    'Deal 5 damage. Apply 2 Burn.', [{ k: 'damage', n: 5 }, { k: 'burn', n: 2 }],
    { up: { text: 'Deal 7 damage. Apply 3 Burn.', effects: [{ k: 'damage', n: 7 }, { k: 'burn', n: 3 }] } }),
  C('lantern_swing', 'Lantern Swing', 2, 'attack', 'common', 'enemy',
    'Deal 12 damage.', [{ k: 'damage', n: 12 }],
    { up: { text: 'Deal 16 damage.', effects: [{ k: 'damage', n: 16 }] } }),
  C('paper_cut', 'Paper Cut', 1, 'attack', 'common', 'enemy',
    'Deal 7 damage. Apply 1 Weak.', [{ k: 'damage', n: 7 }, { k: 'weak', n: 1 }],
    { up: { text: 'Deal 9 damage. Apply 2 Weak.', effects: [{ k: 'damage', n: 9 }, { k: 'weak', n: 2 }] } }),

  // ---- common skills ----
  C('damp_cloak', 'Damp Cloak', 1, 'skill', 'common', 'self',
    'Gain 7 Block. Apply 1 Weak to a random enemy.', [{ k: 'block', n: 7 }, { k: 'weakRandom', n: 1 }],
    { up: { text: 'Gain 10 Block. Apply 1 Weak to a random enemy.', effects: [{ k: 'block', n: 10 }, { k: 'weakRandom', n: 1 }] } }),
  C('margin_note', 'Margin Note', 1, 'skill', 'common', 'self',
    'Draw 2 cards.', [{ k: 'draw', n: 2 }],
    { up: { text: 'Draw 3 cards.', effects: [{ k: 'draw', n: 3 }] } }),
  C('ink_blot', 'Ink Blot', 1, 'skill', 'common', 'enemy',
    'Apply 2 Vulnerable.', [{ k: 'vulnerable', n: 2 }],
    { up: { text: 'Apply 3 Vulnerable.', effects: [{ k: 'vulnerable', n: 3 }] } }),
  C('second_wind', 'Second Wind', 1, 'skill', 'common', 'self',
    'Gain 4 Block for each card in your hand.', [{ k: 'blockPerHand', n: 4 }],
    { up: { text: 'Gain 6 Block for each card in your hand.', effects: [{ k: 'blockPerHand', n: 6 }] } }),
  C('oil_slick', 'Oil Slick', 1, 'skill', 'common', 'all',
    'Apply 1 Weak and 1 Vulnerable to ALL enemies.', [{ k: 'weakAll', n: 1 }, { k: 'vulnerableAll', n: 1 }],
    { up: { cost: 0, text: 'Apply 1 Weak and 1 Vulnerable to ALL enemies.' } }),

  // ---- uncommon attacks ----
  C('pyre_lance', 'Pyre Lance', 2, 'attack', 'uncommon', 'enemy',
    'Deal 10 damage. Deal 3 more for each Burn on the target.', [{ k: 'damagePerBurn', n: 10, per: 3 }],
    { up: { text: 'Deal 13 damage. Deal 4 more for each Burn on the target.', effects: [{ k: 'damagePerBurn', n: 13, per: 4 }] } }),
  C('flurry_of_pages', 'Flurry of Pages', 1, 'attack', 'uncommon', 'enemy',
    'Deal 2 damage 4 times.', [{ k: 'damage', n: 2, hits: 4 }],
    { up: { text: 'Deal 3 damage 4 times.', effects: [{ k: 'damage', n: 3, hits: 4 }] } }),
  C('searing_verdict', 'Searing Verdict', 2, 'attack', 'uncommon', 'enemy',
    'Deal 9 damage. Apply 2 Vulnerable.', [{ k: 'damage', n: 9 }, { k: 'vulnerable', n: 2 }],
    { up: { text: 'Deal 12 damage. Apply 3 Vulnerable.', effects: [{ k: 'damage', n: 12 }, { k: 'vulnerable', n: 3 }] } }),
  C('backdraft', 'Backdraft', 1, 'attack', 'uncommon', 'all',
    'Deal 6 damage to ALL. Gain 1 Energy if any dies.', [{ k: 'damageAll', n: 6 }, { k: 'energyOnKill', n: 1 }],
    { up: { text: 'Deal 9 damage to ALL. Gain 1 Energy if any dies.', effects: [{ k: 'damageAll', n: 9 }, { k: 'energyOnKill', n: 1 }] } }),
  C('ledger_slam', 'Ledger Slam', 2, 'attack', 'uncommon', 'enemy',
    'Deal damage equal to your Block.', [{ k: 'damageEqualBlock', n: 0 }],
    { up: { cost: 1, text: 'Deal damage equal to your Block.' } }),
  C('ghost_quill', 'Ghost Quill', 1, 'attack', 'uncommon', 'enemy',
    'Deal 8 damage. If this kills, draw 2 cards.', [{ k: 'damage', n: 8 }, { k: 'drawOnKill', n: 2 }],
    { up: { text: 'Deal 11 damage. If this kills, draw 2 cards.', effects: [{ k: 'damage', n: 11 }, { k: 'drawOnKill', n: 2 }] } }),

  // ---- uncommon skills & powers ----
  C('wax_seal', 'Wax Seal', 1, 'skill', 'uncommon', 'self',
    'Gain 9 Block. Next turn, draw 1 extra card.', [{ k: 'block', n: 9 }, { k: 'drawNext', n: 1 }],
    { up: { text: 'Gain 13 Block. Next turn, draw 1 extra card.', effects: [{ k: 'block', n: 13 }, { k: 'drawNext', n: 1 }] } }),
  C('stoke', 'Stoke the Wick', 1, 'power', 'uncommon', 'self',
    'Gain 2 Strength.', [{ k: 'strength', n: 2 }],
    { up: { text: 'Gain 3 Strength.', effects: [{ k: 'strength', n: 3 }] } }),
  C('smoke_veil', 'Smoke Veil', 2, 'skill', 'uncommon', 'self',
    'Gain 14 Block.', [{ k: 'block', n: 14 }],
    { up: { text: 'Gain 19 Block.', effects: [{ k: 'block', n: 19 }] } }),
  C('cross_reference', 'Cross-Reference', 0, 'skill', 'uncommon', 'self',
    'Draw 1 card. Gain 1 Energy. Exhaust.', [{ k: 'draw', n: 1 }, { k: 'energy', n: 1 }], { exhaust: true,
    up: { text: 'Draw 2 cards. Gain 1 Energy. Exhaust.', effects: [{ k: 'draw', n: 2 }, { k: 'energy', n: 1 }] } }),
  C('slow_burn', 'Slow Burn', 1, 'power', 'uncommon', 'self',
    'At the start of your turn, apply 1 Burn to ALL enemies.', [{ k: 'powerBurnAll', n: 1 }],
    { up: { cost: 0, text: 'At the start of your turn, apply 1 Burn to ALL enemies.' } }),
  C('iron_binding', 'Iron Binding', 1, 'power', 'uncommon', 'self',
    'Gain 3 Block at the start of each turn.', [{ k: 'powerBlock', n: 3 }],
    { up: { text: 'Gain 5 Block at the start of each turn.', effects: [{ k: 'powerBlock', n: 5 }] } }),
  C('cauterize', 'Cauterize', 1, 'skill', 'uncommon', 'self',
    'Heal 6 HP. Exhaust.', [{ k: 'heal', n: 6 }], { exhaust: true,
    up: { text: 'Heal 10 HP. Exhaust.', effects: [{ k: 'heal', n: 10 }] } }),

  // ---- rare ----
  C('conflagration', 'Conflagration', 3, 'attack', 'rare', 'all',
    'Deal 18 damage to ALL enemies. Apply 3 Burn to ALL.', [{ k: 'damageAll', n: 18 }, { k: 'burnAll', n: 3 }],
    { up: { text: 'Deal 24 damage to ALL enemies. Apply 4 Burn to ALL.', effects: [{ k: 'damageAll', n: 24 }, { k: 'burnAll', n: 4 }] } }),
  C('the_last_page', 'The Last Page', 2, 'attack', 'rare', 'enemy',
    'Deal 20 damage. Exhaust.', [{ k: 'damage', n: 20 }], { exhaust: true,
    up: { text: 'Deal 28 damage. Exhaust.', effects: [{ k: 'damage', n: 28 }] } }),
  C('phoenix_margin', 'Phoenix Margin', 2, 'power', 'rare', 'self',
    'Gain 1 Energy at the start of each turn.', [{ k: 'powerEnergy', n: 1 }],
    { up: { cost: 1, text: 'Gain 1 Energy at the start of each turn.' } }),
  C('archive_heart', 'Archive Heart', 1, 'power', 'rare', 'self',
    'Draw 1 extra card each turn.', [{ k: 'powerDraw', n: 1 }],
    { up: { cost: 0, text: 'Draw 1 extra card each turn.' } }),
  C('white_flame', 'White Flame', 2, 'skill', 'rare', 'self',
    'Gain 8 Block. Gain 2 Strength. Draw 2 cards.', [{ k: 'block', n: 8 }, { k: 'strength', n: 2 }, { k: 'draw', n: 2 }],
    { up: { text: 'Gain 12 Block. Gain 3 Strength. Draw 2 cards.', effects: [{ k: 'block', n: 12 }, { k: 'strength', n: 3 }, { k: 'draw', n: 2 }] } }),
  C('immolation_rite', 'Immolation Rite', 1, 'skill', 'rare', 'self',
    'Lose 3 HP. Gain 2 Energy. Draw 3 cards. Exhaust.', [{ k: 'loseHp', n: 3 }, { k: 'energy', n: 2 }, { k: 'draw', n: 3 }], { exhaust: true,
    up: { text: 'Lose 3 HP. Gain 3 Energy. Draw 3 cards. Exhaust.', effects: [{ k: 'loseHp', n: 3 }, { k: 'energy', n: 3 }, { k: 'draw', n: 3 }] } }),
  C('judgement_bell', 'Judgement Bell', 2, 'attack', 'rare', 'all',
    'Deal 7 damage to ALL twice. Apply 1 Weak to ALL.', [{ k: 'damageAll', n: 7, hits: 2 }, { k: 'weakAll', n: 1 }],
    { up: { text: 'Deal 9 damage to ALL twice. Apply 2 Weak to ALL.', effects: [{ k: 'damageAll', n: 9, hits: 2 }, { k: 'weakAll', n: 2 }] } }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A card instance in a deck: definition id + upgraded flag.
export const makeCard = (id, upgraded = false) => ({ id, upgraded });
export const cardDef = (inst) => CARD_BY_ID[inst.id];
export function cardField(inst, field) {
  const def = cardDef(inst);
  if (inst.upgraded && def.up && field in def.up) return def.up[field];
  return def[field];
}
export const cardName = (inst) => cardDef(inst).name + (inst.upgraded ? '+' : '');
export const cardCost = (inst) => cardField(inst, 'cost');
export const cardText = (inst) => cardField(inst, 'text');
export const cardEffects = (inst) => cardField(inst, 'effects');

export function starterDeck() {
  return [
    ...Array.from({ length: 5 }, () => makeCard('ember_strike')),
    ...Array.from({ length: 4 }, () => makeCard('ash_guard')),
    makeCard('kindle'),
    makeCard('brand'),
  ];
}

export function rewardPool(rng, count, elite = false) {
  const picks = [];
  const used = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted(elite
      ? [['common', 40], ['uncommon', 40], ['rare', 20]]
      : [['common', 62], ['uncommon', 30], ['rare', 8]]);
    const pool = CARDS.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    used.add(card.id);
    picks.push(makeCard(card.id));
  }
  return picks;
}

export const RARITY_COLORS = {
  starter: '#9a8f7a', common: '#c8bfa8', uncommon: '#7fb4d8', rare: '#e8b64c',
};
export const TYPE_COLORS = {
  attack: '#b3402e', skill: '#2e6f8e', power: '#6d4a9e',
};
