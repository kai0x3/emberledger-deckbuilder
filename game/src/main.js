// Emberledger: The Ashen Ascent — run state, screens, and input.
// A roguelike deckbuilder: climb 15 floors, burn ledger-pages as cards,
// read enemy intents, and face the Drowned Keeper.
import { makeRng, seedFromQuery } from './rng.js';
import { starterDeck, rewardPool, makeCard, cardDef, cardCost, CARDS } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap } from './map.js';
import { offerRelics, EVENTS } from './content.js';
import { startBattle, playCard, endTurn, canPlay, hasRelic } from './combat.js';
import { render, W, H } from './render.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = {
  screen: 'title', run: null, battle: null, reward: null, shop: null,
  event: null, eventResult: null, reachable: [], mouse: { x: -99, y: -99 },
  hoverCard: null, selectedCard: null, hoverRelic: null,
  showDeck: false, showHelp: false, banner: null, muted: false,
  upgradeList: [], upgradeTitle: '', upgradeCancellable: false, upgradeDone: null,
  ui: [], battleKind: 'battle', pendingRoom: null,
};

function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, hp: 80, maxHp: 80, gold: 80, goldEarned: 0,
    deck: starterDeck(), relics: [], floor: 0, battlesWon: 0,
    permStrength: 0, won: false, map: generateMap(rng), currentRoom: null,
  };
  state.run = run;
  state.reachable = run.map[0];
  state.screen = 'map';
  announce('The ascent begins. Choose a room on the first floor.');
}

function announce(msg) { statusEl.textContent = msg; }

function banner(text, ms = 1600) {
  state.banner = { text, until: performance.now() + ms };
}

// ---------- Room flow ----------
function enterRoom(room) {
  const run = state.run;
  run.currentRoom = room;
  room.visited = true;
  run.floor = room.floor;
  state.reachable = [];
  state.pendingRoom = room;
  if (room.kind === 'battle' || room.kind === 'elite' || room.kind === 'boss') {
    startFight(room.kind);
  } else if (room.kind === 'rest') {
    state.screen = 'rest';
  } else if (room.kind === 'shop') {
    openShop();
  } else if (room.kind === 'event') {
    state.event = run.rng.pick(EVENTS);
    state.eventResult = null;
    state.screen = 'event';
  } else if (room.kind === 'treasure') {
    state.reward = {
      title: 'Relic Cache', subtitle: 'A dry niche behind a fallen shelf. Something kept its shine.',
      gold: 0, relicChoices: offerRelics(run.rng, run.relics, 3), cards: [],
    };
    state.screen = 'reward';
    sfx.coin();
  }
}

function afterRoom() {
  const run = state.run;
  const room = state.pendingRoom;
  if (room.kind === 'boss' && run.won) { state.screen = 'over'; return; }
  state.reachable = room.next.map((c) => run.map[room.floor + 1][c]);
  state.screen = 'map';
  announce(`Floor ${room.floor + 2}: choose your road.`);
}

function startFight(kind) {
  const run = state.run;
  state.battleKind = kind;
  const defs = encounterFor(run.rng, run.floor, kind);
  state.battle = startBattle(run, defs, run.rng);
  state.selectedCard = null;
  state.hoverCard = null;
  state.screen = 'battle';
  if (kind === 'boss') { banner('♛ The Drowned Keeper', 2200); sfx.bell(); }
  else if (kind === 'elite') { banner('☠ Elite — a relic guards here', 1800); sfx.bell(); }
  announce(`Battle: ${defs.map((d) => d.name).join(' and ')}.`);
}

function finishBattle() {
  const run = state.run;
  const battle = state.battle;
  run.hp = battle.player.hp;
  if (!battle.won) {
    state.screen = 'over';
    sfx.defeat();
    announce('The flood keeps you.');
    return;
  }
  run.battlesWon++;
  if (hasRelic(run, 'wax_heart')) run.hp = Math.min(run.maxHp, run.hp + 4);
  const kind = state.battleKind;
  if (kind === 'boss') {
    run.won = true;
    state.screen = 'over';
    sfx.victory();
    announce('The light returns.');
    return;
  }
  let gold = kind === 'elite' ? run.rng.int(45, 70) : run.rng.int(16, 30);
  if (hasRelic(run, 'tide_coin')) gold = Math.floor(gold * 1.25);
  run.gold += gold;
  run.goldEarned += gold;
  const choices = hasRelic(run, 'gilded_quill') ? 4 : 3;
  state.reward = {
    title: kind === 'elite' ? 'Elite Felled' : 'Victory',
    subtitle: kind === 'elite'
      ? 'The wraith unravels into wet ribbon. Its hoard is yours.'
      : 'The ink settles. The way up is open.',
    gold,
    relicChoices: kind === 'elite' ? offerRelics(run.rng, run.relics, hasRelic(run, 'keeper_key') ? 3 : 2) : [],
    cards: rewardPool(run.rng, choices, kind === 'elite'),
    stage: kind === 'elite' ? 'relic' : 'card',
  };
  state.screen = 'reward';
  sfx.victory();
}

