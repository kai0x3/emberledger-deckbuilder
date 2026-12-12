// All art is drawn in code: ink-wraith silhouettes, the keeper, and the tower.
// Style: deep indigo flood-dark, parchment light, ember orange accents.

export function drawBackdrop(ctx, W, H, floor, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#171226');
  g.addColorStop(0.55, '#241a33');
  g.addColorStop(1, '#0d0b16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Arched archive windows with drowned light.
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 275, y = 60, w = 150, h = 330;
    const wg = ctx.createLinearGradient(0, y, 0, y + h);
    wg.addColorStop(0, 'rgba(127,180,216,0.20)');
    wg.addColorStop(1, 'rgba(127,180,216,0.02)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,191,168,0.16)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h * 0.55); ctx.lineTo(x + w, y + h * 0.55);
    ctx.stroke();
  }
  // Bookshelf silhouettes either side.
  shelf(ctx, 0, 120, 120, 420, 11);
  shelf(ctx, W - 120, 120, 120, 420, 23);
  // Floodwater floor with lantern reflections.
  const fg = ctx.createLinearGradient(0, H - 190, 0, H);
  fg.addColorStop(0, '#1b2a3d');
  fg.addColorStop(1, '#0a0f1c');
  ctx.fillStyle = fg;
  ctx.fillRect(0, H - 190, W, 190);
  ctx.strokeStyle = 'rgba(150,200,230,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = H - 178 + (i * 37) % 165;
    const x = (i * 173 + Math.sin(t / 900 + i) * 22) % W;
    const len = 34 + (i * 53) % 90;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // Rising embers.
  for (let i = 0; i < 42; i++) {
    const speed = 12 + (i % 7) * 4;
    const x = (i * 211) % W + Math.sin(t / 700 + i * 2.1) * 14;
    const y = H - ((t / 1000 * speed + i * 97) % H);
    ctx.fillStyle = `rgba(255,${150 + (i % 5) * 18},60,${0.25 + (i % 4) * 0.14})`;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  // Floor banner glow behind the fight.
  const rg = ctx.createRadialGradient(W / 2, 330, 60, W / 2, 330, 560);
  rg.addColorStop(0, 'rgba(255,170,80,0.10)');
  rg.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
}

function shelf(ctx, x, y, w, h, seed) {
  ctx.fillStyle = 'rgba(10,8,18,0.88)';
  ctx.fillRect(x, y, w, h);
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let shelfY = y + 8; shelfY < y + h - 40; shelfY += 62) {
    let bx = x + 6;
    while (bx < x + w - 14) {
      const bw = 7 + rnd() * 9, bh = 34 + rnd() * 16;
      const hues = ['#4a3049', '#31435c', '#5c3a2e', '#3d5240', '#5c5230'];
      ctx.fillStyle = hues[Math.floor(rnd() * hues.length)];
      ctx.fillRect(bx, shelfY + 52 - bh, bw, bh);
      bx += bw + 2;
    }
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(x, shelfY + 52, w, 5);
  }
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.18, 0, 0, Math.PI * 2); ctx.fill();
}

function eyes(ctx, x, y, gap, r, color = '#ffd34c') {
  ctx.fillStyle = color;
  ctx.shadowColor = color; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x - gap, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + gap, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
}

