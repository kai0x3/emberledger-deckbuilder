// Relics, pedlar stock, and the strange pages (events) between battles.
export const RELICS = [
  { id: 'brass_lantern', name: 'Brass Lantern', icon: '🏮', text: 'Start each battle with 6 Block.', hook: 'battleBlock', n: 6 },
  { id: 'wax_heart', name: 'Wax Heart', icon: '🕯', text: 'Heal 4 HP after each battle.', hook: 'healAfter', n: 4 },
  { id: 'inkwell', name: 'Bottomless Inkwell', icon: '🖋', text: 'Draw 1 extra card on turn 1.', hook: 'firstDraw', n: 1 },
  { id: 'ember_charm', name: 'Ember Charm', icon: '🔥', text: 'Start each battle with 1 Strength.', hook: 'battleStrength', n: 1 },
  { id: 'tide_coin', name: 'Tide Coin', icon: '🪙', text: 'Gain 25% more gold from battles.', hook: 'goldBonus', n: 25 },
  { id: 'ashen_bell', name: 'Ashen Bell', icon: '🔔', text: 'Enemies start each battle with 1 Weak.', hook: 'enemyWeak', n: 1 },
  { id: 'paper_shield', name: 'Paper Shield', icon: '🛡', text: 'Block no longer expires at turn start; it halves instead.', hook: 'keepBlock', n: 1 },
  { id: 'soul_wick', name: 'Soul Wick', icon: '✨', text: 'Gain 1 Energy on turn 1 of each battle.', hook: 'firstEnergy', n: 1 },
  { id: 'gilded_quill', name: 'Gilded Quill', icon: '🪶', text: 'Card rewards offer 4 choices instead of 3.', hook: 'rewardChoice', n: 1 },
  { id: 'flood_boots', name: 'Flood Boots', icon: '🥾', text: 'Max HP +12. Heal 12 now.', hook: 'maxHp', n: 12 },
  { id: 'cinder_ring', name: 'Cinder Ring', icon: '💍', text: 'Your Burn deals +1 damage each tick.', hook: 'burnBonus', n: 1 },
  { id: 'keeper_key', name: "Keeper's Key", icon: '🗝', text: 'Elites drop an extra relic choice.', hook: 'eliteRelic', n: 1 },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function offerRelics(rng, owned, count) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  rng.shuffle(pool);
  return pool.slice(0, count);
}

// Each event: a scene, then choices with a machine-readable outcome list.
export const EVENTS = [
  {
    id: 'flooded_vault', title: 'The Flooded Vault',
    text: 'Black water laps at a brass vault door. Something glints below the surface — and something else moves with it.',
    choices: [
      { label: 'Dive for the glint', detail: 'Gain a relic. Lose 8 HP.', fx: [['relic'], ['loseHp', 8]] },
      { label: 'Fish with your lantern chain', detail: 'Gain 60 gold.', fx: [['gold', 60]] },
      { label: 'Leave it drowned', detail: 'Nothing happens.', fx: [] },
    ],
  },
  {
    id: 'moth_shrine', title: 'Shrine of Moths',
    text: 'A thousand margin moths spell a sentence on the wall, then scatter. One word stays: OFFER.',
    choices: [
      { label: 'Offer a page', detail: 'Remove a random card from your deck. Gain 10 max HP.', fx: [['removeRandom'], ['maxHp', 10]] },
      { label: 'Offer your warmth', detail: 'Lose 6 HP. Upgrade a random card.', fx: [['loseHp', 6], ['upgradeRandom']] },
      { label: 'Walk on', detail: 'Nothing happens.', fx: [] },
    ],
  },
  {
    id: 'weeping_portrait', title: 'The Weeping Portrait',
    text: 'The first keeper weeps ink from her frame. Her painted hand points at your ledger, then at her heart.',
    choices: [
      { label: 'Take her blessing', detail: 'Heal 18 HP.', fx: [['heal', 18]] },
      { label: 'Take her sorrow', detail: 'Gain a rare card. Lose 5 HP.', fx: [['rareCard'], ['loseHp', 5]] },
      { label: 'Bow and leave', detail: 'Nothing happens.', fx: [] },
    ],
  },
  {
    id: 'gambling_imp', title: 'The Gambling Imp',
    text: 'A soot imp rattles two bone dice in a teacup. "Double or drown, keeper. Your gold sings so sweet."',
    choices: [
      { label: 'Bet 50 gold', detail: '50%: gain 120 gold. Else lose the bet.', fx: [['gamble', 50, 120]] },
      { label: 'Bet 20 gold', detail: '50%: gain 50 gold. Else lose the bet.', fx: [['gamble', 20, 50]] },
      { label: 'Refuse the cup', detail: 'Nothing happens.', fx: [] },
    ],
  },
  {
    id: 'dry_library', title: 'The Dry Library',
    text: 'One room the flood never touched. Dry pages, dry ink, a chair still warm. You could study here.',
    choices: [
      { label: 'Study the marginalia', detail: 'Upgrade 2 random cards.', fx: [['upgradeRandom'], ['upgradeRandom']] },
      { label: 'Rest among the stacks', detail: 'Heal 25% of max HP.', fx: [['healPct', 25]] },
      { label: 'Copy a forbidden page', detail: 'Gain a random uncommon card.', fx: [['uncommonCard']] },
    ],
  },
  {
    id: 'bell_tower', title: 'The Sunken Bell',
    text: 'A bronze bell hangs half-submerged, humming a note you feel in your teeth. The rope is dry. The rope is waiting.',
    choices: [
      { label: 'Ring it once', detail: 'Gain 2 Strength in every battle this run... and lose 10 HP.', fx: [['permStrength', 2], ['loseHp', 10]] },
      { label: 'Muffle it with ash', detail: 'Gain 40 gold and heal 6 HP.', fx: [['gold', 40], ['heal', 6]] },
      { label: 'Let it hum', detail: 'Nothing happens.', fx: [] },
    ],
  },
];