function gainRelic(relic) {
  const run = state.run;
  run.relics.push(relic.id);
  if (relic.id === 'flood_boots') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  banner(`${relic.icon} ${relic.name}`, 1500);
  sfx.coin();
}

// ---------- Shop / rest / event ----------
function openShop() {
  const run = state.run;
  const cards = rewardPool(run.rng, 5).map((inst) => ({
    inst, sold: false,
    price: { common: 45, uncommon: 75, rare: 130 }[cardDef(inst).rarity] + run.rng.int(-6, 10),
  }));
  const relics = offerRelics(run.rng, run.relics, 2).map((relic) => ({
    relic, sold: false, price: run.rng.int(140, 190),
  }));
  state.shop = { cards, relics, removePrice: 75, removed: false };
  state.screen = 'shop';
}

function openUpgrade(title, cancellable, done) {
  state.upgradeList = state.run.deck.filter((c) => !c.upgraded);
  state.upgradeTitle = title;
  state.upgradeCancellable = cancellable;
  state.upgradeDone = done;
  state.screen = 'upgrade';
}

function applyEventFx(fx) {
  const run = state.run;
  const notes = [];
  for (const [kind, a, b] of fx) {
    if (kind === 'relic') {
      const [relic] = offerRelics(run.rng, run.relics, 1);
      if (relic) { gainRelic(relic); notes.push(`You surface clutching the ${relic.name}.`); }
      else { run.gold += 80; notes.push('Only gold down there — 80 of it.'); }
    } else if (kind === 'gold') { run.gold += a; run.goldEarned += a; notes.push(`+${a} gold.`); sfx.coin(); }
    else if (kind === 'loseHp') { run.hp = Math.max(1, run.hp - a); notes.push(`You lose ${a} HP.`); }
    else if (kind === 'heal') { run.hp = Math.min(run.maxHp, run.hp + a); notes.push(`You heal ${a} HP.`); sfx.heal(); }
    else if (kind === 'healPct') {
      const n = Math.floor(run.maxHp * a / 100);
      run.hp = Math.min(run.maxHp, run.hp + n); notes.push(`You heal ${n} HP.`); sfx.heal();
    } else if (kind === 'maxHp') { run.maxHp += a; run.hp += a; notes.push(`Max HP +${a}.`); }
    else if (kind === 'removeRandom') {
      const i = run.rng.int(0, run.deck.length - 1);
      const [gone] = run.deck.splice(i, 1);
      notes.push(`The moths take your ${cardDef(gone).name}.`);
    } else if (kind === 'upgradeRandom') {
      const pool = run.deck.filter((c) => !c.upgraded);
      if (pool.length) {
        const card = run.rng.pick(pool);
        card.upgraded = true;
        notes.push(`Your ${cardDef(card).name} sharpens into ${cardDef(card).name}+.`);
      } else notes.push('Every page already gleams.');
    } else if (kind === 'rareCard' || kind === 'uncommonCard') {
      const rarity = kind === 'rareCard' ? 'rare' : 'uncommon';
      const card = run.rng.pick(CARDS.filter((c) => c.rarity === rarity));
      run.deck.push(makeCard(card.id));
      notes.push(`${card.name} joins your ledger.`);
    } else if (kind === 'gamble') {
      if (run.gold < a) notes.push('You cannot cover the bet. The imp shrugs.');
      else if (run.rng.chance(0.5)) {
        run.gold += b; run.goldEarned += b;
        notes.push(`The dice land kind — you win ${b} gold!`); sfx.coin();
      } else { run.gold -= a; notes.push(`The dice drown. You lose ${a} gold.`); }
    } else if (kind === 'permStrength') {
      run.permStrength += a;
      notes.push(`The note settles in your bones: +${a} Strength in every battle.`);
      sfx.bell();
    }
  }
  return notes.join(' ') || 'You walk on, dry-shod and unchanged.';
}

// ---------- Input ----------
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  state.mouse = toGameCoords(event);
  updateHover();
});

function updateHover() {
  state.hoverCard = null;
  state.hoverRelic = null;
  for (let i = state.ui.length - 1; i >= 0; i--) {
    const r = state.ui[i];
    if (state.mouse.x >= r.x && state.mouse.x <= r.x + r.w &&
        state.mouse.y >= r.y && state.mouse.y <= r.y + r.h) {
      if (r.id === 'card') state.hoverCard = r.data;
      if (r.id === 'relic') state.hoverRelic = r.data;
      break;
    }
  }
}

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  state.mouse = toGameCoords(event);
  for (let i = state.ui.length - 1; i >= 0; i--) {
    const r = state.ui[i];
    if (state.mouse.x >= r.x && state.mouse.x <= r.x + r.w &&
        state.mouse.y >= r.y && state.mouse.y <= r.y + r.h) {
      handleAction(r.id, r.data);
      return;
    }
  }
  if (state.screen === 'battle') state.selectedCard = null;
});

