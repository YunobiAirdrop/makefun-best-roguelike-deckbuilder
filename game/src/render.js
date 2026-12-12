// Rendering: DOM cards and fighters, the branching map, reward/shop/rest
// panels. Every screen shows the run's numbers — HP, gold, deck, floor.
import { CARD_BY_ID, cardFx, cardText } from './cards.js';
import { intentText } from './enemies.js';
import { RELIC_BY_ID, TONICS } from './relics.js';
import { NODE_GLYPH, NODE_LABEL, actName } from './map.js';

const el = (tag, cls, html) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html != null) node.innerHTML = html;
  return node;
};
export function cardElement(card, opts = {}) {
  const { def, name, cost } = cardFx(card);
  const node = el('button', `card ${def.type} ${def.rarity === 'rare' ? 'rare' : ''}`);
  node.innerHTML =
    `<span class="cost">${cost}</span>` +
    `<div class="cname">${name}</div>` +
    `<div class="art">${def.art}</div>` +
    `<div class="ctype">${def.type} · ${def.rarity}</div>` +
    `<div class="ctext">${cardText(card)}</div>` +
    (opts.key ? `<span class="key">${opts.key}</span>` : '') +
    (opts.price != null ? `<div class="ctype" style="color:#b8860b;font-size:16px">⚖ ${opts.price} gold</div>` : '');
  if (opts.disabled) node.disabled = true;
  if (opts.onClick) node.addEventListener('click', opts.onClick);
  if (opts.rotation != null) node.style.transform = `rotate(${opts.rotation}deg) translateY(${Math.abs(opts.rotation) * 2.2}px)`;
  return node;
}
function topbar(state) {
  const bar = el('div', 'topbar');
  bar.innerHTML =
    `<span class="logo">⚙ BRINE<b>CLOCK</b> GARDEN</span>` +
    `<span class="pill hp">♥ ${state.hp}/${state.maxHp}</span>` +
    `<span class="pill gold">⚖ ${state.gold} gold</span>` +
    `<span class="pill">🂠 Deck ${state.deck.length}</span>` +
    `<span class="pill">Floor ${Math.max(1, state.floor)}/15 · ${actName(Math.max(1, state.floor)).split('·')[1] || ''}</span>` +
    `<span class="spacer"></span>`;
  const relics = el('div', 'relicrow');
  state.relics.forEach((id) => {
    const r = RELIC_BY_ID[id];
    const node = el('span', 'relic', r.glyph);
    node.title = `${r.name} — ${r.text}`;
    relics.append(node);
  });
  bar.append(relics);
  return bar;
}
function badges(fighter, isPlayer) {
  const row = el('div', 'badges');
  const add = (cls, text) => row.append(el('span', `badge ${cls}`, text));
  if (fighter.block > 0) add('block', `🛡 ${fighter.block} Block`);
  if (fighter.salt > 0) add('salt', `∴ Salt ${fighter.salt}`);
  if (fighter.weak > 0) add('weak', `▼ Weak ${fighter.weak}`);
  if (fighter.vuln > 0) add('vuln', `✦ Vuln ${fighter.vuln}`);
  if (fighter.might > 0) add('might', `▲ Might ${fighter.might}`);
  if (isPlayer && !row.children.length) add('block', '🛡 0 Block');
  return row;
}
function fighterNode({ glyph, name, sub, hp, maxHp, intent, intentKind, badgesNode, left, dead, targetable, hit, onClick, glyphSize }) {
  const node = el('div', `fighter${dead ? ' dead' : ''}${targetable ? ' targetable' : ''}${hit ? ' hit' : ''}`);
  node.style.left = left;
  if (intent) node.append(el('div', `intent ${intentKind || ''}`, intent));
  const body = el('div', 'body', glyph);
  if (glyphSize) body.style.fontSize = glyphSize;
  node.append(body, el('div', 'shadow'),
    el('div', 'name', name), el('div', 'sub', sub));
  const bar = el('div', 'hpbar',
    `<i style="width:${Math.max(0, (hp / maxHp) * 100)}%"></i><span>♥ ${hp}/${maxHp}</span>`);
  node.append(bar, badgesNode);
  if (onClick) node.addEventListener('click', onClick);
  return node;
}

