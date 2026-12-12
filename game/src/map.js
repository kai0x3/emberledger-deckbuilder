// The ascent map: 15 floors of branching rooms, ending at the Drowned Keeper.
// Room kinds: battle, elite, rest, shop, event, treasure, boss.
export const FLOORS = 15;

export const ROOM_INFO = {
  battle: { icon: '⚔', name: 'Battle', color: '#c8553d' },
  elite: { icon: '☠', name: 'Elite', color: '#e8b64c' },
  rest: { icon: '✦', name: 'Hearth', color: '#7fc97f' },
  shop: { icon: '◉', name: 'Pedlar', color: '#7fb4d8' },
  event: { icon: '?', name: 'Strange Page', color: '#b48fd8' },
  treasure: { icon: '⬢', name: 'Relic Cache', color: '#e8d44c' },
  boss: { icon: '♛', name: 'The Drowned Keeper', color: '#ff5a4c' },
};

export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === FLOORS - 1 ? 1 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ floor, col: i, kind: roomKind(rng, floor), next: [], visited: false, x: 0, y: 0 });
    }
    rows.push(row);
  }
  // Wire each room to 1-2 rooms on the floor above; every room above gets a path in.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = rows[floor];
    const above = rows[floor + 1];
    for (const room of here) {
      const span = above.length / here.length;
      const center = Math.floor(room.col * span + span / 2);
      const targets = new Set([clamp(center, 0, above.length - 1)]);
      if (rng.chance(0.55)) targets.add(clamp(center + rng.pick([-1, 1]), 0, above.length - 1));
      room.next = [...targets].sort((a, b) => a - b);
    }
    for (let c = 0; c < above.length; c++) {
      if (!here.some((r) => r.next.includes(c))) {
        const nearest = here.reduce((best, r) =>
          Math.abs(r.col / here.length - c / above.length) <
          Math.abs(best.col / here.length - c / above.length) ? r : best, here[0]);
        nearest.next = [...new Set([...nearest.next, c])].sort((a, b) => a - b);
      }
    }
  }
  // Layout coordinates inside the map panel: rows centred, fixed spacing.
  const top = 140, H = 500, spacing = 196;
  for (const row of rows) {
    for (const room of row) {
      room.x = 640 + (room.col - (row.length - 1) / 2) * spacing;
      room.y = top + H - (room.floor / (FLOORS - 1)) * H;
    }
  }
  return rows;
}

function roomKind(rng, floor) {
  if (floor === FLOORS - 1) return 'boss';
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 2) return 'rest';
  if (floor === 7) return rng.chance(0.6) ? 'treasure' : 'event';
  return rng.weighted([
    ['battle', 46], ['event', 16], ['rest', 12], ['shop', 10],
    ['elite', floor >= 4 ? 12 : 0], ['treasure', 4],
  ]);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
