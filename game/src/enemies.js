// 14 foes of the Brineclock Garden: 10 regulars, 3 elites, 1 boss.
// Each pattern is a named cycle of intents the player can read and plan around.
// Move kinds: atk (val, hits), def (Block), buff (Might), debuff (Weak on you),
// salt (Salt on you), heal. The badge above each foe shows next move + number.
const E = (id, name, title, glyph, hp, tier, pattern) =>
  ({ id, name, title, glyph, hp, tier, pattern });
const atk = (label, val, hits = 1) => ({ kind: 'atk', label, val, hits });
const def = (label, val) => ({ kind: 'def', label, val });
const buff = (label, val) => ({ kind: 'buff', label, val });
const debuff = (label, val) => ({ kind: 'debuff', label, val });
const salt = (label, val) => ({ kind: 'salt', label, val });
const heal = (label, val) => ({ kind: 'heal', label, val });

export const ENEMIES = [
  E('crab', 'Clock Crab', 'ticks sideways', '♋', 30, 'normal',
    [atk('Snap', 7), def('Shell Up', 8), atk('Double Snap', 4, 2)]),
  E('snail', 'Brine Snail', 'leaves a salt trail', '◎', 38, 'normal',
    [salt('Salt Trail', 2), atk('Headbutt', 6), def('Withdraw', 10)]),
  E('moth', 'Lantern Moth', 'drinks the light', '🦋', 26, 'normal',
    [atk('Flutter Cut', 5, 2), debuff('Dim', 1), atk('Dive', 9)]),
  E('urchin', 'Glass Urchin', 'a chandelier of spines', '✳', 34, 'normal',
    [def('Bristle', 7), atk('Spine Volley', 3, 3), atk('Roll', 8)]),
  E('frog', 'Bell Frog', 'croaks in 4/4 time', '♩', 32, 'normal',
    [buff('Croak Chorus', 2), atk('Tongue Lash', 8), atk('Tongue Lash', 8)]),
  E('jelly', 'Choir Jelly', 'sings you slower', '☂', 28, 'normal',
    [debuff('Slow Hymn', 1), atk('Sting', 7), salt('Brine Kiss', 2)]),
  E('knight', 'Kelp Knight', 'sworn to the tide', '♞', 46, 'normal',
    [atk('Kelp Lance', 10), def('Tide Shield', 9), atk('Kelp Lance', 10), buff('Oath', 1)]),
  E('witch', 'Salt Witch', 'seasons everything', '☾', 40, 'normal',
    [salt('Season', 3), atk('Brine Bolt', 9), debuff('Curdle', 1)]),
  E('golem', 'Coral Golem', 'grows while it fights', '♜', 58, 'normal',
    [atk('Reef Fist', 11), buff('Accrete', 2), def('Reef Wall', 12)]),
  E('eel', 'Hourglass Eel', 'strikes on the hour', '∿', 36, 'normal',
    [atk('Coil', 5), atk('Coil', 5), atk('The Hour Strikes', 16)]),
  E('admiral', 'The Drowned Admiral', 'elite · still giving orders', '⚓', 88, 'elite',
    [atk('Broadside', 6, 3), buff('All Hands', 2), atk('Cutlass', 14), def('Bulkhead', 14)]),
  E('abbess', 'Abbess of Salt', 'elite · blesses the brine', '⛪', 78, 'elite',
    [salt('Blessing of Salt', 4), heal('Mend the Choir', 10), atk('Censer Swing', 13), debuff('Silence', 2)]),
  E('leviathan', 'Garden Leviathan', 'elite · prunes with its teeth', '♆', 104, 'elite',
    [atk('Bite', 15), atk('Tail Sweep', 8, 2), buff('Thrash', 2), atk('Bite', 15)]),
  E('bell', 'The Drowned Bell', 'boss · it rings the tide in', '♪', 168, 'boss',
    [atk('First Toll', 12), salt('Salt Rain', 3), atk('Second Toll', 7, 3),
     buff('The Deep Answers', 2), def('Bronze Skin', 16), atk('Final Toll', 22)]),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by act: floors 1-5, 6-10, 11-14, then the boss on 15.
export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['bell'];
  if (kind === 'elite') return [rng.pick(['admiral', 'abbess', 'leviathan'])];
  const act = floor <= 5 ? 1 : floor <= 10 ? 2 : 3;
  const pools = {
    1: [['crab'], ['snail'], ['moth', 'moth'], ['crab', 'snail'], ['urchin']],
    2: [['frog', 'jelly'], ['knight'], ['witch', 'moth'], ['eel'], ['golem'], ['jelly', 'jelly', 'moth']],
    3: [['knight', 'witch'], ['golem', 'frog'], ['eel', 'eel'], ['witch', 'jelly', 'urchin'], ['knight', 'knight']],
  };
  return rng.pick(pools[act]).slice();
}
export function scaleHp(base, floor, kind) {
  const bonus = kind === 'boss' ? 0 : Math.floor((floor - 1) * 1.6);
  return base + bonus;
}
export function intentText(move, might = 0) {
  if (move.kind === 'atk') {
    const per = move.val + might;
    return `⚔ ${per}${move.hits > 1 ? `×${move.hits}` : ''} ${move.label}`;
  }
  if (move.kind === 'def') return `🛡 ${move.val} ${move.label}`;
  if (move.kind === 'buff') return `▲ +${move.val} Might`;
  if (move.kind === 'debuff') return `▼ Weak ${move.val}`;
  if (move.kind === 'salt') return `∴ Salt ${move.val}`;
  if (move.kind === 'heal') return `✚ Heal ${move.val}`;
  return move.label;
}
