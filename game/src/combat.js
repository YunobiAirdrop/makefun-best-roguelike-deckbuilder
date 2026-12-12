// Combat rules: energy, draw/discard/exhaust, Block, Salt/Weak/Vulnerable/
// Might, powers, relic hooks and enemy intent cycles. Pure state in, events out.
import { CARD_BY_ID, cardFx } from './cards.js';
import { ENEMY_BY_ID, scaleHp } from './enemies.js';

export function log(state, line) {
  state.combat.log.unshift(line);
  state.combat.log = state.combat.log.slice(0, 6);
}
export function floater(state, slot, text, color) {
  state.floaters.push({ slot, text, color, id: Math.random().toString(36).slice(2) });
}
const has = (state, relic) => state.relics.includes(relic);

export function startCombat(state, enemyIds, kind) {
  const enemies = enemyIds.map((id) => {
    const def = ENEMY_BY_ID[id];
    const hp = scaleHp(def.hp, state.floor, kind);
    return {
      defId: id, name: def.name, title: def.title, glyph: def.glyph, tier: def.tier,
      hp, maxHp: hp, block: 0, salt: 0, weak: 0, vuln: 0, might: 0,
      pattern: def.pattern, moveIdx: 0,
    };
  });
  state.combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3,
    hand: [], drawPile: state.rng.shuffle(state.deck.map((c) => ({ ...c }))),
    discard: [], exhausted: [], block: 0, might: 0, weak: 0, vuln: 0, salt: 0,
    powers: [], energyNext: 0, blockNext: 0, firstAttackUsed: false,
    secondBellUsed: false, over: null, log: [],
  };
  const c = state.combat;
  if (has(state, 'anchor')) c.block += 6;
  if (has(state, 'tidekey')) c.energy += 1;
  if (has(state, 'glassslipper')) enemies.forEach((e) => { if (e.tier !== 'normal') e.weak += 2; });
  drawCards(state, has(state, 'hourglass') ? 6 : 5);
  log(state, kind === 'boss' ? 'The Drowned Bell tolls. The tide comes in.'
    : kind === 'elite' ? 'An elite bars the garden path!' : 'The garden stirs…');
  return c;
}
export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = state.rng.shuffle(c.discard);
      c.discard = [];
      log(state, 'Discard shuffled back into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}
export function needsTarget(fx) {
  return !fx.aoe && !fx.dmgPerSalt &&
    Boolean(fx.dmg || fx.salt || fx.weak || fx.vuln);
}
function damageNumber(raw, attacker, defender) {
  let dmg = raw + (attacker.might || 0);
  if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
export function hitEnemy(state, enemy, raw, slot) {
  const c = state.combat;
  const crown = c.powers.includes('crown') ? 2 : 0;
  const dmg = damageNumber(raw + crown, c, enemy);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  floater(state, slot, blocked && dmg - blocked === 0 ? `🛡 ${dmg}` : `-${dmg - blocked}`, '#ffb59d');
  if (enemy.hp <= 0) { enemy.hp = 0; log(state, `${enemy.name} is pruned from the garden.`); }
  return dmg - blocked;
}
export function hitPlayer(state, raw, attacker) {
  const c = state.combat;
  const dmg = damageNumber(raw, attacker, c);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  state.hp -= dmg - blocked;
  floater(state, 'player', blocked && dmg - blocked === 0 ? `🛡 ${dmg}` : `-${dmg - blocked}`, '#ff8a5c');
  if (has(state, 'thornmail') && dmg - blocked > 0 && attacker.hp > 0) attacker.hp -= 2;
  if (state.hp <= 0) {
    if (has(state, 'secondbell') && !c.secondBellUsed) {
      c.secondBellUsed = true; state.hp = 1;
      log(state, 'The Second Bell rings — you stand back up at 1 HP!');
      floater(state, 'player', '♪ 1 HP', '#ffd98a');
    } else { state.hp = 0; c.over = 'lost'; }
  }
  return dmg - blocked;
}

export function playCard(state, handIndex, targetIndex) {
  const c = state.combat;
  const card = c.hand[handIndex];
  if (!card || c.over) return { ok: false };
  const { def, fx, name, cost } = cardFx(card);
  if (cost > c.energy) return { ok: false, reason: 'energy' };
  const alive = c.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.hp > 0);
  if (needsTarget(fx) && (targetIndex == null || !c.enemies[targetIndex]?.hp)) {
    if (alive.length === 1) targetIndex = alive[0].i;
    else return { ok: false, reason: 'target' };
  }
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  const events = { played: name, type: def.type, hit: false, big: false };
  const targets = fx.aoe ? alive : targetIndex != null ? [{ e: c.enemies[targetIndex], i: targetIndex }] : [];
  if (fx.exhaustHand && c.hand.length) {
    const victim = c.hand.slice().sort((a, b) => CARD_BY_ID[b.id].cost - CARD_BY_ID[a.id].cost)[0];
    c.hand.splice(c.hand.indexOf(victim), 1);
    c.exhausted.push(victim);
    log(state, `Composted ${CARD_BY_ID[victim.id].name}.`);
    onExhaust(state);
  }
  if (fx.dmgPerSalt) {
    const total = c.enemies.reduce((sum, e) => sum + (e.hp > 0 ? e.salt : 0), 0);
    if (alive.length) { hitEnemy(state, alive[0].e, total, alive[0].i); events.hit = true; events.big = total >= 12; }
    log(state, `Salt Harvest reaps ${total} Salt.`);
  }
  if (fx.dmg) {
    for (const { e, i } of targets) {
      for (let h = 0; h < (fx.hits || 1) && e.hp > 0; h++) hitEnemy(state, e, fx.dmg, i);
    }
    events.hit = true; events.big = fx.dmg * (fx.hits || 1) >= 14;
    if (def.type === 'attack' && !c.firstAttackUsed) {
      c.firstAttackUsed = true;
      if (has(state, 'saltcellar') && targets[0]) targets[0].e.salt += 3;
    }
  }
  for (const { e } of targets) {
    if (fx.salt) e.salt += fx.salt;
    if (fx.weak) e.weak += fx.weak;
    if (fx.vuln) e.vuln += fx.vuln;
  }
  if (fx.block) { c.block += fx.block; floater(state, 'player', `🛡 +${fx.block}`, '#9fd8ff'); }
  if (fx.blockPerHand) { const b = c.hand.length * fx.blockPerHand; c.block += b; floater(state, 'player', `🛡 +${b}`, '#9fd8ff'); }
  if (fx.blockNext) c.blockNext += fx.blockNext;
  if (fx.might) { c.might += fx.might; floater(state, 'player', `▲ Might +${fx.might}`, '#ffd98a'); }
  if (fx.heal) { state.hp = Math.min(state.maxHp, state.hp + fx.heal); floater(state, 'player', `✚ +${fx.heal}`, '#b6f09a'); }
  if (fx.selfHarm) state.hp = Math.max(1, state.hp - fx.selfHarm);
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.power) {
    c.powers.push(fx.power);
    if (has(state, 'bellrope')) c.block += 5;
    log(state, `${name} takes root.`);
  }
  if (fx.draw) drawCards(state, fx.draw);
  if (fx.exhaust) { c.exhausted.push(card); onExhaust(state); }
  else if (!fx.power) c.discard.push(card);
  log(state, `Played ${name}.`);
  checkWin(state);
  return { ok: true, ...events };
}
function onExhaust(state) {
  const c = state.combat;
  if (c.powers.includes('engine')) { c.energy += 1; drawCards(state, 1); log(state, 'Tidal Engine turns: +1 Energy, draw 1.'); }
}
export function checkWin(state) {
  const c = state.combat;
  if (!c.over && c.enemies.every((e) => e.hp <= 0)) c.over = 'won';
  return c.over;
}
export function useTonic(state, index) {
  const c = state.combat;
  const tonic = state.tonics[index];
  if (!tonic || !c || c.over) return false;
  state.tonics.splice(index, 1);
  if (tonic === 'heal') state.hp = Math.min(state.maxHp, state.hp + 12);
  if (tonic === 'blast') c.enemies.forEach((e, i) => { if (e.hp > 0) hitEnemy(state, e, 14, i); });
  if (tonic === 'energy') { c.energy += 2; drawCards(state, 2); }
  log(state, 'Tonic used.');
  checkWin(state);
  return true;
}

