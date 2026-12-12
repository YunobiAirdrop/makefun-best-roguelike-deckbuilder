// Brineclock Garden — run flow: title → branching map → fights, elites,
// rests, shops and events → the Drowned Bell on floor 15. 36 cards, 14 foes,
// 12 relics, seeded runs, keyboard + mouse.
import { STARTER_DECK, rewardPool, cardInstance } from './cards.js';
import { encounterFor } from './enemies.js';
import { RELICS } from './relics.js';
import { generateMap, nodeById } from './map.js';
import { startCombat, playCard, endTurn, useTonic, goldReward, needsTarget } from './combat.js';
import { cardFx } from './cards.js';
import { render } from './render.js';
import { makeRng, seedFromUrl } from './random.js';
import { sfx } from './audio.js';

const state = {
  screen: 'title', seed: seedFromUrl(), rng: null, map: [], openNodes: [], here: null,
  floor: 0, hp: 70, maxHp: 70, gold: 99, deck: [], relics: [], tonics: ['heal'],
  combat: null, reward: null, shop: null, event: null, deckPick: null,
  selected: null, floaters: [], hitSlot: null, kills: 0,
};
function freshRun(seed) {
  state.seed = seed;
  state.rng = makeRng(seed);
  state.map = generateMap(state.rng);
  state.openNodes = state.map[0].map((n) => n.id);
  state.here = null; state.floor = 0;
  state.hp = 70; state.maxHp = 70; state.gold = 99;
  state.deck = STARTER_DECK.map((id) => cardInstance(id));
  state.relics = []; state.tonics = ['heal'];
  state.combat = null; state.selected = null; state.floaters = []; state.kills = 0;
}
function draw() { render(state, actions); }
function clearFxLater() {
  setTimeout(() => { state.floaters = []; state.hitSlot = null; if (state.screen === 'combat') draw(); }, 1300);
}
function afterCombatCheck() {
  const c = state.combat;
  if (!c || !c.over) return false;
  state.selected = null;
  if (c.over === 'lost') {
    sfx.lose();
    setTimeout(() => { state.screen = 'lost'; draw(); }, 900);
    return true;
  }
  state.kills += c.enemies.length;
  sfx.win();
  if (c.kind === 'boss') {
    setTimeout(() => { state.screen = 'won'; draw(); }, 1100);
    return true;
  }
  const gold = goldReward(state, c.kind);
  state.gold += gold;
  let relic = null;
  if (c.kind === 'elite') {
    const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
    if (unowned.length) { relic = state.rng.pick(unowned).id; gainRelic(relic); }
  }
  let tonic = false;
  if (state.tonics.length < 3 && state.rng.next() < 0.4) {
    state.tonics.push(state.rng.pick(['heal', 'blast', 'energy'])); tonic = true;
  }
  if (state.relics.includes('seedvault')) state.hp = Math.min(state.maxHp, state.hp + 3);
  const pool = rewardPool(state.floor);
  const cards = [];
  while (cards.length < 3) {
    const roll = state.rng.next();
    const tier = roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const options = pool.filter((card) => card.rarity === tier && !cards.includes(card.id));
    cards.push(state.rng.pick(options.length ? options : pool).id);
  }
  state.reward = { cards, gold, relic, tonic, kind: c.kind };
  setTimeout(() => { state.screen = 'reward'; draw(); }, 900);
  return true;
}
function gainRelic(id) {
  if (state.relics.includes(id)) return;
  state.relics.push(id);
  if (id === 'coralcrown') { state.maxHp += 10; state.hp += 10; }
}
function beginFight(kind) {
  startCombat(state, encounterFor(state.floor, kind, state.rng), kind);
  state.screen = 'combat';
  state.selected = null;
  draw();
}

