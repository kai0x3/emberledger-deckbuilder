// Rendering: every screen of the ascent, drawn on one 1280x720 canvas.
// Each frame rebuilds state.ui, the list of clickable regions main.js hit-tests.
import { drawBackdrop, drawKeeper, drawEnemy, drawCardArt, drawLantern, roundRect } from './art.js';
import { cardDef, cardName, cardCost, cardText, RARITY_COLORS, TYPE_COLORS } from './cards.js';
import { intentLabel } from './enemies.js';
import { ROOM_INFO } from './map.js';
import { RELIC_BY_ID } from './content.js';

export const W = 1280, H = 720;
const SERIF = 'Georgia, "Times New Roman", serif';

export function render(ctx, state, t) {
  state.ui = [];
  drawBackdrop(ctx, W, H, state.run ? state.run.floor : 0, t);
  if (state.screen === 'title') drawTitle(ctx, state, t);
  else if (state.screen === 'map') { drawHud(ctx, state); drawMap(ctx, state, t); }
  else if (state.screen === 'battle') { drawBattle(ctx, state, t); drawHud(ctx, state); }
  else if (state.screen === 'reward') { drawHud(ctx, state); drawReward(ctx, state, t); }
  else if (state.screen === 'shop') { drawHud(ctx, state); drawShop(ctx, state, t); }
  else if (state.screen === 'rest') { drawHud(ctx, state); drawRest(ctx, state, t); }
  else if (state.screen === 'event') { drawHud(ctx, state); drawEvent(ctx, state, t); }
  else if (state.screen === 'upgrade') { drawHud(ctx, state); drawUpgrade(ctx, state, t); }
  else if (state.screen === 'over') drawOver(ctx, state, t);
  if (state.showDeck) drawDeckOverlay(ctx, state, t);
  if (state.showHelp) drawHelp(ctx, state);
  if (state.banner && t < state.banner.until) drawBanner(ctx, state, t);
}

function region(state, id, x, y, w, h, data = null) {
  state.ui.push({ id, x, y, w, h, data });
}