// End turn: hand discards, Salt ticks, each foe performs its telegraphed
// intent, statuses decay, then a fresh hand of 5 and 3 Energy wash in.
export function endTurn(state) {
  const c = state.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  const saltTicks = c.powers.includes('cathedral') ? 2 : 1;
  for (const [i, e] of c.enemies.entries()) {
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.salt > 0) {
      const tick = e.salt * saltTicks;
      e.hp = Math.max(0, e.hp - tick);
      floater(state, i, `∴ -${tick}`, '#b6f09a');
      e.salt -= 1;
      log(state, `Salt eats ${e.name} for ${tick}.`);
      if (e.hp <= 0) { log(state, `${e.name} dissolves into brine.`); continue; }
    }
    const move = e.pattern[e.moveIdx % e.pattern.length];
    e.moveIdx += 1;
    if (move.kind === 'atk') {
      for (let h = 0; h < (move.hits || 1) && !c.over; h++) hitPlayer(state, move.val, e);
      log(state, `${e.name}: ${move.label}.`);
    } else if (move.kind === 'def') { e.block += move.val; log(state, `${e.name} gains ${move.val} Block.`); }
    else if (move.kind === 'buff') { e.might += move.val; log(state, `${e.name} gains ${move.val} Might.`); }
    else if (move.kind === 'debuff') { c.weak += move.val; log(state, `You are Weak ${move.val}.`); }
    else if (move.kind === 'salt') { c.salt += move.val; log(state, `Salt ${move.val} crusts your leaves.`); }
    else if (move.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + move.val); floater(state, i, `✚ +${move.val}`, '#b6f09a'); }
    if (e.weak > 0) e.weak -= 1;
    if (e.vuln > 0) e.vuln -= 1;
    if (c.over) return;
  }
  if (checkWin(state)) return;
  c.turn += 1;
  c.block = c.blockNext; c.blockNext = 0;
  if (c.salt > 0) {
    state.hp -= c.salt;
    floater(state, 'player', `∴ -${c.salt}`, '#b6f09a');
    c.salt -= 1;
    if (state.hp <= 0) { state.hp = 0; c.over = 'lost'; return; }
  }
  c.energy = c.maxEnergy + c.energyNext; c.energyNext = 0;
  if (c.powers.includes('sun')) c.energy += 1;
  if (has(state, 'moonphase') && c.turn % 3 === 0) c.energy += 1;
  drawCards(state, 5 + (c.powers.includes('pollen') ? 1 : 0));
  log(state, `Turn ${c.turn} — the tide turns.`);
}
export function goldReward(state, kind) {
  const base = kind === 'boss' ? 120 : kind === 'elite' ? state.rng.int(45, 65) : state.rng.int(16, 28);
  return Math.round(base * (has(state, 'goldkelp') ? 1.25 : 1));
}
