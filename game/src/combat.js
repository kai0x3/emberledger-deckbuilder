// Combat: turns, energy, intents, statuses. Pure state + a floaters log the
// renderer animates (damage numbers, banners). No drawing happens here.
import { cardCost, cardEffects, cardDef } from './cards.js';

export function startBattle(run, defs, rng) {
  const battle = {
    rng, turn: 0, over: false, won: false,
    player: {
      hp: run.hp, maxHp: run.maxHp, block: 0, strength: run.permStrength || 0,
      weak: 0, vulnerable: 0,
    },
    enemies: defs.map((def, i) => ({
      def, name: def.name, art: def.art, scale: def.scale,
      hp: rng.int(def.hp[0], def.hp[1]), maxHp: 0, block: 0,
      strength: 0, weak: 0, vulnerable: 0, burn: 0, intent: null,
      slot: i, flash: 0, dead: false, lastMove: null,
    })),
    drawPile: rng.shuffle([...run.deck]),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3,
    powers: { burnAll: 0, block: 0, energy: 0, draw: 0 },
    drawNext: 0, floaters: [], log: [],
  };
  for (const e of battle.enemies) { e.maxHp = e.hp; rollIntent(battle, e); }
  // Relic hooks that fire as the battle opens.
  if (hasRelic(run, 'brass_lantern')) battle.player.block += 6;
  if (hasRelic(run, 'ember_charm')) battle.player.strength += 1;
  if (hasRelic(run, 'ashen_bell')) for (const e of battle.enemies) e.weak += 1;
  battle.firstTurnBonus = {
    draw: hasRelic(run, 'inkwell') ? 1 : 0,
    energy: hasRelic(run, 'soul_wick') ? 1 : 0,
  };
  battle.run = run;
  beginPlayerTurn(battle, true);
  return battle;
}

export const hasRelic = (run, id) => run.relics.includes(id);

export function rollIntent(battle, enemy) {
  const moves = enemy.def.moves.filter((m) => m !== enemy.lastMove || enemy.def.moves.length === 1);
  const move = battle.rng.weighted(moves.map((m) => [m, m.w || 1]));
  enemy.intent = { ...move };
  enemy.lastMove = move;
}

export function beginPlayerTurn(battle, first = false) {
  battle.turn++;
  const p = battle.player;
  if (!first) {
    p.block = hasRelic(battle.run, 'paper_shield') ? Math.floor(p.block / 2) : 0;
  }
  battle.energy = battle.maxEnergy + battle.powers.energy +
    (first ? battle.firstTurnBonus.energy : 0);
  if (battle.powers.block) gainBlock(battle, battle.powers.block);
  if (battle.powers.burnAll) {
    for (const e of living(battle)) { e.burn += battle.powers.burnAll; floater(battle, e, `Burn +${battle.powers.burnAll}`, '#ff9a3c'); }
  }
  const drawCount = 5 + battle.powers.draw + battle.drawNext +
    (first ? battle.firstTurnBonus.draw : 0);
  battle.drawNext = 0;
  drawCards(battle, drawCount);
}

export function drawCards(battle, n) {
  for (let i = 0; i < n; i++) {
    if (battle.hand.length >= 10) return;
    if (!battle.drawPile.length) {
      if (!battle.discard.length) return;
      battle.drawPile = battle.rng.shuffle(battle.discard);
      battle.discard = [];
    }
    battle.hand.push(battle.drawPile.pop());
  }
}

export const living = (battle) => battle.enemies.filter((e) => !e.dead);

export function floater(battle, who, text, color) {
  battle.floaters.push({ who, text, color, t: 0, dx: (battle.floaters.length % 5 - 2) * 14 });
}

function gainBlock(battle, n) {
  battle.player.block += n;
  floater(battle, 'player', `+${n} Block`, '#8fd0ff');
}

// Damage to an enemy, through Vulnerable and Block. Returns HP actually lost.
export function hurtEnemy(battle, enemy, raw) {
  let dmg = raw;
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = 1;
  floater(battle, enemy, blocked && !dmg ? 'Blocked' : `-${dmg}`, dmg ? '#ffd34c' : '#aab4c8');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    floater(battle, enemy, 'SLAIN', '#ff7a5c');
    battle.log.push(`${enemy.name} is slain.`);
  }
  return dmg;
}