function tryPlayCard(index) {
  const battle = state.battle;
  const inst = battle.hand[index];
  if (!inst || !canPlay(battle, inst)) { return; }
  const def = cardDef(inst);
  if (def.target === 'enemy') {
    const livingEnemies = battle.enemies.filter((e) => !e.dead);
    if (livingEnemies.length === 1) resolvePlay(index, livingEnemies[0]);
    else { state.selectedCard = index; sfx.select(); }
  } else {
    resolvePlay(index, null);
  }
}

function resolvePlay(index, target) {
  const battle = state.battle;
  const def = cardDef(battle.hand[index]);
  const hpBefore = battle.player.hp;
  const enemyHpBefore = battle.enemies.reduce((s, e) => s + e.hp, 0);
  if (playCard(battle, index, target)) {
    state.selectedCard = null;
    state.hoverCard = null;
    if (def.type === 'attack') sfx.hit(); else sfx.play();
    if (battle.player.hp < hpBefore) sfx.hurt();
    if (battle.enemies.reduce((s, e) => s + e.hp, 0) < enemyHpBefore && def.type !== 'attack') sfx.burn();
    if (battle.over) setTimeout(finishBattle, 900);
  }
}

function handleAction(id, data) {
  const run = state.run;
  switch (id) {
    case 'start': case 'restart':
      ensureAudio(); sfx.bell();
      newRun(seedFromQuery());
      break;
    case 'help': state.showHelp = true; break;
    case 'closeHelp': state.showHelp = false; break;
    case 'deck': state.showDeck = true; break;
    case 'closeDeck': state.showDeck = false; break;
    case 'mute': state.muted = toggleMute(); break;
    case 'room': sfx.select(); enterRoom(data); break;
    case 'card': tryPlayCard(data); break;
    case 'enemy':
      if (state.selectedCard !== null) resolvePlay(state.selectedCard, data);
      break;
    case 'endTurn': {
      const battle = state.battle;
      if (battle.over) break;
      state.selectedCard = null;
      sfx.endTurn();
      endTurn(battle);
      sfx.draw();
      if (battle.over) setTimeout(finishBattle, 900);
      break;
    }
    case 'rewardCard': {
      run.deck.push(state.reward.cards[data]);
      banner(`📖 ${cardDef(state.reward.cards[data]).name} added`, 1300);
      sfx.play();
      afterRoom();
      break;
    }
    case 'skipReward': afterRoom(); break;
    case 'continueReward': afterRoom(); break;
    case 'rewardRelic': {
      gainRelic(data);
      if (state.reward.stage === 'relic') {
        state.reward.relicChoices = [];
        state.reward.stage = 'card';
      } else afterRoom();
      break;
    }
    case 'buyCard': {
      const item = state.shop.cards[data];
      run.gold -= item.price; item.sold = true;
      run.deck.push(item.inst);
      sfx.coin();
      break;
    }
    case 'buyRelic': {
      const item = state.shop.relics[data];
      run.gold -= item.price; item.sold = true;
      gainRelic(item.relic);
      break;
    }
    case 'buyRemove':
      openUpgrade('Choose a card to erase forever', true, (inst) => {
        run.gold -= state.shop.removePrice;
        state.shop.removed = true;
        run.deck.splice(run.deck.indexOf(inst), 1);
        banner(`🗑 ${cardDef(inst).name} erased`, 1300);
        state.screen = 'shop';
      });
      break;
    case 'leaveShop': afterRoom(); break;
    case 'restHeal': {
      const heal = Math.floor(run.maxHp * 0.3);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      banner(`✦ Healed ${heal} HP`, 1400);
      sfx.heal();
      afterRoom();
      break;
    }
    case 'restUpgrade':
      openUpgrade('Choose a card to upgrade', true, (inst) => {
        inst.upgraded = true;
        banner(`⬆ ${cardDef(inst).name}+`, 1400);
        sfx.heal();
        afterRoom();
      });
      break;
    case 'upgradeCard': state.upgradeDone(data); break;
    case 'cancelUpgrade':
      state.screen = state.shop && state.pendingRoom && state.pendingRoom.kind === 'shop' ? 'shop' : 'rest';
      break;
    case 'eventChoice':
      state.eventResult = applyEventFx(state.event.choices[data].fx);
      break;
    case 'continueEvent': afterRoom(); break;
    default: break;
  }
}