function text(ctx, str, x, y, size, color = '#e8dcc0', align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${SERIF}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color) {
  ctx.font = `${size}px ${SERIF}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, 'center', 'normal'));
  return lines.length;
}

function panel(ctx, x, y, w, h, fill = 'rgba(20,16,32,0.92)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.45)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
}

function button(ctx, state, id, x, y, w, h, label, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w &&
    state.mouse.y >= y && state.mouse.y <= y + h;
  const disabled = opts.disabled;
  ctx.fillStyle = disabled ? 'rgba(60,54,70,0.9)'
    : hover ? (opts.fillHover || '#8a4a26') : (opts.fill || '#5c3420');
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = disabled ? 'rgba(150,140,130,0.4)' : '#e8b64c';
  ctx.lineWidth = hover && !disabled ? 3 : 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 21,
    disabled ? '#8a8278' : '#ffe9c4');
  if (!disabled) region(state, id, x, y, w, h, opts.data);
  return hover;
}

// ---------- HUD ----------
function drawHud(ctx, state) {
  const run = state.run;
  ctx.fillStyle = 'rgba(10,8,18,0.82)';
  ctx.fillRect(0, 0, W, 54);
  ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(W, 54); ctx.stroke();
  // HP heart + bar
  text(ctx, '♥', 34, 28, 26, '#ff6a5c');
  text(ctx, `${Math.max(0, run.hp)} / ${run.maxHp}`, 58, 28, 20, '#ffd9d2', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, 158, 19, 150, 16, 8); ctx.fill();
  ctx.fillStyle = run.hp / run.maxHp > 0.35 ? '#c8402e' : '#ff5a4c';
  roundRect(ctx, 158, 19, 150 * Math.max(0, run.hp / run.maxHp), 16, 8); ctx.fill();
  text(ctx, `◉ ${run.gold}`, 352, 28, 20, '#e8d44c', 'left');
  text(ctx, `Floor ${Math.min(run.floor + 1, 15)} / 15`, 470, 28, 19, '#c8bfa8', 'left');
  // Relics
  run.relics.forEach((id, i) => {
    const x = 640 + i * 40;
    ctx.fillStyle = 'rgba(232,182,76,0.16)';
    ctx.beginPath(); ctx.arc(x, 27, 17, 0, Math.PI * 2); ctx.fill();
    text(ctx, RELIC_BY_ID[id].icon, x, 28, 19);
    region(state, 'relic', x - 17, 10, 34, 34, id);
  });
  if (state.hoverRelic) {
    const relic = RELIC_BY_ID[state.hoverRelic];
    panel(ctx, 600, 62, 380, 76);
    text(ctx, relic.name, 790, 84, 19, '#e8b64c');
    wrapText(ctx, relic.text, 790, 112, 350, 20, 15, '#e8dcc0');
  }
  button(ctx, state, 'deck', 1086, 9, 84, 36, `Deck ${run.deck.length}`, { size: 16, fill: '#2c3852', fillHover: '#3a4a6b' });
  button(ctx, state, 'help', 1180, 9, 40, 36, '?', { size: 18, fill: '#2c3852', fillHover: '#3a4a6b' });
  button(ctx, state, 'mute', 1228, 9, 40, 36, state.muted ? '✕' : '♪', { size: 17, fill: '#2c3852', fillHover: '#3a4a6b' });
}

// ---------- Title ----------
function drawTitle(ctx, state, t) {
  // The tower
  ctx.fillStyle = 'rgba(13,11,24,0.92)';
  ctx.beginPath();
  ctx.moveTo(520, 720); ctx.lineTo(560, 210); ctx.lineTo(720, 210); ctx.lineTo(760, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d0b18';
  ctx.beginPath();
  ctx.moveTo(548, 212); ctx.lineTo(640, 108); ctx.lineTo(732, 212);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const y = 250 + i * 52;
    const lit = (i * 7 + Math.floor(t / 1400)) % 5 !== 0;
    ctx.fillStyle = lit ? 'rgba(255,190,90,0.9)' : 'rgba(90,110,140,0.5)';
    const wx = 640 + ((i % 3) - 1) * 52;
    ctx.beginPath();
    ctx.moveTo(wx - 13, y + 26); ctx.lineTo(wx - 13, y);
    ctx.arc(wx, y, 13, Math.PI, 0);
    ctx.lineTo(wx + 13, y + 26); ctx.closePath(); ctx.fill();
  }
  drawLantern(ctx, 640, 150, 1.5, t);
  drawKeeper(ctx, 300, 640, 1.25, t, false);
  // Title block
  ctx.shadowColor = 'rgba(255,150,50,0.65)'; ctx.shadowBlur = 34;
  text(ctx, 'EMBERLEDGER', 640, 300, 92, '#ffe9c4');
  ctx.shadowBlur = 0;
  text(ctx, '— The Ashen Ascent —', 640, 362, 30, '#e8b64c', 'center', 'italic');
  wrapText(ctx,
    'The flood took the lighthouse-archive floor by floor. You are its last keeper. ' +
    'Tear pages from the burning ledger, read the ink-wraiths\' intents, and climb ' +
    'fifteen floors to face the keeper who drowned before you.',
    640, 414, 640, 27, 19, '#d8cdb2');
  button(ctx, state, 'start', 500, 512, 280, 62, 'Begin the Ascent', { size: 25 });
  button(ctx, state, 'help', 500, 588, 280, 46, 'How to Play', { size: 19, fill: '#2c3852', fillHover: '#3a4a6b' });
  text(ctx, 'Keyboard + mouse · Every run is seeded · Offline', 640, 676, 15, '#8a8278', 'center', 'normal');
}

// ---------- Map ----------
function drawMap(ctx, state, t) {
  const run = state.run;
  text(ctx, 'The Ascent', 640, 84, 34, '#ffe9c4');
  text(ctx, 'Choose your road upward. Elites guard relics; hearths mend and sharpen.', 640, 112, 16, '#a89a80', 'center', 'normal');
  const rows = run.map;
  // Paths
  for (const row of rows) {
    for (const room of row) {
      for (const nextCol of room.next) {
        const above = rows[room.floor + 1][nextCol];
        const reachable = state.reachable.includes(above);
        ctx.strokeStyle = room.visited && above.visited ? 'rgba(232,182,76,0.75)'
          : reachable && room === run.currentRoom ? 'rgba(255,217,138,0.95)'
          : 'rgba(160,150,180,0.30)';
        ctx.lineWidth = reachable && room === run.currentRoom ? 4 : 2.5;
        ctx.setLineDash(room.visited ? [] : [7, 7]);
        ctx.beginPath();
        ctx.moveTo(room.x, room.y);
        ctx.quadraticCurveTo((room.x + above.x) / 2, (room.y + above.y) / 2 - 8, above.x, above.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const row of rows) {
    for (const room of row) {
      const info = ROOM_INFO[room.kind];
      const reachable = state.reachable.includes(room);
      const isCurrent = room === run.currentRoom;
      const r = room.kind === 'boss' ? 25 : 16.5;
      if (reachable) {
        const pulse = 1 + Math.sin(t / 240) * 0.12;
        ctx.fillStyle = 'rgba(255,200,100,0.28)';
        ctx.beginPath(); ctx.arc(room.x, room.y, r * 1.55 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = room.visited ? 'rgba(52,44,66,0.95)' : 'rgba(26,21,40,0.97)';
      ctx.beginPath(); ctx.arc(room.x, room.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isCurrent ? '#ffd98a' : reachable ? '#ffe9c4' : info.color;
      ctx.lineWidth = isCurrent || reachable ? 3.5 : 2;
      ctx.beginPath(); ctx.arc(room.x, room.y, r, 0, Math.PI * 2); ctx.stroke();
      text(ctx, info.icon, room.x, room.y + 1, room.kind === 'boss' ? 26 : 17,
        room.visited && !isCurrent ? '#6a6076' : info.color);
      if (reachable) {
        region(state, 'room', room.x - r - 6, room.y - r - 6, (r + 6) * 2, (r + 6) * 2, room);
        if (state.mouse.x >= room.x - r - 6 && state.mouse.x <= room.x + r + 6 &&
            state.mouse.y >= room.y - r - 6 && state.mouse.y <= room.y + r + 6) {
          panel(ctx, room.x - 95, room.y - r - 62, 190, 44);
          text(ctx, info.name, room.x, room.y - r - 40, 18, '#ffe9c4');
        }
      }
    }
  }
  // Legend
  let lx = 52;
  for (const kind of ['battle', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss']) {
    const info = ROOM_INFO[kind];
    text(ctx, info.icon, lx, 692, 19, info.color);
    text(ctx, info.name, lx + 16, 692, 14, '#a89a80', 'left', 'normal');
    lx += 26 + info.name.length * 8.4;
  }
}

// ---------- Battle ----------
export function enemyPositions(battle) {
  const n = battle.enemies.length;
  const baseY = 468;
  if (n === 1) return [{ x: 905, y: baseY }];
  if (n === 2) return [{ x: 800, y: baseY }, { x: 1065, y: baseY }];
  return [{ x: 720, y: baseY }, { x: 925, y: baseY }, { x: 1120, y: baseY }];
}

export function cardLayout(battle, state) {
  const n = battle.hand.length;
  const w = 148, h = 208;
  const spread = Math.min(118, n > 1 ? 760 / n : 118);
  const startX = 640 - ((n - 1) * spread) / 2;
  return battle.hand.map((inst, i) => {
    const center = startX + i * spread;
    const lift = state.hoverCard === i || state.selectedCard === i ? 44 : 0;
    const arc = Math.abs(i - (n - 1) / 2) * 7;
    return { inst, i, x: center - w / 2, y: 706 - h + arc - lift, w, h, rot: (i - (n - 1) / 2) * 0.028 };
  });
}

function drawBattle(ctx, state, t) {
  const battle = state.battle;
  const p = battle.player;
  // Keeper
  drawKeeper(ctx, 270, 468, 1.18, t, battle.playerFlash > 0);
  drawFighterPlate(ctx, 270, 486, p.hp, p.maxHp, p.block,
    statusChips(p), 'You, the Keeper');
  region(state, 'player', 180, 250, 180, 230);
  // Enemies
  const positions = enemyPositions(battle);
  battle.enemies.forEach((enemy, i) => {
    const pos = positions[i];
    if (enemy.dead) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.translate(pos.x, pos.y + 8);
      ctx.scale(1, 0.32);
      ctx.translate(-pos.x, -pos.y);
      drawEnemy(ctx, enemy, pos.x, pos.y, t);
      ctx.restore();
      text(ctx, '✕', pos.x, pos.y - 60, 34, 'rgba(255,120,90,0.8)');
      return;
    }
    const targeted = state.selectedCard !== null &&
      state.mouse.x >= pos.x - 95 && state.mouse.x <= pos.x + 95 &&
      state.mouse.y >= pos.y - 300 && state.mouse.y <= pos.y + 10;
    if (targeted) {
      ctx.strokeStyle = 'rgba(255,90,70,0.9)'; ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      roundRect(ctx, pos.x - 92, pos.y - 308 * enemy.scale, 184, 318 * enemy.scale, 18);
      ctx.stroke(); ctx.setLineDash([]);
    }
    drawEnemy(ctx, enemy, pos.x, pos.y, t);
    drawIntent(ctx, enemy, pos.x, Math.max(96, pos.y - 268 * enemy.scale - 34), t);
    drawFighterPlate(ctx, pos.x, pos.y + 18, enemy.hp, enemy.maxHp, enemy.block,
      statusChips(enemy), enemy.name);
    region(state, 'enemy', pos.x - 95, pos.y - 310 * enemy.scale, 190, 330 * enemy.scale, enemy);
  });
  // Turn + log line
  text(ctx, `Turn ${battle.turn}`, 640, 84, 20, '#a89a80');
  if (battle.log.length) {
    text(ctx, battle.log[battle.log.length - 1], 640, 112, 16, '#8a8278', 'center', 'normal');
  }
  // Energy orb
  const ex = 128, ey = 612;
  const eg = ctx.createRadialGradient(ex - 12, ey - 14, 6, ex, ey, 52);
  eg.addColorStop(0, '#ffe9a8'); eg.addColorStop(0.55, '#ff9a3c'); eg.addColorStop(1, '#a83c14');
  ctx.fillStyle = eg;
  ctx.shadowColor = 'rgba(255,150,50,0.8)'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.arc(ex, ey, 46, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#5c2e14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ex, ey, 46, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${battle.energy}`, ex, ey - 8, 40, '#fff6e0');
  text(ctx, `/ ${battle.maxEnergy + battle.powers.energy} ENERGY`, ex, ey + 24, 12, '#ffe9c4');
  // Piles
  drawPile(ctx, state, 'drawPile', 52, 452, battle.drawPile.length, 'Draw');
  drawPile(ctx, state, 'discardPile', 1152, 452, battle.discard.length, 'Discard');
  // End turn
  button(ctx, state, 'endTurn', 1078, 596, 168, 58, 'End Turn ⏎',
    { size: 22, disabled: battle.over });
  if (state.selectedCard !== null) {
    text(ctx, 'Choose a target — Esc to cancel', 640, 470, 19, '#ffd98a');
  }
  // Hand
  const layout = cardLayout(battle, state);
  // Draw non-hovered first so the hovered card sits on top.
  const order = [...layout].sort((a, b) =>
    (a.i === state.hoverCard || a.i === state.selectedCard ? 1 : 0) -
    (b.i === state.hoverCard || b.i === state.selectedCard ? 1 : 0));
  for (const slot of order) {
    const playable = cardCost(slot.inst) <= battle.energy && !battle.over;
    drawCard(ctx, slot.inst, slot.x, slot.y, slot.w, slot.h, t, {
      rot: slot.rot, dim: !playable,
      highlight: state.selectedCard === slot.i,
      keyHint: slot.i + 1,
    });
    region(state, 'card', slot.x, slot.y, slot.w, slot.h, slot.i);
  }
  // Floaters
  for (const f of battle.floaters) {
    const pos = f.who === 'player' ? { x: 270, y: 300 }
      : positions[battle.enemies.indexOf(f.who)] || { x: 900, y: 300 };
    const rise = f.t * 62;
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.25);
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 6;
    text(ctx, f.text, pos.x + f.dx, pos.y - 40 - rise, 27, f.color);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}