// Damage to the player, through Weak (on attacker), Vulnerable, and Block.
export function hurtPlayer(battle, raw, attacker) {
  let dmg = raw + (attacker ? attacker.strength : 0);
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (battle.player.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(battle.player.block, dmg);
  battle.player.block -= blocked;
  dmg -= blocked;
  battle.player.hp -= dmg;
  floater(battle, 'player', blocked && !dmg ? 'Blocked' : `-${dmg}`, dmg ? '#ff6a5c' : '#aab4c8');
  return dmg;
}

export function canPlay(battle, inst) {
  return !battle.over && cardCost(inst) <= battle.energy;
}

// Play hand[index] at target enemy (or null). Returns true if it resolved.
export function playCard(battle, index, target) {
  const inst = battle.hand[index];
  if (!inst || !canPlay(battle, inst)) return false;
  const def = cardDef(inst);
  if (def.target === 'enemy' && (!target || target.dead)) return false;
  battle.hand.splice(index, 1);
  battle.energy -= cardCost(inst);
  let killed = false;
  const before = living(battle).length;
  for (const fx of cardEffects(inst)) {
    applyEffect(battle, fx, target);
  }
  killed = living(battle).length < before;
  for (const fx of cardEffects(inst)) {
    if (fx.k === 'energyOnKill' && killed) battle.energy += fx.n;
    if (fx.k === 'drawOnKill' && killed) drawCards(battle, fx.n);
  }
  if (def.exhaust || def.type === 'power') battle.exhaust.push(inst);
  else battle.discard.push(inst);
  battle.log.push(`Played ${def.name}.`);
  checkEnd(battle);
  return true;
}

function applyEffect(battle, fx, target) {
  const p = battle.player;
  const str = p.strength;
  switch (fx.k) {
    case 'damage':
      for (let h = 0; h < (fx.hits || 1); h++) if (!target.dead) hurtEnemy(battle, target, fx.n + str);
      break;
    case 'damageAll':
      for (let h = 0; h < (fx.hits || 1); h++)
        for (const e of living(battle)) hurtEnemy(battle, e, fx.n + str);
      break;
    case 'damagePerBurn':
      hurtEnemy(battle, target, fx.n + str + fx.per * target.burn);
      break;
    case 'damageEqualBlock':
      hurtEnemy(battle, target, p.block + str);
      break;
    case 'block': gainBlock(battle, fx.n); break;
    case 'blockPerHand': gainBlock(battle, fx.n * battle.hand.length); break;
    case 'draw': drawCards(battle, fx.n); break;
    case 'drawNext': battle.drawNext += fx.n; break;
    case 'energy': battle.energy += fx.n; break;
    case 'strength': p.strength += fx.n; floater(battle, 'player', `+${fx.n} Strength`, '#ffb35c'); break;
    case 'heal':
      p.hp = Math.min(p.maxHp, p.hp + fx.n);
      floater(battle, 'player', `+${fx.n} HP`, '#8fe08f');
      break;
    case 'loseHp': p.hp -= fx.n; floater(battle, 'player', `-${fx.n} HP`, '#ff6a5c'); break;
    case 'vulnerable': target.vulnerable += fx.n; floater(battle, target, `Vuln +${fx.n}`, '#d88fff'); break;
    case 'weak': target.weak += fx.n; floater(battle, target, `Weak +${fx.n}`, '#9fd8c9'); break;
    case 'burn': target.burn += fx.n; floater(battle, target, `Burn +${fx.n}`, '#ff9a3c'); break;
    case 'vulnerableAll': for (const e of living(battle)) { e.vulnerable += fx.n; floater(battle, e, `Vuln +${fx.n}`, '#d88fff'); } break;
    case 'weakAll': for (const e of living(battle)) { e.weak += fx.n; floater(battle, e, `Weak +${fx.n}`, '#9fd8c9'); } break;
    case 'burnAll': for (const e of living(battle)) { e.burn += fx.n; floater(battle, e, `Burn +${fx.n}`, '#ff9a3c'); } break;
    case 'weakRandom': {
      const pool = living(battle);
      if (pool.length) { const e = battle.rng.pick(pool); e.weak += fx.n; floater(battle, e, `Weak +${fx.n}`, '#9fd8c9'); }
      break;
    }
    case 'powerBurnAll': battle.powers.burnAll += fx.n; break;
    case 'powerBlock': battle.powers.block += fx.n; break;
    case 'powerEnergy': battle.powers.energy += fx.n; break;
    case 'powerDraw': battle.powers.draw += fx.n; break;
    default: break; // energyOnKill / drawOnKill resolve after the card
  }
}

// End the player's turn: discard hand, enemies act on their intents, tick statuses.
export function endTurn(battle) {
  if (battle.over) return;
  battle.discard.push(...battle.hand);
  battle.hand = [];
  for (const enemy of living(battle)) {
    // Burn ticks before the enemy acts.
    if (enemy.burn > 0) {
      const tick = enemy.burn + (hasRelic(battle.run, 'cinder_ring') ? 1 : 0);
      enemy.hp -= tick;
      enemy.burn = Math.max(0, enemy.burn - 1);
      enemy.flash = 1;
      floater(battle, enemy, `Burn -${tick}`, '#ff9a3c');
      if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; floater(battle, enemy, 'SLAIN', '#ff7a5c'); continue; }
    }
    enemy.block = 0;
    const intent = enemy.intent;
    if (intent.kind === 'attack') hurtPlayer(battle, intent.n, enemy);
    else if (intent.kind === 'attackMulti') {
      for (let h = 0; h < intent.hits; h++) hurtPlayer(battle, intent.n, enemy);
    } else if (intent.kind === 'attackDebuff') {
      hurtPlayer(battle, intent.n, enemy);
      battle.player[intent.status] += 1;
      floater(battle, 'player', `+1 ${intent.status}`, '#d88fff');
    } else if (intent.kind === 'block') {
      enemy.block += intent.n;
      floater(battle, enemy, `+${intent.n} Block`, '#8fd0ff');
    } else if (intent.kind === 'buff') {
      enemy.strength += intent.n;
      floater(battle, enemy, `+${intent.n} Strength`, '#ffb35c');
    } else if (intent.kind === 'debuff') {
      battle.player[intent.status] += intent.n;
      floater(battle, 'player', `+${intent.n} ${intent.status}`, '#d88fff');
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    rollIntent(battle, enemy);
    if (battle.player.hp <= 0) break;
  }
  if (battle.player.weak > 0) battle.player.weak--;
  if (battle.player.vulnerable > 0) battle.player.vulnerable--;
  checkEnd(battle);
  if (!battle.over) beginPlayerTurn(battle);
}

function checkEnd(battle) {
  if (living(battle).length === 0) { battle.over = true; battle.won = true; }
  else if (battle.player.hp <= 0) { battle.over = true; battle.won = false; battle.player.hp = 0; }
  if (battle.over) battle.run.hp = battle.player.hp;
}
