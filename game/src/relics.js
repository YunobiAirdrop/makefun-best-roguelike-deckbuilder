// 12 relics: passive rules that bend a run. Hooks are read in combat.js/main.js.
const R = (id, name, glyph, text) => ({ id, name, glyph, text });
export const RELICS = [
  R('anchor', 'Pocket Anchor', '⚓', 'Start each fight with 6 Block.'),
  R('hourglass', 'Brass Hourglass', '⌛', 'Draw 6 cards on turn 1 of each fight.'),
  R('seedvault', 'Seed Vault', '❀', 'Heal 3 HP after every fight.'),
  R('tidekey', 'Tide Key', '⚷', 'Gain 1 extra Energy on turn 1 of each fight.'),
  R('saltcellar', 'Salt Cellar', '∴', 'Your first Attack each fight applies 3 Salt.'),
  R('coralcrown', 'Coral Circlet', '♛', '+10 Max HP. Heal 10 now.'),
  R('glassslipper', 'Glass Slippers', '✧', 'Elite foes start with 2 Weak.'),
  R('bellrope', 'Bell Rope', '♪', 'When you play a Power, gain 5 Block.'),
  R('goldkelp', 'Golden Kelp', '♧', 'Gain 25% more gold from fights.'),
  R('moonphase', 'Moon Phase Dial', '☾', 'Every 3rd turn, gain 1 Energy.'),
  R('thornmail', 'Thorn Mail', '♣', 'Attackers take 2 damage when they hit you.'),
  R('secondbell', 'The Second Bell', '♩', 'Once per fight, survive a killing blow at 1 HP.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const TONICS = [
  { id: 'heal', name: 'Bloom Tonic', glyph: '✚', text: 'Heal 12 HP' },
  { id: 'blast', name: 'Brine Bomb', glyph: '✦', text: 'Deal 14 damage to ALL' },
  { id: 'energy', name: 'Tide Draught', glyph: '≈', text: '+2 Energy, draw 2' },
];
