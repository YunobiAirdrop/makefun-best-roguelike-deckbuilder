// The 36-card pool of the Brineclock Garden. fx keys are read by combat.js:
// dmg/hits/aoe, block, draw, energy, salt (poison), weak, vuln, might, heal,
// exhaust (card leaves the fight), power (stays in play), gold, selfHarm.
const C = (id, name, cost, type, rarity, art, text, fx) =>
  ({ id, name, cost, type, rarity, art, text, fx });

export const CARDS = [
  // Starter ten (4 + 4 + 1 + 1) and the commons that grow around them.
  C('prune', 'Prune', 1, 'attack', 'starter', '✂', 'Deal 6 damage.', { dmg: 6 }),
  C('tidewall', 'Tidewall', 1, 'skill', 'starter', '≈', 'Gain 5 Block.', { block: 5 }),
  C('ebb', 'Ebb', 0, 'skill', 'starter', '◐', 'Draw 1 card. Gain 1 Energy next turn.', { draw: 1, energyNext: 1, exhaust: true }),
  C('firstbloom', 'First Bloom', 1, 'skill', 'starter', '✿', 'Gain 1 Might. Draw 1 card.', { might: 1, draw: 1, exhaust: true }),
  C('shears', 'Brass Shears', 1, 'attack', 'common', '✂', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }),
  C('saltspray', 'Salt Spray', 1, 'attack', 'common', '∴', 'Deal 3 damage. Apply 3 Salt.', { dmg: 3, salt: 3 }),
  C('kelpwrap', 'Kelp Wrap', 1, 'skill', 'common', '❧', 'Gain 8 Block.', { block: 8 }),
  C('undertow', 'Undertow', 1, 'attack', 'common', '↩', 'Deal 7 damage. Apply 1 Weak.', { dmg: 7, weak: 1 }),
  C('lantern', 'Tide Lantern', 0, 'skill', 'common', '☀', 'Draw 2 cards. Exhaust.', { draw: 2, exhaust: true }),
  C('graft', 'Graft', 1, 'skill', 'common', '⚘', 'Gain 2 Might. Exhaust.', { might: 2, exhaust: true }),
  C('barnacle', 'Barnacle Plate', 2, 'skill', 'common', '◉', 'Gain 13 Block.', { block: 13 }),
  C('rip', 'Rip Current', 2, 'attack', 'common', '≋', 'Deal 12 damage.', { dmg: 12 }),
  C('mist', 'Glasshouse Mist', 1, 'skill', 'common', '☁', 'Apply 2 Weak to ALL enemies.', { weak: 2, aoe: true }),
  C('thorn', 'Thorn Hedge', 1, 'attack', 'common', '♣', 'Deal 5 damage to ALL enemies.', { dmg: 5, aoe: true }),
  C('seedpouch', 'Seed Pouch', 0, 'skill', 'common', '❀', 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true }),
  C('secondwind', 'Second Wind', 1, 'skill', 'common', '↻', 'Draw 2 cards. Gain 4 Block.', { draw: 2, block: 4 }),
  // Uncommons: the combos — Salt engines, exhaust payoffs, multi-hit scaling.
  C('brine', 'Brine Baptism', 2, 'attack', 'uncommon', '♒', 'Deal 8 damage. Apply 5 Salt.', { dmg: 8, salt: 5 }),
  C('crack', 'Crack the Shell', 1, 'attack', 'uncommon', '✦', 'Deal 6 damage. Apply 2 Vulnerable.', { dmg: 6, vuln: 2 }),
  C('clockwork', 'Clockwork Pollen', 1, 'power', 'uncommon', '⚙', 'Power: at turn start, draw 1 extra card.', { power: 'pollen' }),
  C('photosynth', 'Photosynthesis', 2, 'power', 'uncommon', '☀', 'Power: at turn start, gain 1 Energy.', { power: 'sun' }),
  C('compost', 'Compost Heap', 1, 'skill', 'uncommon', '♻', 'Exhaust a card from hand. Draw 3 cards.', { exhaustHand: 1, draw: 3 }),
  C('wildfire', 'Wildfire Pruning', 2, 'attack', 'uncommon', '♨', 'Deal 9 damage to ALL. Exhaust.', { dmg: 9, aoe: true, exhaust: true }),
  C('mirrorpool', 'Mirror Pool', 1, 'skill', 'uncommon', '◍', 'Gain Block equal to your hand size × 2.', { blockPerHand: 2 }),
  C('harvest', 'Salt Harvest', 1, 'attack', 'uncommon', '⚖', 'Deal damage equal to ALL Salt on enemies.', { dmgPerSalt: 1 }),
  C('overgrow', 'Overgrow', 2, 'skill', 'uncommon', '♧', 'Gain 3 Might. Lose 3 HP.', { might: 3, selfHarm: 3, exhaust: true }),
  C('floodgate', 'Floodgate', 2, 'attack', 'uncommon', '⛲', 'Deal 6 damage 3 times.', { dmg: 6, hits: 3 }),
  C('rootwall', 'Root Wall', 2, 'skill', 'uncommon', '♜', 'Gain 10 Block. Next turn gain 6 Block.', { block: 10, blockNext: 6 }),
  C('nightbloom', 'Night Bloom', 1, 'skill', 'uncommon', '☾', 'Heal 6 HP. Draw 1 card. Exhaust.', { heal: 6, draw: 1, exhaust: true }),
  // Rares: run-defining. Each one bends a rule the rest of the deck exploits.
  C('drownedbell', 'Ring the Drowned Bell', 3, 'attack', 'rare', '♪', 'Deal 18 damage to ALL. Apply 2 Vulnerable to ALL.', { dmg: 18, aoe: true, vuln: 2 }),
  C('tidalengine', 'Tidal Engine', 2, 'power', 'rare', '♺', 'Power: whenever you Exhaust a card, draw 1 and gain 1 Energy.', { power: 'engine' }),
  C('crownkelp', 'Crown of Kelp', 2, 'power', 'rare', '♛', 'Power: your Attacks deal 2 more damage.', { power: 'crown' }),
  C('maestro', 'Maestro of Ebb', 1, 'skill', 'rare', '♩', 'Draw 3 cards. Gain 1 Energy. Exhaust.', { draw: 3, energy: 1, exhaust: true }),
  C('glassstorm', 'Glass Storm', 3, 'attack', 'rare', '✧', 'Deal 5 damage 5 times.', { dmg: 5, hits: 5 }),
  C('worldroot', 'Worldroot', 3, 'skill', 'rare', '♣', 'Gain 20 Block. Gain 2 Might. Heal 4 HP.', { block: 20, might: 2, heal: 4 }),
  C('saltcathedral', 'Salt Cathedral', 2, 'power', 'rare', '⛪', 'Power: Salt on enemies ticks twice each turn.', { power: 'cathedral' }),
  C('finalpruning', 'The Final Pruning', 2, 'attack', 'rare', '✂', 'Deal 24 damage. Exhaust.', { dmg: 24, exhaust: true }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'prune', 'prune', 'prune', 'prune',
  'tidewall', 'tidewall', 'tidewall', 'tidewall',
  'ebb', 'firstbloom',
];
export function rewardPool(floor) {
  return CARDS.filter((c) => c.rarity !== 'starter' &&
    (floor >= 6 || c.rarity !== 'rare'));
}
export function cardInstance(id, upgraded = false) {
  return { id, upgraded, uid: Math.random().toString(36).slice(2, 9) };
}
// Upgraded numbers: +3 damage, +3 Block, +1 Salt/Might/Weak/Vulnerable, +2 heal.
export function cardFx(card) {
  const base = CARD_BY_ID[card.id];
  if (!card.upgraded) return { def: base, fx: base.fx, name: base.name, cost: base.cost };
  const fx = { ...base.fx };
  if (fx.dmg) fx.dmg += fx.hits ? 1 : 3;
  if (fx.block) fx.block += 3;
  if (fx.salt) fx.salt += 1;
  if (fx.might) fx.might += 1;
  if (fx.weak) fx.weak += 1;
  if (fx.vuln) fx.vuln += 1;
  if (fx.heal) fx.heal += 2;
  return { def: base, fx, name: base.name + '+', cost: base.cost };
}
export function cardText(card) {
  const { def, fx } = cardFx(card);
  if (!card.upgraded) return def.text;
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits ? ` ${fx.hits} times` : ''}${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.salt) parts.push(`Apply ${fx.salt} Salt.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable.`);
  if (fx.might) parts.push(`Gain ${fx.might} Might.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.length ? parts.join(' ') : def.text;
}