function statusChips(fighter) {
  const chips = [];
  if (fighter.strength) chips.push([`Str ${fighter.strength}`, '#ffb35c']);
  if (fighter.weak) chips.push([`Weak ${fighter.weak}`, '#9fd8c9']);
  if (fighter.vulnerable) chips.push([`Vuln ${fighter.vulnerable}`, '#d88fff']);
  if (fighter.burn) chips.push([`Burn ${fighter.burn}`, '#ff9a3c']);
  return chips;
}

function drawFighterPlate(ctx, cx, y, hp, maxHp, block, chips, name) {
  const w = 190;
  text(ctx, name, cx, y, 17, '#e8dcc0');
  ctx.fillStyle = 'rgba(8,6,14,0.85)';
  roundRect(ctx, cx - w / 2, y + 14, w, 20, 9); ctx.fill();
  ctx.fillStyle = hp / maxHp > 0.35 ? '#c8402e' : '#ff5a4c';
  if (hp > 0) { roundRect(ctx, cx - w / 2 + 2, y + 16, (w - 4) * Math.max(0, hp / maxHp), 16, 7); ctx.fill(); }
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, cx, y + 25, 15, '#fff2e0');
  if (block > 0) {
    ctx.fillStyle = '#2e6f8e';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 4, y + 6);
    ctx.lineTo(cx - w / 2 + 22, y + 6);
    ctx.quadraticCurveTo(cx - w / 2 + 22, y + 32, cx - w / 2 + 9, y + 44);
    ctx.quadraticCurveTo(cx - w / 2 - 4, y + 32, cx - w / 2 - 4, y + 6);
    ctx.fill();
    ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${block}`, cx - w / 2 + 9, y + 24, 16, '#eaf6ff');
  }
  let chipX = cx - (chips.length * 74) / 2;
  for (const [label, color] of chips) {
    ctx.fillStyle = 'rgba(10,8,18,0.85)';
    roundRect(ctx, chipX, y + 42, 70, 22, 10); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5;
    roundRect(ctx, chipX, y + 42, 70, 22, 10); ctx.stroke();
    text(ctx, label, chipX + 35, y + 54, 13, color);
    chipX += 74;
  }
}

function drawIntent(ctx, enemy, cx, y, t) {
  const intent = enemy.intent;
  const label = intentLabel(intent, enemy);
  const icon = intent.kind.startsWith('attack') ? '⚔'
    : intent.kind === 'block' ? '🛡'
    : intent.kind === 'buff' ? '⬆' : '⬇';
  const bob = Math.sin(t / 300 + enemy.slot * 2) * 3;
  const w = Math.max(86, label.length * 11 + 52);
  ctx.fillStyle = intent.kind.startsWith('attack') ? 'rgba(92,30,22,0.94)' : 'rgba(30,42,66,0.94)';
  roundRect(ctx, cx - w / 2, y + bob - 21, w, 42, 20); ctx.fill();
  ctx.strokeStyle = intent.kind.startsWith('attack') ? '#ff8a6a' : '#8fd0ff';
  ctx.lineWidth = 2;
  roundRect(ctx, cx - w / 2, y + bob - 21, w, 42, 20); ctx.stroke();
  text(ctx, `${icon} ${label}`, cx, y + bob + 1, 20, '#fff2e0');
  text(ctx, 'INTENT', cx, y + bob - 34, 11, 'rgba(232,220,192,0.75)');
}

function drawPile(ctx, state, id, x, y, count, label) {
  ctx.fillStyle = '#241c38';
  roundRect(ctx, x, y, 76, 104, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.6)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, 76, 104, 9); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,182,76,0.35)';
  roundRect(ctx, x + 8, y + 8, 60, 88, 7); ctx.stroke();
  text(ctx, '✦', x + 38, y + 40, 26, '#e8b64c');
  text(ctx, `${count}`, x + 38, y + 72, 22, '#ffe9c4');
  text(ctx, label, x + 38, y + 122, 14, '#a89a80');
  region(state, id, x, y, 76, 104);
}

// ---------- Cards ----------
export function drawCard(ctx, inst, x, y, w, h, t, opts = {}) {
  const def = cardDef(inst);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(opts.rot || 0);
  ctx.translate(-w / 2, -h / 2);
  if (opts.dim) ctx.globalAlpha = 0.55;
  // Body: parchment page with type-tinted frame
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f0e4c8'); g.addColorStop(1, '#d8c8a4');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  roundRect(ctx, 0, 0, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.highlight ? '#ffd34c' : TYPE_COLORS[def.type];
  ctx.lineWidth = opts.highlight ? 5 : 4;
  roundRect(ctx, 1, 1, w - 2, h - 2, 12); ctx.stroke();
  // Name banner
  ctx.fillStyle = TYPE_COLORS[def.type];
  roundRect(ctx, 5, 5, w - 10, 34, 9); ctx.fill();
  const nameSize = cardName(inst).length > 15 ? 14.5 : 16.5;
  text(ctx, cardName(inst), w / 2 + 8, 23, nameSize, '#fff6e0');
  // Cost orb
  const cg = ctx.createRadialGradient(14, 12, 3, 20, 20, 24);
  cg.addColorStop(0, '#ffe9a8'); cg.addColorStop(1, '#c86a1e');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(20, 20, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5c2e14'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(20, 20, 17, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${cardCost(inst)}`, 20, 21, 21, '#fff6e0');
  // Art window
  drawCardArt(ctx, def, 10, 46, w - 20, h * 0.36, t);
  // Type + rarity ribbon
  text(ctx, `${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}`, w / 2, 46 + h * 0.36 + 15,
    11.5, RARITY_COLORS[def.rarity] === '#c8bfa8' ? '#7a6c50' : '#8a6a1e');
  // Rules text
  wrapText(ctx, cardText(inst), w / 2, 46 + h * 0.36 + 38, w - 22, 19, 14.5, '#3a2c1c');
  if (opts.keyHint) {
    ctx.fillStyle = 'rgba(20,16,32,0.85)';
    ctx.beginPath(); ctx.arc(w - 16, h - 16, 12, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${opts.keyHint}`, w - 16, h - 15, 13, '#ffd98a');
  }
  if (opts.price !== undefined) {
    ctx.fillStyle = 'rgba(20,16,32,0.92)';
    roundRect(ctx, w / 2 - 42, h - 4, 84, 30, 10); ctx.fill();
    text(ctx, `◉ ${opts.price}`, w / 2, h + 12, 17, opts.affordable ? '#e8d44c' : '#ff8a6a');
  }
  ctx.restore();
}

// ---------- Reward / shop / rest / event ----------
function drawReward(ctx, state, t) {
  const reward = state.reward;
  panel(ctx, 190, 96, 900, 540);
  text(ctx, reward.title, 640, 150, 38, '#ffe9c4');
  text(ctx, reward.subtitle, 640, 192, 18, '#a89a80', 'center', 'normal');
  if (reward.gold) text(ctx, `+${reward.gold} gold gathered from the flood`, 640, 226, 19, '#e8d44c');
  if (reward.relicChoices && reward.relicChoices.length) {
    text(ctx, 'Choose a relic:', 640, 262, 20, '#e8b64c');
    reward.relicChoices.forEach((relic, i) => {
      const x = 640 + (i - (reward.relicChoices.length - 1) / 2) * 270;
      const hover = Math.abs(state.mouse.x - x) < 120 && Math.abs(state.mouse.y - 350) < 62;
      ctx.fillStyle = hover ? 'rgba(92,52,32,0.95)' : 'rgba(36,28,56,0.95)';
      roundRect(ctx, x - 122, 288, 244, 124, 14); ctx.fill();
      ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = hover ? 3 : 2;
      roundRect(ctx, x - 122, 288, 244, 124, 14); ctx.stroke();
      text(ctx, relic.icon, x, 322, 36);
      text(ctx, relic.name, x, 356, 19, '#ffe9c4');
      wrapText(ctx, relic.text, x, 384, 220, 18, 14, '#c8bfa8');
      region(state, 'rewardRelic', x - 122, 288, 244, 124, relic);
    });
  } else if (reward.cards && reward.cards.length) {
    text(ctx, 'Add a page to your ledger:', 640, 268, 20, '#e8b64c');
    const n = reward.cards.length;
    reward.cards.forEach((inst, i) => {
      const x = 640 + (i - (n - 1) / 2) * 196 - 82;
      const hover = state.mouse.x >= x && state.mouse.x <= x + 164 &&
        state.mouse.y >= 300 && state.mouse.y <= 530;
      drawCard(ctx, inst, x, hover ? 286 : 300, 164, 230, t, { highlight: hover });
      region(state, 'rewardCard', x, 286, 164, 244, i);
    });
    button(ctx, state, 'skipReward', 560, 556, 160, 48, 'Skip', { size: 19, fill: '#2c3852', fillHover: '#3a4a6b' });
  } else {
    button(ctx, state, 'continueReward', 540, 470, 200, 56, 'Climb On', { size: 22 });
  }
}

function drawShop(ctx, state, t) {
  const shop = state.shop;
  panel(ctx, 120, 84, 1040, 566);
  text(ctx, 'The Drowned Pedlar', 640, 132, 36, '#ffe9c4');
  text(ctx, '"Pages, relics, and one careful erasure. Gold only — the flood takes the rest."', 640, 168, 17, '#a89a80', 'center', 'italic');
  shop.cards.forEach((item, i) => {
    const x = 196 + i * 196;
    if (item.sold) {
      ctx.fillStyle = 'rgba(40,34,54,0.8)';
      roundRect(ctx, x, 210, 164, 230, 12); ctx.fill();
      text(ctx, 'SOLD', x + 82, 325, 24, '#6a6076');
    } else {
      const affordable = state.run.gold >= item.price;
      drawCard(ctx, item.inst, x, 210, 164, 230, t,
        { price: item.price, affordable, dim: !affordable });
      if (affordable) region(state, 'buyCard', x, 210, 164, 262, i);
    }
  });
  shop.relics.forEach((item, i) => {
    const x = 300 + i * 340;
    const affordable = state.run.gold >= item.price && !item.sold;
    ctx.fillStyle = item.sold ? 'rgba(40,34,54,0.8)' : 'rgba(36,28,56,0.95)';
    roundRect(ctx, x - 150, 492, 300, 84, 14); ctx.fill();
    ctx.strokeStyle = affordable ? '#e8b64c' : 'rgba(150,140,130,0.4)'; ctx.lineWidth = 2;
    roundRect(ctx, x - 150, 492, 300, 84, 14); ctx.stroke();
    if (item.sold) text(ctx, 'SOLD', x, 535, 22, '#6a6076');
    else {
      text(ctx, `${item.relic.icon} ${item.relic.name}`, x, 518, 19, '#ffe9c4');
      wrapText(ctx, item.relic.text, x, 544, 280, 17, 13.5, '#c8bfa8');
      text(ctx, `◉ ${item.price}`, x + 118, 512, 16, affordable ? '#e8d44c' : '#ff8a6a');
      if (affordable) region(state, 'buyRelic', x - 150, 492, 300, 84, i);
    }
  });
  const removeAffordable = state.run.gold >= shop.removePrice && !shop.removed;
  button(ctx, state, 'buyRemove', 880, 492, 220, 84,
    shop.removed ? 'Erasure used' : `Erase a card ◉ ${shop.removePrice}`,
    { size: 17, disabled: !removeAffordable, fill: '#2c3852', fillHover: '#3a4a6b' });
  button(ctx, state, 'leaveShop', 560, 600, 160, 42, 'Leave', { size: 18 });
}

function drawRest(ctx, state, t) {
  panel(ctx, 290, 110, 700, 470);
  drawLantern(ctx, 640, 240, 1.7, t);
  text(ctx, 'A Hearth Above the Waterline', 640, 356, 34, '#ffe9c4');
  wrapText(ctx, 'Dry stone, a real fire, and a moment where nothing is trying to read you. Choose one.',
    640, 398, 560, 24, 17, '#c8bfa8');
  const heal = Math.floor(state.run.maxHp * 0.3);
  button(ctx, state, 'restHeal', 370, 470, 250, 64, `Rest — heal ${heal} HP`, { size: 20 });
  button(ctx, state, 'restUpgrade', 660, 470, 250, 64, 'Sharpen — upgrade a card',
    { size: 18, fill: '#2c3852', fillHover: '#3a4a6b' });
}

function drawEvent(ctx, state, t) {
  const event = state.event;
  panel(ctx, 240, 100, 800, 520);
  text(ctx, '?', 640, 158, 44, '#b48fd8');
  text(ctx, event.title, 640, 212, 36, '#ffe9c4');
  wrapText(ctx, event.text, 640, 268, 640, 27, 19, '#d8cdb2');
  if (state.eventResult) {
    wrapText(ctx, state.eventResult, 640, 380, 620, 26, 19, '#ffd98a');
    button(ctx, state, 'continueEvent', 540, 500, 200, 56, 'Climb On', { size: 22 });
    return;
  }
  event.choices.forEach((choice, i) => {
    const y = 352 + i * 82;
    const hover = state.mouse.x >= 360 && state.mouse.x <= 920 &&
      state.mouse.y >= y && state.mouse.y <= y + 68;
    ctx.fillStyle = hover ? 'rgba(92,52,32,0.95)' : 'rgba(36,28,56,0.95)';
    roundRect(ctx, 360, y, 560, 68, 13); ctx.fill();
    ctx.strokeStyle = hover ? '#ffd98a' : 'rgba(180,143,216,0.6)'; ctx.lineWidth = hover ? 3 : 2;
    roundRect(ctx, 360, y, 560, 68, 13); ctx.stroke();
    text(ctx, choice.label, 640, y + 24, 20, '#ffe9c4');
    text(ctx, choice.detail, 640, y + 49, 15, '#a89a80', 'center', 'normal');
    region(state, 'eventChoice', 360, y, 560, 68, i);
  });
}

function drawUpgrade(ctx, state, t) {
  const list = state.upgradeList;
  panel(ctx, 90, 84, 1100, 570);
  text(ctx, state.upgradeTitle || 'Choose a card to upgrade', 640, 132, 32, '#ffe9c4');
  const perRow = 6;
  list.forEach((inst, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    const inRow = Math.min(perRow, list.length - row * perRow);
    const x = 640 + (col - (inRow - 1) / 2) * 172 - 78;
    const y = 176 + row * 236;
    const hover = state.mouse.x >= x && state.mouse.x <= x + 156 &&
      state.mouse.y >= y && state.mouse.y <= y + 218;
    drawCard(ctx, inst, x, hover ? y - 10 : y, 156, 218, t, { highlight: hover });
    region(state, 'upgradeCard', x, y - 10, 156, 228, inst);
  });
  if (state.upgradeCancellable) {
    button(ctx, state, 'cancelUpgrade', 560, 600, 160, 42, 'Back', { size: 17, fill: '#2c3852', fillHover: '#3a4a6b' });
  }
}

// ---------- Overlays ----------
function drawDeckOverlay(ctx, state, t) {
  ctx.fillStyle = 'rgba(6,5,12,0.88)';
  ctx.fillRect(0, 0, W, H);
  const deck = [...state.run.deck].sort((a, b) =>
    cardDef(a).name.localeCompare(cardDef(b).name));
  text(ctx, `Your Ledger — ${deck.length} pages`, 640, 56, 32, '#ffe9c4');
  const perRow = 7;
  deck.forEach((inst, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    const inRow = Math.min(perRow, deck.length - row * perRow);
    const x = 640 + (col - (inRow - 1) / 2) * 152 - 70;
    const y = 92 + row * 204;
    if (y > 560) return;
    drawCard(ctx, inst, x, y, 140, 196, t);
  });
  button(ctx, state, 'closeDeck', 560, 652, 160, 46, 'Close', { size: 19 });
}

function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(6,5,12,0.9)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 70, 800, 580);
  text(ctx, 'How to Climb', 640, 122, 38, '#ffe9c4');
  const lines = [
    ['Goal', 'Climb 15 floors of the drowned archive and defeat the Drowned Keeper.'],
    ['Battle', 'Each turn you draw 5 pages and gain 3 Energy. Click a card (or press 1–9);'],
    ['', 'attack cards then ask for a target — click an enemy. E or the button ends your turn.'],
    ['Intents', 'The bubble above each enemy shows exactly what it will do next turn.'],
    ['', '⚔ damage · 🛡 block · ⬆ buff · ⬇ debuff. Plan around them.'],
    ['Statuses', 'Block absorbs damage, then fades. Vulnerable: +50% damage taken.'],
    ['', 'Weak: −25% damage dealt. Burn: ticks down each enemy turn. Strength: +damage.'],
    ['Deck', 'Win battles to add pages, rest to heal or upgrade (+), visit pedlars to buy'],
    ['', 'and erase, and take relics from elites and caches. Thin decks draw their best.'],
    ['Keys', '1–9 play · E end turn · Esc cancel/close · D deck · M mute · H help'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 180 + i * 36;
    if (head) text(ctx, head, 330, y, 19, '#e8b64c', 'left');
    text(ctx, body, 470, y, 18, '#d8cdb2', 'left', 'normal');
  });
  button(ctx, state, 'closeHelp', 560, 576, 160, 48, 'Close', { size: 19 });
}

function drawOver(ctx, state, t) {
  const won = state.run.won;
  if (won) drawLantern(ctx, 640, 210, 2.4, t);
  else drawKeeper(ctx, 640, 470, 1.3, t, true);
  ctx.shadowColor = won ? 'rgba(255,180,80,0.7)' : 'rgba(80,120,180,0.6)';
  ctx.shadowBlur = 30;
  text(ctx, won ? 'THE LIGHT RETURNS' : 'THE FLOOD KEEPS YOU', 640, won ? 360 : 170, 62,
    won ? '#ffe9c4' : '#b8cce0');
  ctx.shadowBlur = 0;
  wrapText(ctx, won
    ? 'The Drowned Keeper lays down his key. Above the waterline, the great lantern catches — and every page of the ledger dries, one by one, in its light.'
    : `Your lantern gutters out on floor ${state.run.floor + 1}. The archive adds your name to its margins, and waits for the next keeper.`,
    640, won ? 428 : 232, 680, 28, 19, '#d8cdb2');
  const run = state.run;
  text(ctx, `Floors climbed ${run.floor + (won ? 1 : 0)} · Battles won ${run.battlesWon} · ` +
    `Gold gathered ${run.goldEarned} · Deck ${run.deck.length} pages · Relics ${run.relics.length}`,
    640, won ? 512 : 316, 18, '#a89a80', 'center', 'normal');
  button(ctx, state, 'restart', 500, won ? 556 : 360, 280, 58, 'Climb Again', { size: 23 });
}

function drawBanner(ctx, state, t) {
  const left = state.banner.until - t;
  ctx.globalAlpha = Math.min(1, left / 400);
  ctx.fillStyle = 'rgba(10,8,18,0.88)';
  roundRect(ctx, 390, 300, 500, 84, 16); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 2;
  roundRect(ctx, 390, 300, 500, 84, 16); ctx.stroke();
  text(ctx, state.banner.text, 640, 343, 30, '#ffe9c4');
  ctx.globalAlpha = 1;
}