window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    state.selectedCard = null;
    state.showDeck = false;
    state.showHelp = false;
    return;
  }
  if (key === 'm') { state.muted = toggleMute(); return; }
  if (key === 'h') { state.showHelp = !state.showHelp; return; }
  if (key === 'd' && state.run) { state.showDeck = !state.showDeck; return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    handleAction('start'); return;
  }
  if (state.screen !== 'battle' || state.showDeck || state.showHelp) return;
  if (key >= '1' && key <= '9') tryPlayCard(Number(key) - 1);
  if (key === 'e' || key === 'enter') handleAction('endTurn');
});

// ---------- Screenshot staging (?shot=cover|map|reward|boss) ----------
function stageShot(kind) {
  newRun(20261213);
  const run = state.run;
  if (kind === 'map') {
    // Walk a few floors so the road behind is lit.
    let room = run.map[0][1] || run.map[0][0];
    for (let f = 0; f < 5; f++) {
      room.visited = true;
      run.currentRoom = room;
      run.floor = room.floor;
      const next = room.next.map((c) => run.map[room.floor + 1][c]);
      state.reachable = next;
      room = next[Math.floor(next.length / 2)];
    }
    run.deck.push(makeCard('pyre_lance'), makeCard('stoke', true), makeCard('cinder_fan'));
    run.relics.push('brass_lantern', 'ember_charm');
    run.gold = 164; run.hp = 58;
    state.screen = 'map';
    return;
  }
  // Rich mid-run deck for battle shots.
  run.deck = [
    makeCard('ember_strike'), makeCard('ember_strike', true), makeCard('ash_guard'),
    makeCard('brand'), makeCard('cinder_fan'), makeCard('pyre_lance'),
    makeCard('stoke'), makeCard('margin_note'), makeCard('ink_blot'),
    makeCard('lantern_swing'), makeCard('wax_seal'), makeCard('flurry_of_pages'),
    makeCard('kindle'), makeCard('ash_guard', true), makeCard('conflagration'),
  ];
  run.relics.push('brass_lantern', 'ember_charm', 'ashen_bell');
  run.gold = 212; run.hp = 68; run.floor = kind === 'boss' ? 14 : 8;
  run.currentRoom = run.map[run.floor][0];
  state.pendingRoom = run.currentRoom;
  if (kind === 'reward') {
    state.reward = {
      title: 'Elite Felled', subtitle: 'The wraith unravels into wet ribbon. Its hoard is yours.',
      gold: 58, relicChoices: [],
      cards: [makeCard('conflagration'), makeCard('pyre_lance'), makeCard('archive_heart')],
      stage: 'card',
    };
    state.screen = 'reward';
    return;
  }
  startFight(kind === 'boss' ? 'boss' : 'battle');
  state.banner = null;
  const battle = state.battle;
  if (kind === 'cover') {
    // Stage a readable mid-battle: two foes, statuses up, a fat hand.
    if (battle.enemies.length === 1) {
      const extra = startBattle(run, encounterFor(run.rng, 8, 'battle'), run.rng);
      battle.enemies.push(extra.enemies[0]);
      battle.enemies[1].slot = 1;
    }
    battle.enemies[0].burn = 4;
    battle.enemies[0].vulnerable = 2;
    battle.enemies[0].hp = Math.floor(battle.enemies[0].maxHp * 0.62);
    if (battle.enemies[1]) {
      battle.enemies[1].weak = 1;
      battle.enemies[1].block = 9;
      battle.enemies[1].hp = Math.floor(battle.enemies[1].maxHp * 0.8);
    }
    battle.player.block = 11;
    battle.player.strength = 3;
    battle.turn = 4;
    battle.energy = 3;
    battle.hand = [
      makeCard('pyre_lance'), makeCard('cinder_fan'), makeCard('stoke'),
      makeCard('ember_strike', true), makeCard('wax_seal'),
    ];
    battle.log.push('Brand sears the Margin Moth. Burn +2.');
    state.hoverCard = 0;
  }
  if (kind === 'boss') {
    battle.player.block = 8;
    battle.player.strength = 4;
    battle.turn = 3;
    battle.hand = [
      makeCard('conflagration'), makeCard('the_last_page'), makeCard('white_flame'),
      makeCard('ash_guard', true), makeCard('margin_note'),
    ];
    battle.enemies[0].burn = 6;
    battle.enemies[0].hp = 154;
    battle.log.push('The Keeper tolls his key against the flood.');
  }
}

// ---------- Main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.battle) {
    for (const f of state.battle.floaters) f.t += dt;
    state.battle.floaters = state.battle.floaters.filter((f) => f.t < 1.3);
    for (const e of state.battle.enemies) e.flash = Math.max(0, e.flash - dt * 2.4);
  }
  render(ctx, state, now);
  updateHover();
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);
