// The branching map: 15 floors in 3 acts, ending at the Drowned Bell.
// Floor 1 is always a fight, 8 and 14 are rests before the deep, 15 the boss.
export const ACTS = [
  { name: 'Act I · The Brine Steps', floors: [1, 5] },
  { name: 'Act II · The Glasshouse', floors: [6, 10] },
  { name: 'Act III · The Bell Deep', floors: [11, 15] },
];
export const NODE_GLYPH = {
  fight: '⚔', elite: '♞', rest: '☾', shop: '⚖', event: '?', boss: '♪',
};
export const NODE_LABEL = {
  fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'THE BELL',
};
function kindFor(floor, rng) {
  if (floor === 1) return 'fight';
  if (floor === 8 || floor === 14) return 'rest';
  const roll = rng.next();
  if (floor < 3) return roll < 0.18 ? 'event' : 'fight';
  if (floor >= 4 && roll < 0.12) return 'elite';
  if (roll < 0.23) return 'rest';
  if (roll < 0.33) return 'shop';
  if (roll < 0.45) return 'event';
  return 'fight';
}
export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= 15; floor++) {
    const count = floor === 15 ? 1 : floor === 1 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: `f${floor}n${i}`, floor, index: i,
        kind: floor === 15 ? 'boss' : kindFor(floor, rng),
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (rng.next() - 0.5) * 0.05,
        next: [], done: false,
      });
    }
    floors.push(nodes);
  }
  // Guarantee each act offers an elite and a shop somewhere on the road.
  floors[4][0].kind = 'elite'; floors[6][1].kind = 'shop';
  floors[9][0].kind = 'elite'; floors[11][1].kind = 'shop';
  floors[12][0].kind = 'elite';
  for (let f = 0; f < 14; f++) {
    const here = floors[f], above = floors[f + 1];
    here.forEach((node, i) => {
      const near = above
        .map((n, j) => ({ n, d: Math.abs(n.x - node.x) + (j === i ? 0 : 0.01) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(near[0].n.id);
      if (near[1] && rng.next() < 0.62) node.next.push(near[1].n.id);
    });
    // Every node above must be reachable from somewhere below.
    above.forEach((n) => {
      if (!here.some((h) => h.next.includes(n.id))) {
        const closest = here.slice().sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x))[0];
        closest.next.push(n.id);
      }
    });
  }
  return floors;
}
export function actName(floor) {
  return ACTS.find((a) => floor >= a.floors[0] && floor <= a.floors[1]).name;
}
export function nodeById(floors, id) {
  for (const row of floors) for (const n of row) if (n.id === id) return n;
  return null;
}