// The keeper: hooded, lantern raised, ledger under one arm.
export function drawKeeper(ctx, x, y, s, t, hurt) {
  shadow(ctx, x, y + 6, 62 * s);
  const bob = Math.sin(t / 480) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  // Cloak
  const cg = ctx.createLinearGradient(0, -190, 0, 0);
  cg.addColorStop(0, hurt ? '#7a3a3a' : '#3a4a6b');
  cg.addColorStop(1, '#1c2438');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(0, -196);
  ctx.bezierCurveTo(38, -190, 46, -130, 52, -60);
  ctx.bezierCurveTo(56, -18, 62, 0, 66, 2);
  ctx.lineTo(-66, 2);
  ctx.bezierCurveTo(-58, -30, -50, -90, -44, -140);
  ctx.bezierCurveTo(-38, -182, -22, -194, 0, -196);
  ctx.fill();
  // Cloak trim + belt
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-58, -8); ctx.quadraticCurveTo(0, 4, 60, -8); ctx.stroke();
  ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-40, -86, 80, 10);
  ctx.fillStyle = '#e8b64c'; ctx.fillRect(-7, -87, 14, 12);
  // Hood + face shadow
  ctx.fillStyle = '#2c3852';
  ctx.beginPath(); ctx.arc(0, -168, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141021';
  ctx.beginPath(); ctx.ellipse(2, -164, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
  eyes(ctx, 2, -168, 8, 3.2, '#ffd98a');
  // Scarf
  ctx.fillStyle = '#b3402e';
  ctx.beginPath();
  ctx.moveTo(-30, -138); ctx.quadraticCurveTo(0, -126, 32, -138);
  ctx.lineTo(26, -120); ctx.quadraticCurveTo(0, -110, -24, -120);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -124); ctx.quadraticCurveTo(44 + Math.sin(t / 300) * 5, -96, 36, -66);
  ctx.lineTo(22, -70); ctx.quadraticCurveTo(26, -98, 12, -118);
  ctx.closePath(); ctx.fill();
  // Ledger under left arm
  ctx.save();
  ctx.translate(-52, -96); ctx.rotate(0.18);
  ctx.fillStyle = '#5c2e24'; ctx.fillRect(-8, -26, 40, 54);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-4, -22, 34, 46);
  ctx.fillStyle = '#b3402e'; ctx.fillRect(-8, -26, 6, 54);
  ctx.strokeStyle = 'rgba(60,40,30,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(2, -14 + i * 8); ctx.lineTo(26, -14 + i * 8); ctx.stroke(); }
  ctx.restore();
  // Raised lantern arm
  ctx.strokeStyle = '#2c3852'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, -128); ctx.quadraticCurveTo(72, -140, 82, -172); ctx.stroke();
  drawLantern(ctx, 88, -196 + Math.sin(t / 380) * 3, 1, t);
  ctx.restore();
}

export function drawLantern(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 95);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 95, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a2118'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -26, 9, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-15, -20, 30, 7);
  ctx.fillRect(-15, 14, 30, 7);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-11, -13, 22, 27);
  const fl = Math.sin(t / 90) * 2;
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(0, -9 + fl);
  ctx.quadraticCurveTo(7, 2, 0, 10);
  ctx.quadraticCurveTo(-7, 2, 0, -9 + fl);
  ctx.fill();
  ctx.strokeStyle = '#2a2118'; ctx.lineWidth = 3;
  ctx.strokeRect(-13, -15, 26, 31);
  ctx.restore();
}