const EVENTS = [
  {
    glyph: '⛲', title: 'The Fountain of Hours',
    text: 'Water runs upward here, ticking. It smells of rain that has not fallen yet.',
    choices: [
      { glyph: '✚', label: 'Drink Deep', desc: 'Heal 18 HP.' },
      { glyph: '⚖', label: 'Bottle & Sell', desc: 'Gain 55 gold and a tonic.' },
    ],
    apply(i) {
      if (i === 0) state.hp = Math.min(state.maxHp, state.hp + 18);
      else { state.gold += 55; if (state.tonics.length < 3) state.tonics.push('energy'); }
    },
  },
  {
    glyph: '♜', title: 'Statue of the First Gardener',
    text: 'Her shears are real brass. Her eyes follow your deck, card by card.',
    choices: [
      { glyph: '⚒', label: 'Offer 40 Gold', desc: 'Upgrade 2 random cards.' },
      { glyph: '✂', label: 'Take the Shears', desc: 'Gain The Final Pruning. Lose 8 HP.' },
    ],
    apply(i) {
      if (i === 0 && state.gold >= 40) {
        state.gold -= 40;
        state.rng.sample(state.deck.filter((c) => !c.upgraded), 2).forEach((c) => { c.upgraded = true; });
      } else if (i === 1) {
        state.deck.push(cardInstance('finalpruning'));
        state.hp = Math.max(1, state.hp - 8);
      }
    },
  },
  {
    glyph: '⚙', title: 'A Clock That Runs Backwards',
    text: 'Each tick un-blooms a flower. It offers to un-happen something of yours.',
    choices: [
      { glyph: '↩', label: 'Un-Happen a Card', desc: 'Remove 1 card from your deck, free.' },
      { glyph: '☾', label: 'Watch a While', desc: 'Heal 8 HP and gain 30 gold.' },
    ],
    apply(i) {
      if (i === 0) { state.deckPick = 'remove-free'; state.screen = 'deckpick'; return 'stay'; }
      state.hp = Math.min(state.maxHp, state.hp + 8); state.gold += 30;
    },
  },
  {
    glyph: '♋', title: 'The Clock Crab’s Stall',
    text: '“Relics! Genuine! Fell off a tide!” The crab clicks its claws in 3/4 time.',
    choices: [
      { glyph: '⚖', label: 'Buy a Mystery Relic', desc: 'Pay 70 gold for a random relic.' },
      { glyph: '♩', label: 'Haggle in Rhythm', desc: 'Gain 35 gold. The crab applauds.' },
    ],
    apply(i) {
      if (i === 0 && state.gold >= 70) {
        state.gold -= 70;
        const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
        if (unowned.length) gainRelic(state.rng.pick(unowned).id);
      } else state.gold += 35;
    },
  },
];
function openShop() {
  const price = { common: 45, uncommon: 75, rare: 130 };
  const pool = rewardPool(state.floor);
  const cards = state.rng.sample(pool, 3).map((card) => ({
    id: card.id, sold: false,
    price: Math.round(price[card.rarity] * (0.9 + state.rng.next() * 0.25)),
  }));
  const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
  state.shop = {
    cards, removed: false, removePrice: 60,
    relic: unowned.length ? { id: state.rng.pick(unowned).id, price: 150, sold: false } : null,
  };
  state.screen = 'shop';
}
const actions = {
  startRun() { freshRun(state.seed); state.screen = 'map'; sfx.card(); draw(); },
  restart() { freshRun(state.seed + 1); state.screen = 'map'; draw(); },
  enterNode(id) {
    const node = nodeById(state.map, id);
    if (!node || !state.openNodes.includes(id)) return;
    node.done = true;
    state.here = id;
    state.floor = node.floor;
    state.openNodes = node.next.slice();
    sfx.turn();
    if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') beginFight(node.kind);
    else if (node.kind === 'rest') { state.screen = 'rest'; draw(); }
    else if (node.kind === 'shop') { openShop(); draw(); }
    else { state.event = state.rng.pick(EVENTS); state.screen = 'event'; draw(); }
  },
  leaveRoom() { state.screen = 'map'; draw(); },
  playHand(i) {
    const c = state.combat;
    if (!c || c.over) return;
    const card = c.hand[i];
    if (!card) return;
    const { fx, cost } = cardFx(card);
    if (cost > c.energy) return;
    const alive = c.enemies.filter((e) => e.hp > 0);
    if (needsTarget(fx) && alive.length > 1 && state.selected !== i) {
      state.selected = i; sfx.card(); draw(); return;
    }
    doPlay(i, null);
  },
  targetEnemy(i) {
    if (state.selected == null) return;
    const handIndex = state.selected;
    state.selected = null;
    doPlay(handIndex, i);
  },
  endTurn() {
    if (!state.combat || state.combat.over) return;
    state.selected = null;
    const hpBefore = state.hp;
    endTurn(state);
    if (state.hp < hpBefore) { sfx.hurt(); state.hitSlot = 'player'; } else sfx.turn();
    draw(); clearFxLater();
    afterCombatCheck();
  },
  useTonic(i) {
    if (useTonic(state, i)) { sfx.power(); draw(); clearFxLater(); afterCombatCheck(); }
  },
  takeReward(i) {
    if (i >= 0 && state.reward) {
      state.deck.push(cardInstance(state.reward.cards[i]));
      sfx.card();
    }
    state.reward = null;
    state.screen = 'map';
    draw();
  },
  buyCard(i) {
    const item = state.shop.cards[i];
    if (item.sold || state.gold < item.price) return;
    state.gold -= item.price; item.sold = true;
    state.deck.push(cardInstance(item.id));
    sfx.gold(); draw();
  },
  buyRelic() {
    const item = state.shop.relic;
    if (!item || item.sold || state.gold < item.price) return;
    state.gold -= item.price; item.sold = true;
    gainRelic(item.id);
    sfx.power(); draw();
  },
  startRemove() { state.deckPick = 'remove-shop'; state.screen = 'deckpick'; draw(); },
  startUpgrade() { state.deckPick = 'upgrade'; state.screen = 'deckpick'; draw(); },
  backFromDeckPick() {
    state.screen = state.deckPick === 'upgrade' ? 'rest'
      : state.deckPick === 'remove-free' ? 'event' : 'shop';
    draw();
  },
  pickDeckCard(i) {
    if (state.deckPick === 'upgrade') {
      state.deck[i].upgraded = true;
      state.screen = 'map';
    } else {
      if (state.deckPick === 'remove-shop') {
        state.gold -= state.shop.removePrice;
        state.shop.removed = true;
        state.screen = 'shop';
      } else state.screen = 'map';
      state.deck.splice(i, 1);
    }
    state.deckPick = null;
    sfx.card(); draw();
  },
  restHeal() {
    state.hp = Math.min(state.maxHp, state.hp + Math.floor(state.maxHp * 0.3));
    sfx.power();
    state.screen = 'map'; draw();
  },
  eventChoice(i) {
    const result = state.event.apply(i);
    sfx.gold();
    if (result !== 'stay') state.screen = 'map';
    draw();
  },
};
function doPlay(handIndex, targetIndex) {
  const result = playCard(state, handIndex, targetIndex);
  if (!result.ok) { draw(); return; }
  state.hitSlot = targetIndex != null ? targetIndex : 0;
  if (result.type === 'power') sfx.power();
  else if (result.hit) sfx.hit(result.big);
  else sfx.card();
  draw(); clearFxLater();
  afterCombatCheck();
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { sfx.toggleMute(); return; }
  if (key === 'escape') { state.selected = null; draw(); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { actions.startRun(); return; }
  if (state.screen === 'combat') {
    if (key === 'e') actions.endTurn();
    const n = parseInt(key, 10);
    if (n >= 1 && n <= 9) actions.playHand(n - 1);
  }
  if (state.screen === 'reward') {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= 3) actions.takeReward(n - 1);
  }
});
// Screenshot staging (?shot=cover|map|reward|boss): real states of the real
// game, arranged rich so every system reads at a glance on the contact sheet.
function stageShot(name) {
  freshRun(7);
  state.gold = 137;
  ['anchor', 'saltcellar', 'bellrope'].forEach(gainRelic);
  ['shears', 'saltspray', 'brine', 'clockwork', 'floodgate', 'crack'].forEach(
    (id) => state.deck.push(cardInstance(id)));
  if (name === 'map') {
    let node = state.map[0][1];
    for (let f = 0; f < 3; f++) {
      node.done = true; state.here = node.id; state.floor = node.floor;
      state.openNodes = node.next.slice();
      node = nodeById(state.map, node.next[0]);
    }
    state.hp = 54;
    state.screen = 'map';
  } else if (name === 'reward') {
    state.floor = 6; state.hp = 48;
    state.reward = { cards: ['glassstorm', 'tidalengine', 'brine'], gold: 48, relic: 'moonphase', tonic: true, kind: 'elite' };
    gainRelic('moonphase');
    state.screen = 'reward';
  } else if (name === 'boss') {
    ['hourglass', 'thornmail'].forEach(gainRelic);
    state.floor = 15; state.hp = 57; state.gold = 212;
    startCombat(state, ['bell'], 'boss');
    const c = state.combat;
    c.hand = ['drownedbell', 'worldroot', 'saltcathedral', 'glassstorm', 'nightbloom']
      .map((id) => cardInstance(id, id === 'worldroot'));
    c.block = 14; c.might = 3; c.energy = 3; c.turn = 4;
    c.enemies[0].hp = 121; c.enemies[0].salt = 6; c.enemies[0].vuln = 2;
    c.enemies[0].moveIdx = 2;
    c.log = ['Salt eats The Drowned Bell for 6.', 'Played Brine Baptism.', 'Turn 4 — the tide turns.'];
    state.floaters = [{ slot: 0, text: '∴ -6', color: '#b6f09a', id: 'shot1' }];
    state.screen = 'combat';
  } else { // cover: mid-fight, everything on screen at once
    state.floor = 6; state.hp = 52;
    startCombat(state, ['knight', 'witch', 'moth'], 'fight');
    const c = state.combat;
    c.hand = ['floodgate', 'brine', 'kelpwrap', 'saltspray', 'lantern']
      .map((id) => cardInstance(id, id === 'kelpwrap'));
    c.block = 11; c.might = 2; c.energy = 2; c.turn = 3;
    c.enemies[0].hp = 31; c.enemies[0].salt = 4; c.enemies[0].vuln = 2;
    c.enemies[1].hp = 26; c.enemies[1].weak = 1;
    c.enemies[2].hp = 18; c.enemies[2].salt = 3;
    c.discard = state.deck.slice(0, 4).map((card) => ({ ...card }));
    c.exhausted = [cardInstance('ebb')];
    c.log = ['Played Crack the Shell — Vulnerable 2.', 'Salt eats Kelp Knight for 4.', 'Turn 3 — the tide turns.'];
    state.floaters = [
      { slot: 0, text: '-13', color: '#ffb59d', id: 'shot1' },
      { slot: 'player', text: '🛡 +11', color: '#9fd8ff', id: 'shot2' },
    ];
    state.screen = 'combat';
  }
  draw();
}
freshRun(state.seed);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else draw();
window.__brineclock = {
  state, actions,
  summary() {
    const c = state.combat;
    return {
      screen: state.screen, floor: state.floor, hp: state.hp, gold: state.gold,
      deck: state.deck.length, relics: state.relics.length,
      hand: c ? c.hand.length : 0, energy: c ? c.energy : null,
      enemies: c ? c.enemies.map((e) => `${e.name}:${e.hp}`) : [],
      open: state.openNodes.length,
    };
  },
};