function combatScreen(state, actions) {
  const c = state.combat;
  const stage = el('div', 'stage');
  stage.append(el('div', 'garden', '♣ ❀ ♧ ✿ ♣ ❀ ♧ ✿ ♣'), el('div', 'sea'));
  const logBox = el('div', 'log');
  c.log.forEach((line) => logBox.append(el('div', '', line)));
  stage.append(logBox);
  if (state.selected != null) {
    stage.append(el('div', 'prompt', 'Choose a target — or press Esc to put the card back'));
  }
  stage.append(fighterNode({
    glyph: '🧑‍🌾', name: 'Wren, Tide Gardener', sub: `Turn ${c.turn} · ${c.powers.length} power${c.powers.length === 1 ? '' : 's'} rooted`,
    hp: state.hp, maxHp: state.maxHp, left: '6%',
    badgesNode: badges(c, true), hit: state.hitSlot === 'player',
  }));
  const spacing = c.enemies.length === 1 ? [58] : c.enemies.length === 2 ? [50, 70] : [44, 62, 80];
  c.enemies.forEach((e, i) => {
    const move = e.pattern[e.moveIdx % e.pattern.length];
    stage.append(fighterNode({
      glyph: e.glyph, name: e.name, sub: e.title, hp: e.hp, maxHp: e.maxHp,
      glyphSize: e.tier === 'boss' ? '168px' : e.tier === 'elite' ? '138px' : null,
      left: `${spacing[i]}%`, dead: e.hp <= 0, hit: state.hitSlot === i,
      intent: e.hp > 0 ? intentText(move, e.might) : '',
      intentKind: move.kind === 'def' ? 'def' : move.kind === 'atk' ? '' : 'buff',
      badgesNode: badges(e, false),
      targetable: state.selected != null && e.hp > 0,
      onClick: () => actions.targetEnemy(i),
    }));
  });
  state.floaters.forEach((f, i) => {
    const node = el('div', 'floater', f.text);
    node.style.color = f.color;
    node.style.left = f.slot === 'player' ? '252px'
      : `${(spacing[f.slot] / 100) * 1280 + 62}px`;
    node.style.top = `${238 + (i % 3) * 34}px`;
    stage.append(node);
  });
  const wrap = el('div', 'handwrap');
  const energy = el('div', 'energy');
  const orbs = el('div', 'orbs');
  for (let i = 0; i < Math.max(c.maxEnergy, c.energy); i++) {
    orbs.append(el('span', `orb${i < c.energy ? '' : ' spent'}`));
  }
  energy.append(orbs, el('div', 'elabel', `⚡ ${c.energy}/${c.maxEnergy} Energy`));
  wrap.append(energy);
  const piles = el('div', 'piles');
  piles.innerHTML =
    `<div class="pile">🂠 Deck<b>${c.drawPile.length}</b></div>` +
    `<div class="pile">Discard<b>${c.discard.length}</b></div>` +
    `<div class="pile">Exhaust<b>${c.exhausted.length}</b></div>`;
  wrap.append(piles);
  const hand = el('div', 'hand');
  const mid = (c.hand.length - 1) / 2;
  c.hand.forEach((card, i) => {
    const { cost } = cardFx(card);
    const node = cardElement(card, {
      key: i + 1, rotation: (i - mid) * 4.5,
      disabled: cost > c.energy || Boolean(c.over),
      onClick: () => actions.playHand(i),
    });
    if (state.selected === i) node.classList.add('lifted');
    hand.append(node);
  });
  wrap.append(hand);
  const end = el('button', 'endturn', 'End Turn<small>press E · foes act on their intents</small>');
  end.addEventListener('click', actions.endTurn);
  wrap.append(end);
  const tonics = el('div', 'tonics');
  state.tonics.forEach((id, i) => {
    const t = TONICS.find((x) => x.id === id);
    const btn = el('button', 'tonic', `${t.glyph} ${t.name}`);
    btn.title = t.text;
    btn.addEventListener('click', () => actions.useTonic(i));
    tonics.append(btn);
  });
  if (!state.tonics.length) tonics.append(el('span', 'pill', 'No tonics'));
  wrap.append(tonics);
  stage.append(wrap);
  return stage;
}
function mapScreen(state, actions) {
  const wrap = el('div', 'mapwrap');
  wrap.append(el('h2', '', '⚙ The Road Through the Garden ⚙'));
  wrap.append(el('div', 'actline',
    `${actName(Math.min(15, state.floor + 1))} · 15 floors · the Drowned Bell waits on floor 15 · choose a glowing room`));
  const map = el('div', 'map');
  // Floors run left to right toward the Bell; rooms branch up and down.
  const pos = (n) => {
    const row = state.map[n.floor - 1];
    const spread = row.length === 1 ? 0 : (n.index / (row.length - 1) - 0.5) * 360;
    return { x: 44 + (n.floor - 1) * (1032 / 14), y: 274 + spread + (n.x - 0.5) * 36 };
  };
  let lines = '';
  state.map.flat().forEach((n) => n.next.forEach((id) => {
    const target = state.map.flat().find((m) => m.id === id);
    const a = pos(n), b = pos(target);
    const walked = n.done && target.done;
    lines += `<line class="edge${walked ? ' walked' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  }));
  map.innerHTML = `<svg width="1120" height="548" viewBox="0 0 1120 548">${lines}</svg>`;
  state.map.flat().forEach((n) => {
    const p = pos(n);
    const open = state.openNodes.includes(n.id);
    const node = el('button',
      `node ${n.kind}${n.done ? ' done' : ''}${state.here === n.id ? ' here' : ''}${open ? ' open' : ''}`,
      `${NODE_GLYPH[n.kind]}<small>${n.floor}. ${NODE_LABEL[n.kind]}</small>`);
    node.style.left = `${p.x}px`; node.style.top = `${p.y}px`;
    if (open) node.addEventListener('click', () => actions.enterNode(n.id));
    else node.disabled = true;
    map.append(node);
  });
  wrap.append(map);
  wrap.append(el('div', 'legend',
    '<b>⚔</b> Fight &nbsp; <b>♞</b> Elite (relic) &nbsp; <b>☾</b> Rest &nbsp; <b>⚖</b> Shop &nbsp; <b>?</b> Event &nbsp; <b>♪</b> Boss'));
  return wrap;
}

function panel(children) {
  const node = el('div', 'panel');
  node.append(el('div', 'garden', '♣ ❀ ♧ ✿ ♣ ❀ ♧ ✿ ♣'));
  children.forEach((child) => node.append(child));
  return node;
}
function choiceBox(glyph, title, text, onClick, disabled) {
  const node = el('button', 'choicebox',
    `<div class="glyph">${glyph}</div><h3>${title}</h3><p>${text}</p>`);
  node.disabled = Boolean(disabled);
  if (onClick) node.addEventListener('click', onClick);
  return node;
}
function titleScreen(state, actions) {
  const start = el('button', 'bigbtn', '⚙ Begin the Run — Floor 1 of 15');
  start.addEventListener('click', actions.startRun);
  const glossary = el('div', 'glossary',
    '<span><b>∴ Salt</b> poison that ticks each turn</span>' +
    '<span><b>▼ Weak</b> deals 25% less</span>' +
    '<span><b>✦ Vulnerable</b> takes 50% more</span>' +
    '<span><b>▲ Might</b> +damage on every hit</span>' +
    '<span><b>🛡 Block</b> soaks this turn only</span>');
  return panel([
    el('h1', '', 'BRINE<b>CLOCK</b><br>GARDEN'),
    el('div', 'lede', 'Wren the tide gardener climbs a drowned clockwork garden to silence ' +
      'the Drowned Bell. Read every foe’s intent, spend 3 Energy a turn, and grow a deck ' +
      'that combos — Salt engines, exhaust payoffs, five-hit Glass Storms.'),
    el('div', 'numbers', '36 cards · 14 foes · 15 floors · 3 acts · 12 relics · 1 Drowned Bell'),
    start,
    el('div', 'lede', 'Mouse or keys 1–9 play cards · E ends the turn · seed ' + state.seed),
    glossary,
  ]);
}
function rewardScreen(state, actions) {
  const r = state.reward;
  const choices = el('div', 'choices');
  r.cards.forEach((id, i) => choices.append(cardElement({ id, upgraded: false },
    { key: i + 1, onClick: () => actions.takeReward(i) })));
  const skip = el('button', 'ghostbtn', 'Skip — keep the deck lean');
  skip.addEventListener('click', () => actions.takeReward(-1));
  const bits = [
    el('h2', '', r.kind === 'elite' ? '♞ Elite Felled — Choose a Card' : '⚔ Victory — Choose a Card'),
    el('div', 'numbers', `+${r.gold} gold${r.relic ? ` · relic: ${RELIC_BY_ID[r.relic].glyph} ${RELIC_BY_ID[r.relic].name}` : ''}${r.tonic ? ' · +1 tonic' : ''} · deck ${state.deck.length} cards`),
    choices, skip,
  ];
  return panel(bits);
}
function shopScreen(state, actions) {
  const shop = state.shop;
  const choices = el('div', 'choices');
  shop.cards.forEach((item, i) => choices.append(cardElement({ id: item.id, upgraded: false }, {
    price: item.sold ? 'SOLD' : item.price,
    disabled: item.sold || state.gold < item.price,
    onClick: () => actions.buyCard(i),
  })));
  const extras = el('div', 'choices');
  if (shop.relic) {
    const r = RELIC_BY_ID[shop.relic.id];
    extras.append(choiceBox(r.glyph, `${r.name} — ${shop.relic.sold ? 'SOLD' : shop.relic.price + ' gold'}`,
      r.text, () => actions.buyRelic(), shop.relic.sold || state.gold < shop.relic.price));
  }
  extras.append(choiceBox('✂', `Prune a Card — ${shop.removed ? 'DONE' : shop.removePrice + ' gold'}`,
    'Remove 1 card from your deck for the rest of the run.',
    () => actions.startRemove(), shop.removed || state.gold < shop.removePrice));
  const leave = el('button', 'bigbtn', 'Leave the Shop →');
  leave.addEventListener('click', actions.leaveRoom);
  return panel([
    el('h2', '', '⚖ The Barnacle Bazaar'),
    el('div', 'numbers', `You carry ${state.gold} gold · deck ${state.deck.length} cards`),
    choices, extras, leave,
  ]);
}
function restScreen(state, actions) {
  const heal = Math.floor(state.maxHp * 0.3);
  const choices = el('div', 'choices');
  choices.append(
    choiceBox('☾', `Rest — Heal ${heal}`, `Sleep under the glasshouse moon. HP ${state.hp} → ${Math.min(state.maxHp, state.hp + heal)}.`,
      () => actions.restHeal()),
    choiceBox('⚒', 'Tend — Upgrade a Card', 'Sharpen one card forever: +3 damage, +3 Block, +1 Salt/Might.',
      () => actions.startUpgrade()),
  );
  return panel([el('h2', '', '☾ A Quiet Glasshouse'), el('div', 'lede', 'The tide is out. Choose one.'), choices]);
}
function deckPickScreen(state, actions) {
  const list = el('div', 'decklist');
  state.deck.forEach((card, i) => {
    const { def, name, cost } = cardFx(card);
    const btn = el('button', 'mini', `${def.art} ${name} · ${cost}⚡ · ${cardText(card)}`);
    btn.disabled = state.deckPick === 'upgrade' && card.upgraded;
    btn.addEventListener('click', () => actions.pickDeckCard(i));
    list.append(btn);
  });
  const back = el('button', 'ghostbtn', '← Back');
  back.addEventListener('click', actions.backFromDeckPick);
  return panel([
    el('h2', '', state.deckPick === 'upgrade' ? '⚒ Choose a Card to Upgrade' : '✂ Choose a Card to Prune Away'),
    list, back,
  ]);
}
function eventScreen(state, actions) {
  const ev = state.event;
  const choices = el('div', 'choices');
  ev.choices.forEach((choice, i) => choices.append(
    choiceBox(choice.glyph, choice.label, choice.desc, () => actions.eventChoice(i))));
  return panel([
    el('div', 'numbers', `? Floor ${state.floor} · an event in the garden`),
    el('h2', '', `${ev.glyph} ${ev.title}`),
    el('div', 'lede', ev.text),
    choices,
  ]);
}
function endScreen(state, actions) {
  const won = state.screen === 'won';
  const again = el('button', 'bigbtn', won ? '⚙ Climb Again (new seed)' : '⚙ Try Again (new seed)');
  again.addEventListener('click', actions.restart);
  return panel([
    el('h1', '', won ? '♪ THE BELL<br><b>IS SILENT</b>' : '≈ THE TIDE<br><b>TAKES WREN</b>'),
    el('div', 'lede', won
      ? 'The Drowned Bell stops tolling. The garden drains, blooms, and — for the first time in a century — keeps ordinary time.'
      : `The garden closes over floor ${state.floor}. The deck is scattered to the brine, but the seed remembers the way.`),
    el('div', 'numbers',
      `Floors cleared ${won ? 15 : state.floor - 1}/15 · deck ${state.deck.length} cards · ` +
      `${state.relics.length} relics · ${state.gold} gold · ${state.kills} foes pruned · seed ${state.seed}`),
    again,
  ]);
}
export function render(state, actions) {
  const app = document.getElementById('app');
  app.innerHTML = '';
  if (state.screen !== 'title') app.append(topbar(state));
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, deckpick: deckPickScreen, event: eventScreen,
    won: endScreen, lost: endScreen,
  };
  app.append(screens[state.screen](state, actions));
  document.getElementById('status').textContent =
    `Brineclock Garden, ${state.screen}, floor ${state.floor}, HP ${state.hp} of ${state.maxHp}.`;
}