// Enemy painters, keyed by art name. Each draws feet at (0,0), ~200px tall.
const PAINTERS = {
  moth(ctx, t) {
    const flap = Math.sin(t / 110) * 0.5;
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.scale(dir, 1); ctx.rotate(-flap * 0.35);
      const wg = ctx.createLinearGradient(0, -160, 120, -60);
      wg.addColorStop(0, '#8a7bb8'); wg.addColorStop(1, '#4a3d73');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(8, -130);
      ctx.bezierCurveTo(70, -190, 130, -175, 128, -120);
      ctx.bezierCurveTo(126, -78, 60, -70, 10, -92);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(232,220,192,0.85)';
      ctx.beginPath(); ctx.arc(88, -128, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241a33';
      ctx.beginPath(); ctx.arc(88, -128, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#3d3157';
    ctx.beginPath(); ctx.ellipse(0, -105, 24, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3d3157'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 8, -158);
      ctx.quadraticCurveTo(dir * 30, -196, dir * 48, -190); ctx.stroke();
    }
    eyes(ctx, 0, -140, 10, 5, '#ff8a6a');
  },
  imp(ctx, t) {
    const hop = Math.abs(Math.sin(t / 260)) * 10;
    ctx.translate(0, -hop);
    ctx.fillStyle = '#2e2a33';
    ctx.beginPath(); ctx.ellipse(0, -70, 42, 52, 0, 0, Math.PI * 2); ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 26, -112); ctx.lineTo(dir * 58, -158); ctx.lineTo(dir * 44, -98);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2e2a33'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(dir * 36, -78);
      ctx.quadraticCurveTo(dir * 66, -58, dir * 58, -26); ctx.stroke();
      ctx.fillStyle = '#ff9a3c';
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.moveTo(dir * (50 + c * 7), -26); ctx.lineTo(dir * (54 + c * 7), -8); ctx.lineTo(dir * (58 + c * 7), -26);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(0, -150); ctx.quadraticCurveTo(12, -126, 0, -112);
    ctx.quadraticCurveTo(-12, -126, 0, -150); ctx.fill();
    eyes(ctx, 0, -92, 14, 5.5, '#ffb35c');
    ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -66, 16, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  scribe(ctx, t) {
    robe(ctx, '#31435c', '#1d2a3d', t);
    ctx.fillStyle = '#c8d4de';
    ctx.beginPath(); ctx.ellipse(0, -168, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#31435c';
    ctx.beginPath(); ctx.arc(0, -182, 27, Math.PI, 0); ctx.fill();
    eyes(ctx, 0, -170, 9, 3.6, '#7fd8ff');
    // Quill + dripping page
    ctx.save(); ctx.translate(46, -104); ctx.rotate(0.5);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-20, -6, 44, 58);
    ctx.strokeStyle = 'rgba(40,60,90,0.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-14, 4 + i * 8); ctx.lineTo(18, 4 + i * 8); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, -120); ctx.quadraticCurveTo(-74, -150, -66, -188); ctx.stroke();
    drip(ctx, -30, t); drip(ctx, 26, t + 400);
  },
  golem(ctx, t) {
    const breathe = Math.sin(t / 700) * 3;
    ctx.fillStyle = '#8a6a3d';
    roundRect(ctx, -58, -196 + breathe, 116, 120, 26); ctx.fill();
    ctx.fillStyle = '#a37f47';
    roundRect(ctx, -48, -186 + breathe, 96, 44, 18); ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#7a5c33';
      roundRect(ctx, dir * 58 - 20, -178 + breathe, 42, 108, 18); ctx.fill();
      ctx.fillStyle = '#8a6a3d';
      roundRect(ctx, dir * 40 - 22, -78, 46, 78, 14); ctx.fill();
    }
    // Melting candle head + flame
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, -20, -238 + breathe, 40, 48, 10); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-14, -196 + breathe, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, -198 + breathe, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
    const fl = Math.sin(t / 100) * 3;
    ctx.fillStyle = '#ffb35c';
    ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.moveTo(0, -272 + breathe + fl);
    ctx.quadraticCurveTo(14, -248 + breathe, 0, -236 + breathe);
    ctx.quadraticCurveTo(-14, -248 + breathe, 0, -272 + breathe + fl);
    ctx.fill(); ctx.shadowBlur = 0;
    eyes(ctx, 0, -218 + breathe, 11, 4, '#5c3a1c');
  },
  ringer(ctx, t) {
    robe(ctx, '#4a3049', '#2c1d2e', t);
    ctx.fillStyle = '#d8c8b8';
    ctx.beginPath(); ctx.ellipse(0, -170, 23, 29, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a3049';
    ctx.beginPath(); ctx.arc(0, -186, 26, Math.PI, 0); ctx.fill();
    eyes(ctx, 0, -172, 9, 3.6, '#e8b64c');
    // The bell
    const swing = Math.sin(t / 420) * 0.16;
    ctx.save(); ctx.translate(58, -150); ctx.rotate(swing);
    ctx.strokeStyle = '#2c1d2e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-20, -34); ctx.lineTo(0, 0); ctx.stroke();
    const bg = ctx.createLinearGradient(-30, 0, 30, 0);
    bg.addColorStop(0, '#8a6a2e'); bg.addColorStop(0.5, '#e8b64c'); bg.addColorStop(1, '#8a6a2e');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-30, 34, -34, 58);
    ctx.lineTo(34, 58); ctx.quadraticCurveTo(30, 34, 12, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-38, 56, 76, 9);
    ctx.fillStyle = '#5c451c';
    ctx.beginPath(); ctx.arc(0, 74, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  hound(ctx, t) {
    const pant = Math.sin(t / 180) * 2;
    ctx.fillStyle = '#1d1a26';
    ctx.beginPath(); ctx.ellipse(6, -78, 74, 40, -0.08, 0, Math.PI * 2); ctx.fill();
    for (const [lx, ly] of [[-46, 0], [-26, 0], [44, 0], [64, 0]]) {
      ctx.fillRect(lx - 8, -62, 16, 62);
      ctx.beginPath(); ctx.ellipse(lx, -2, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Head, ears, ink-drip jaw
    ctx.beginPath(); ctx.ellipse(-66, -118 + pant, 34, 27, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-88, -138); ctx.lineTo(-104, -92); ctx.lineTo(-72, -112);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-94, -100 + pant, 22, 13, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8eef4';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-108 + i * 10, -92 + pant); ctx.lineTo(-103 + i * 10, -78 + pant); ctx.lineTo(-98 + i * 10, -92 + pant);
      ctx.closePath(); ctx.fill();
    }
    eyes(ctx, -72, -126 + pant, 1, 5, '#ff5a4c');
    // Tail of dripping ink
    ctx.strokeStyle = '#1d1a26'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(74, -96);
    ctx.quadraticCurveTo(112, -130 + Math.sin(t / 240) * 10, 104, -66); ctx.stroke();
    drip(ctx, 104, t); drip(ctx, -60, t + 700);
  },
  librarian(ctx, t) {
    robe(ctx, '#2e5248', '#1a332c', t);
    ctx.fillStyle = '#cfe0d4';
    ctx.beginPath(); ctx.ellipse(0, -172, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    // Spectacles + bun
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-11, -174, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(11, -174, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -174); ctx.lineTo(1, -174); ctx.stroke();
    ctx.fillStyle = '#9db8a8';
    ctx.beginPath(); ctx.arc(0, -204, 15, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, 0, -174, 11, 3, '#2e5248');
    // Tower of books in her arms
    const books = [['#5c2e24', 64], ['#31435c', 56], ['#3d5240', 48], ['#5c5230', 40]];
    let by = -58;
    for (const [color, w] of books) {
      ctx.fillStyle = color;
      ctx.fillRect(-w / 2 + Math.sin(by) * 3, by - 17, w, 17);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-w / 2 + 5 + Math.sin(by) * 3, by - 14, w - 10, 11);
      by -= 18;
    }
    drip(ctx, -44, t + 200); drip(ctx, 40, t + 900);
  },
  witch(ctx, t) {
    robe(ctx, '#5c2e3d', '#381c26', t);
    ctx.fillStyle = '#e0c8b0';
    ctx.beginPath(); ctx.ellipse(0, -166, 22, 28, 0, 0, Math.PI * 2); ctx.fill();
    // Wide hat with candles
    ctx.fillStyle = '#2c1d33';
    ctx.beginPath(); ctx.ellipse(0, -190, 58, 13, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, -190); ctx.quadraticCurveTo(-16, -262, 26, -272);
    ctx.quadraticCurveTo(14, -228, 30, -190);
    ctx.closePath(); ctx.fill();
    for (const cx of [-38, 40]) {
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(cx - 4, -208, 8, 16);
      ctx.fillStyle = '#ffb35c';
      ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.ellipse(cx, -214 + Math.sin(t / 110 + cx) * 2, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
    eyes(ctx, 0, -168, 9, 3.6, '#ff9ad8');
    ctx.strokeStyle = '#8a5c33'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(44, -20); ctx.lineTo(62, -196); ctx.stroke();
    drawLantern(ctx, 66, -208, 0.62, t);
  },
  serpent(ctx, t) {
    // Coiled body of folded pages
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#d8cdb2', '#c8bfa8', '#b8ad92'][i];
      ctx.beginPath();
      ctx.ellipse(0, -26 - i * 30, 76 - i * 16, 30 - i * 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 2;
      for (let l = 0; l < 3; l++) {
        ctx.beginPath();
        ctx.moveTo(-50 + i * 12, -34 - i * 30 + l * 9);
        ctx.lineTo(50 - i * 12, -34 - i * 30 + l * 9);
        ctx.stroke();
      }
    }
    const sway = Math.sin(t / 520) * 12;
    ctx.strokeStyle = '#c8bfa8'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -96);
    ctx.quadraticCurveTo(sway, -150, sway * 1.6, -188); ctx.stroke();
    ctx.fillStyle = '#e2d8c0';
    ctx.beginPath(); ctx.ellipse(sway * 1.6, -196, 30, 22, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sway * 1.6 - 26, -188);
    ctx.lineTo(sway * 1.6 - 48, -182); ctx.lineTo(sway * 1.6 - 58, -192);
    ctx.moveTo(sway * 1.6 - 48, -182); ctx.lineTo(sway * 1.6 - 56, -172);
    ctx.stroke();
    eyes(ctx, sway * 1.6 - 8, -204, 11, 4, '#b3402e');
  },
  knight(ctx, t) {
    const breathe = Math.sin(t / 800) * 2;
    // Flood-rusted plate
    const pg = ctx.createLinearGradient(-60, 0, 60, 0);
    pg.addColorStop(0, '#3d4a57'); pg.addColorStop(0.5, '#6b7d8f'); pg.addColorStop(1, '#33404c');
    ctx.fillStyle = pg;
    roundRect(ctx, -52, -188 + breathe, 104, 128, 22); ctx.fill();
    ctx.fillStyle = '#2c3844';
    roundRect(ctx, -52, -120 + breathe, 104, 12, 6); ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#54687c';
      ctx.beginPath(); ctx.arc(dir * 58, -178 + breathe, 27, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#41526300';
      ctx.fillStyle = '#415263';
      roundRect(ctx, dir * 62 - 17, -160 + breathe, 34, 92, 15); ctx.fill();
      ctx.fillStyle = '#33404c';
      roundRect(ctx, dir * 34 - 20, -64, 40, 64, 12); ctx.fill();
    }
    // Helm with plume of weed
    ctx.fillStyle = '#6b7d8f';
    ctx.beginPath(); ctx.arc(0, -212 + breathe, 34, Math.PI, 0); ctx.fill();
    ctx.fillRect(-34, -212 + breathe, 68, 34);
    ctx.fillStyle = '#10141c';
    ctx.fillRect(-24, -206 + breathe, 48, 9);
    eyes(ctx, 0, -201 + breathe, 13, 3.4, '#7fd8ff');
    ctx.strokeStyle = '#3d6b4f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 9, -242 + breathe);
      ctx.quadraticCurveTo(i * 16, -272 + breathe + Math.sin(t / 400 + i) * 5, i * 22, -258 + breathe);
      ctx.stroke();
    }
    // Greatsword, point down in the flood
    ctx.save(); ctx.translate(78, -96); ctx.rotate(0.1);
    ctx.fillStyle = '#aebfcc';
    ctx.beginPath();
    ctx.moveTo(-7, -110); ctx.lineTo(7, -110); ctx.lineTo(4, 60); ctx.lineTo(0, 82); ctx.lineTo(-4, 60);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a2e'; ctx.fillRect(-24, -118, 48, 9);
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(-5, -146, 10, 30);
    ctx.restore();
    drip(ctx, -40, t); drip(ctx, 30, t + 500);
  },
  indexer(ctx, t) {
    robe(ctx, '#26303d', '#141c26', t);
    // Head is an open catalogue
    ctx.save(); ctx.translate(0, -196);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.quadraticCurveTo(-52, -48, -58, -38);
    ctx.lineTo(-54, 30); ctx.quadraticCurveTo(-26, 20, 0, 32);
    ctx.quadraticCurveTo(26, 20, 54, 30);
    ctx.lineTo(58, -38); ctx.quadraticCurveTo(52, -48, 0, -34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,40,0.75)'; ctx.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      for (let l = 0; l < 5; l++) {
        ctx.beginPath();
        ctx.moveTo(side * 8, -24 + l * 11);
        ctx.lineTo(side * 46, -28 + l * 11);
        ctx.stroke();
      }
    }
    eyes(ctx, 0, -6, 20, 5, '#ff5a4c');
    ctx.restore();
    // Four arms, each holding a stamp
    ctx.strokeStyle = '#26303d'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    for (const [dir, lift] of [[-1, 0], [-1, 44], [1, 0], [1, 44]]) {
      const hx = dir * (86 + lift * 0.3), hy = -150 + lift + Math.sin(t / 360 + lift) * 6;
      ctx.beginPath(); ctx.moveTo(dir * 40, -140 + lift * 0.6);
      ctx.quadraticCurveTo(dir * 78, -128 + lift, hx, hy); ctx.stroke();
      ctx.fillStyle = '#8a6a2e'; ctx.fillRect(hx - 6, hy - 22, 12, 20);
      ctx.fillStyle = '#b3402e'; ctx.fillRect(hx - 15, hy - 4, 30, 9);
    }
  },
  mother(ctx, t) {
    PAINTERS.moth(ctx, t);
    // Crown of candles + trailing gown of wings
    ctx.fillStyle = 'rgba(74,61,115,0.75)';
    ctx.beginPath();
    ctx.moveTo(-26, -70); ctx.quadraticCurveTo(-70, -16, -84, 2);
    ctx.lineTo(84, 2); ctx.quadraticCurveTo(70, -16, 26, -70);
    ctx.closePath(); ctx.fill();
    for (const cx of [-26, 0, 26]) {
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(cx - 4, -196, 8, 18);
      ctx.fillStyle = '#ffb35c';
      ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.ellipse(cx, -203 + Math.sin(t / 120 + cx) * 2, 4.5, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  },
  keeper(ctx, t) {
    // The Drowned Keeper: a giant of the first keeper, lantern-hearted.
    robe(ctx, '#1d2a3d', '#0d1420', t);
    ctx.fillStyle = '#31435c';
    ctx.beginPath(); ctx.arc(0, -196, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a0f1c';
    ctx.beginPath(); ctx.ellipse(0, -190, 27, 33, 0, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, 0, -196, 11, 4.6, '#7fd8ff');
    // Water pouring from the hood
    ctx.strokeStyle = 'rgba(127,216,255,0.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 30, -176);
      ctx.quadraticCurveTo(dir * 40, -110, dir * 34, -30); ctx.stroke();
    }
    // Lantern heart
    drawLantern(ctx, 0, -108, 1.25, t);
    // Great ledger shield-arm
    ctx.save(); ctx.translate(-78, -120); ctx.rotate(-0.12);
    ctx.fillStyle = '#3d2430'; ctx.fillRect(-34, -64, 68, 128);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-27, -57, 54, 114);
    ctx.strokeStyle = 'rgba(60,40,50,0.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-19, -42 + i * 13); ctx.lineTo(19, -42 + i * 13); ctx.stroke(); }
    ctx.fillStyle = '#b3402e';
    ctx.beginPath(); ctx.arc(0, 6, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Key-blade
    ctx.save(); ctx.translate(84, -130); ctx.rotate(0.35 + Math.sin(t / 600) * 0.05);
    ctx.fillStyle = '#e8b64c'; ctx.fillRect(-6, -120, 12, 150);
    ctx.beginPath(); ctx.arc(0, -136, 20, 0, Math.PI * 2); ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillRect(6, 8, 22, 11); ctx.fillRect(6, 28, 17, 11);
    ctx.restore();
    drip(ctx, -52, t); drip(ctx, 48, t + 600); drip(ctx, 0, t + 1100);
  },
};

function robe(ctx, light, dark, t) {
  const sway = Math.sin(t / 640) * 4;
  const g = ctx.createLinearGradient(0, -200, 0, 0);
  g.addColorStop(0, light); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -198);
  ctx.bezierCurveTo(40, -192, 50, -120, 56 + sway, -50);
  ctx.bezierCurveTo(60 + sway, -16, 66 + sway, 0, 70 + sway, 2);
  ctx.lineTo(-70 + sway, 2);
  ctx.bezierCurveTo(-62 + sway, -30, -52, -100, -46, -148);
  ctx.bezierCurveTo(-40, -186, -22, -196, 0, -198);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,220,192,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-62 + sway, -10); ctx.quadraticCurveTo(sway, 2, 62 + sway, -10); ctx.stroke();
}

function drip(ctx, x, t) {
  const fall = ((t / 9 + x * 13) % 130);
  ctx.fillStyle = 'rgba(127,216,255,0.65)';
  ctx.beginPath(); ctx.ellipse(x, -120 + fall, 3, 6, 0, 0, Math.PI * 2); ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawEnemy(ctx, enemy, x, y, t) {
  const s = enemy.scale;
  shadow(ctx, x, y + 6, 74 * s);
  ctx.save();
  ctx.translate(x, y + Math.sin(t / 520 + enemy.slot * 2) * 3);
  ctx.scale(s, s);
  if (enemy.flash > 0) {
    ctx.shadowColor = 'rgba(255,90,70,0.9)';
    ctx.shadowBlur = 34 * enemy.flash;
  }
  (PAINTERS[enemy.art] || PAINTERS.imp)(ctx, t);
  ctx.restore();
}

// Card face art: a small emblem per type, drawn in the card's art window.
export function drawCardArt(ctx, def, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  const palettes = {
    attack: ['#5c2418', '#2e120c'], skill: ['#1d3d52', '#0f2233'], power: ['#3d2a5c', '#1f1533'],
  };
  const [top, bottom] = palettes[def.type];
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.save();
  roundRect(ctx, x, y, w, h, 8); ctx.clip();
  // Embers / stars
  for (let i = 0; i < 14; i++) {
    const ex = x + ((i * 47) % w), ey = y + ((i * 31 + Math.floor(t / 60)) % h);
    ctx.fillStyle = `rgba(255,${160 + (i % 4) * 20},80,${0.3 + (i % 3) * 0.2})`;
    ctx.beginPath(); ctx.arc(ex, ey, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  const cx = x + w / 2, cy = y + h / 2 + 4;
  ctx.translate(cx, cy);
  const glyph = def.id;
  if (def.type === 'attack') {
    // A burning page with a slash of flame.
    ctx.rotate(-0.12);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-26, -34, 52, 68);
    ctx.strokeStyle = 'rgba(90,60,40,0.8)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-18, -22 + i * 11); ctx.lineTo(18, -22 + i * 11); ctx.stroke(); }
    ctx.fillStyle = '#ff9a3c';
    ctx.shadowColor = '#ff7a3c'; ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(6, -44); ctx.quadraticCurveTo(30, -8, 12, 30);
    ctx.quadraticCurveTo(2, 8, -4, 26); ctx.quadraticCurveTo(-16, -6, 6, -44);
    ctx.fill(); ctx.shadowBlur = 0;
  } else if (def.type === 'skill') {
    // A wax-sealed shield page.
    ctx.fillStyle = '#7fb4d8';
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.quadraticCurveTo(34, -30, 34, -26);
    ctx.quadraticCurveTo(34, 18, 0, 42);
    ctx.quadraticCurveTo(-34, 18, -34, -26);
    ctx.quadraticCurveTo(-34, -30, 0, -40);
    ctx.fill();
    ctx.fillStyle = '#b3402e';
    ctx.beginPath(); ctx.arc(0, -2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyph.length % 2 ? '✦' : '§', 0, -1);
  } else {
    // A rising flame sigil for powers.
    ctx.strokeStyle = '#b48fd8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffb35c';
    ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(0, -30); ctx.quadraticCurveTo(20, -2, 10, 22);
    ctx.quadraticCurveTo(4, 30, -6, 24); ctx.quadraticCurveTo(-20, 4, 0, -30);
    ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8); ctx.stroke();
}
