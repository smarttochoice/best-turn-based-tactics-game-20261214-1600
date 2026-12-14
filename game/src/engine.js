// TIDEBELL TACTICS engine: pure state, no DOM. The world rule: after every
// full round the flood rises one height band. Low tiles flood (slow, hurting),
// bell towers push the water back. Height is armour, range and dry feet.
import { CLASSES, ENEMY_KINDS, MAPS, OBJECTIVES, RELICS, TERRAINS } from './data.js';

export const W = 12, H = 9;
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const key = (x, y) => x + ',' + y;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const cls = u => CLASSES.find(c => c.id === u.classId);

export function makeMap(def, rand) {
  const tiles = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const height = Math.max(0, Math.min(3, Math.round(3 - y / 3 + (rand() - 0.5) * 1.6)));
    let terrain = height >= 3 ? 'highland' : 'plain';
    const r = rand();
    if (r < 0.10) terrain = 'forest'; else if (r < 0.16) terrain = 'reef';
    else if (r < 0.20) terrain = 'rock'; else if (r < 0.24) terrain = 'bridge';
    tiles.push({ x, y, height, terrain });
  }
  const at = (x, y) => tiles[y * W + x];
  // Two bell towers on high ground, one shrine mid-map: the flood objectives.
  for (const [x, y] of [[2, 1], [9, 1]]) { const t = at(x, y); t.terrain = 'bell'; t.height = 3; }
  const sh = at(5 + Math.floor(rand() * 2), 4); sh.terrain = 'shrine'; sh.height = 2;
  for (let x = 0; x < W; x++) { at(x, H - 1).height = 0; at(x, 0).height = Math.max(2, at(x, 0).height); }
  return { tiles, at, def };
}

let uid = 1;
function makeUnit(classId, side, x, y, name, elite, relics) {
  const c = CLASSES.find(k => k.id === classId);
  const u = { id: uid++, classId, side, x, y, name: name || c.name, elite: !!elite,
    hp: c.hp + (elite ? 14 : 0), maxHp: c.hp + (elite ? 14 : 0), shield: 0,
    acted: false, cooldowns: [0, 0, 0], stunned: false, warded: false };
  if (side === 'player' && relics.includes(0)) { u.maxHp += 4; u.hp += 4; }
  if (side === 'player' && relics.includes(18)) { u.maxHp += 8; u.hp += 8; }
  if (side === 'player' && relics.includes(28)) u.shield = 8;
  return u;
}

export function newBattle({ mapIndex = 0, mode = 'campaign', relics = [], wave = 1, seedBonus = 0 }) {
  uid = 1;
  const def = MAPS[mapIndex % MAPS.length];
  const rand = rng(def.seed + seedBonus + wave * 7919);
  const map = makeMap(def, rand);
  const squad = ['bellkeeper', 'tideblade', 'archer', 'mender', 'bulwark', 'storm'];
  const units = squad.map((id, i) => makeUnit(id, 'player', 1 + (i % 3) * 2, 6 + Math.floor(i / 3), null, false, relics));
  const foeCount = mode === 'endless' ? 5 + wave : def.foes;
  for (let i = 0; i < foeCount; i++) {
    const kind = def.objective === 'boss' && i === 0
      ? ENEMY_KINDS[12 + (mapIndex % 6)]
      : ENEMY_KINDS[Math.floor(rand() * 12)];
    let x = 1 + Math.floor(rand() * 10), y = Math.floor(rand() * 3);
    while (units.some(u => u.x === x && u.y === y)) x = (x + 1) % W;
    const u = makeUnit(kind.classId, 'enemy', x, y, kind.name, kind.elite, relics);
    if (mode === 'endless') { u.maxHp += wave * 2; u.hp += wave * 2; }
    units.push(u);
  }
  const st = { map, def, mode, relics: [...relics], wave, units, round: 1, tide: -1,
    bellsRung: new Set(), shrineHeld: 0, log: [], floaters: [], over: null, score: 0,
    kills: 0, cursor: { x: 2, y: 6 }, selectedAbility: 0, revived: false };
  st.order = turnOrder(st); st.turnIdx = 0;
  log(st, def.name + ' — ' + OBJECTIVES[def.objective] + '. The flood rises every round.');
  return st;
}

export function turnOrder(st) {
  return st.units.filter(u => u.hp > 0)
    .sort((a, b) => (cls(b).speed + (b.side === 'player' && st.relics.includes(16) ? 2 : 0))
                  - (cls(a).speed + (a.side === 'player' && st.relics.includes(16) ? 2 : 0)) || a.id - b.id)
    .map(u => u.id);
}
export const active = st => st.units.find(u => u.id === st.order[st.turnIdx]) || null;
export const tileAt = (st, x, y) => st.map.at(x, y);
export const unitAt = (st, x, y) => st.units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
export const flooded = (st, t) => t.height <= st.tide && t.terrain !== 'bridge';
export function log(st, msg) { st.log.unshift(msg); st.log = st.log.slice(0, 7); }

export function moveRange(st, u) {
  const budget = cls(u).move + (u.side === 'player' && st.relics.includes(1) ? 1 : 0)
    - (u.side === 'player' && st.relics.includes(18) ? 1 : 0)
    + (u.side === 'player' && st.relics.includes(26) && st.tide >= 1 ? 1 : 0);
  const seen = new Map([[key(u.x, u.y), 0]]); const q = [{ x: u.x, y: u.y, c: 0 }];
  while (q.length) {
    const cur = q.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = tileAt(st, x, y);
      let cost = TERRAINS[t.terrain].move;
      if (flooded(st, t)) cost = u.side === 'player' && st.relics.includes(9) ? 1 : 3;
      const nc = cur.c + cost;
      if (nc > budget || cost >= 99) continue;
      const occ = unitAt(st, x, y);
      if (occ && occ.side !== u.side) continue;
      if (seen.has(key(x, y)) && seen.get(key(x, y)) <= nc) continue;
      seen.set(key(x, y), nc); q.push({ x, y, c: nc });
    }
  }
  for (const k of [...seen.keys()]) { const [x, y] = k.split(',').map(Number);
    const occ = unitAt(st, x, y); if (occ && occ.id !== u.id) seen.delete(k); }
  return seen;
}

export function forecast(st, attacker, target, abilityIdx = 0) {
  const ab = cls(attacker).abilities[abilityIdx];
  const [name, kind, range, power] = ab;
  const ta = tileAt(st, attacker.x, attacker.y), tt = tileAt(st, target.x, target.y);
  const heightEdge = ta.height - tt.height;
  let hit = 88 + heightEdge * 6 - TERRAINS[tt.terrain].cover;
  if (target.side === 'enemy' && st.relics.includes(27)) hit -= 10;
  if (target.side === 'player' && st.relics.includes(6) && tt.terrain === 'forest') hit -= 15;
  hit = Math.max(35, Math.min(100, hit));
  let dmg = Math.max(1, power + Math.floor(cls(attacker).atk / 3) - cls(target).def + heightEdge
    + (attacker.side === 'player' ? 2 : -2));
  if (attacker.side === 'player' && st.relics.includes(2) && dist(attacker, target) >= 3) dmg += 2;
  if (attacker.side === 'player' && st.relics.includes(11) && ta.terrain === 'highland') dmg += 1;
  if (attacker.side === 'player' && st.relics.includes(13) && attacker.hp < attacker.maxHp / 2) dmg += 3;
  const crit = 10 + (attacker.side === 'player' && st.relics.includes(4) ? 10 : 0);
  const why = tt.terrain === 'forest' ? 'kelp cover -20%' : heightEdge < 0 ? 'target holds high ground'
    : flooded(st, tt) ? 'target wading, easy mark' : 'open ground';
  return { name, kind, range, power, hit, dmg, crit, why, heightEdge,
    inRange: dist(attacker, target) <= range + (kind === 'pull' && attacker.side === 'player' && st.relics.includes(15) ? 1 : 0) };
}

function hurt(st, u, amount, source) {
  if (u.shield > 0) { const absorbed = Math.min(u.shield, amount); u.shield -= absorbed; amount -= absorbed; }
  u.hp -= amount;
  st.floaters.push({ x: u.x, y: u.y, text: '-' + amount, color: '#ff7a6b', t: 0 });
  if (u.hp <= 0) {
    if (u.side === 'player' && st.relics.includes(29) && !st.revived) {
      st.revived = true; u.hp = 1; log(st, 'Last Lighthouse revives ' + u.name + ' at 1 HP!');
    } else {
      u.hp = 0; log(st, u.name + ' falls to ' + source + '.');
      if (u.side === 'enemy') { st.kills++; st.score += u.elite ? 300 : 100; }
    }
  }
}

export function useAbility(st, attacker, target, abilityIdx, rand = Math.random) {
  const f = forecast(st, attacker, target, abilityIdx);
  const [name, kind] = cls(attacker).abilities[abilityIdx];
  attacker.cooldowns[abilityIdx] = cls(attacker).abilities[abilityIdx][4];
  if (kind === 'heal') {
    const amt = f.power + (attacker.side === 'player' && st.relics.includes(25) ? 4 : 0);
    target.hp = Math.min(target.maxHp, target.hp + amt);
    if (st.relics.includes(17)) target.stunned = false;
    st.floaters.push({ x: target.x, y: target.y, text: '+' + amt, color: '#8fe388', t: 0 });
    log(st, attacker.name + ' uses ' + name + ': ' + target.name + ' +' + amt + ' HP.');
    return { hit: true };
  }
  if (kind === 'shield') {
    target.shield += f.power; log(st, attacker.name + ' shields ' + target.name + ' (+' + f.power + ').');
    st.floaters.push({ x: target.x, y: target.y, text: 'SHIELD +' + f.power, color: '#9fd0ff', t: 0 });
    return { hit: true };
  }
  if (kind === 'ward') {
    for (const u of st.units.filter(u => u.hp > 0 && u.side === attacker.side && dist(u, target) <= 2)) {
      u.warded = true; if (st.relics.includes(20)) u.shield += 5;
    }
    log(st, attacker.name + ' wards the squad against floodwater.');
    return { hit: true };
  }
  if (kind === 'dash') { log(st, attacker.name + ' dashes with ' + name + '.'); return { hit: true, dash: true }; }
  const roll = rand() * 100;
  if (roll > f.hit) {
    const reason = f.why.includes('cover') ? 'missed — kelp cover' : f.heightEdge < 0 ? 'missed — high ground' : 'missed — target dodged';
    st.floaters.push({ x: target.x, y: target.y, text: 'MISS', color: '#ffd76b', t: 0 });
    log(st, attacker.name + ' ' + name + ' ' + reason + ' (' + f.hit + '% to hit).');
    return { hit: false, reason };
  }
  const crit = rand() * 100 < f.crit;
  const dmg = crit ? Math.round(f.dmg * 1.6) : f.dmg;
  const targets = kind === 'aoe'
    ? st.units.filter(u => u.hp > 0 && u.side !== attacker.side && dist(u, target) <= 1) : [target];
  for (const t of targets) hurt(st, t, dmg, name);
  log(st, attacker.name + ' ' + name + ' hits ' + target.name + ' for ' + dmg + (crit ? ' CRIT' : '') + ' (' + f.hit + '%).');
  if (kind === 'drain') attacker.hp = Math.min(attacker.maxHp, attacker.hp + Math.floor(dmg / 2));
  if (kind === 'stun' && target.hp > 0) { target.stunned = true; log(st, target.name + ' is stunned.'); }
  if ((kind === 'push' || kind === 'pull') && target.hp > 0
      && !(target.side === 'player' && st.relics.includes(5))) {
    const dx = Math.sign(target.x - attacker.x), dy = Math.sign(target.y - attacker.y);
    const s = kind === 'push' ? 1 : -1;
    const nx = target.x + dx * s, ny = target.y + dy * s;
    if (nx >= 0 && ny >= 0 && nx < W && ny < H && !unitAt(st, nx, ny)
        && TERRAINS[tileAt(st, nx, ny).terrain].move < 99) {
      target.x = nx; target.y = ny;
      log(st, target.name + (kind === 'push' ? ' shoved' : ' reeled') + (flooded(st, tileAt(st, nx, ny)) ? ' into floodwater!' : '.'));
    }
  }
  checkEnd(st);
  return { hit: true, dmg, crit };
}

export function endTurn(st) {
  const u = active(st);
  if (u && u.hp > 0) {
    const t = tileAt(st, u.x, u.y);
    if (t.terrain === 'bell' && !st.bellsRung.has(key(u.x, u.y))) {
      st.bellsRung.add(key(u.x, u.y));
      const push = st.relics.includes(7) ? 2 : 1;
      st.tide = Math.max(-1, st.tide - push);
      st.score += 150;
      log(st, u.name + ' RINGS THE BELL — flood pushed back ' + push + ' band(s)!');
      if (st.relics.includes(10)) for (const a of st.units.filter(a => a.side === 'player' && a.hp > 0)) a.hp = Math.min(a.maxHp, a.hp + 4);
      if (st.relics.includes(21)) for (const e of st.units.filter(e => e.side !== u.side && e.hp > 0 && dist(e, u) <= 1)) e.stunned = true;
    }
    if (flooded(st, t) && !u.warded) {
      const dmg = u.side === 'player' && st.relics.includes(0) ? 1 : 2;
      hurt(st, u, dmg, 'floodwater'); log(st, u.name + ' takes ' + dmg + ' flood damage. Climb!');
    }
    u.acted = true;
  }
  st.turnIdx++;
  while (st.turnIdx < st.order.length) {
    const n = active(st);
    if (n && n.hp > 0) break;
    st.turnIdx++;
  }
  if (st.turnIdx >= st.order.length) newRound(st);
  checkEnd(st);
  return active(st);
}

function newRound(st) {
  st.round++; st.tide = Math.min(2, st.tide + 1);
  for (const u of st.units) {
    u.acted = false; u.warded = false;
    u.cooldowns = u.cooldowns.map(c => Math.max(0, c - 1));
    if (u.side === 'player' && st.relics.includes(3) && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + 2);
  }
  const shrine = st.units.find(u => u.hp > 0 && u.side === 'player'
    && tileAt(st, u.x, u.y).terrain === 'shrine');
  st.shrineHeld = shrine ? st.shrineHeld + 1 : 0;
  log(st, 'Round ' + st.round + ' — the flood rises to height ' + st.tide + '. Low ground drowns.');
  st.order = turnOrder(st); st.turnIdx = 0;
}

export function checkEnd(st) {
  if (st.over) return st.over;
  const players = st.units.filter(u => u.side === 'player' && u.hp > 0);
  const foes = st.units.filter(u => u.side === 'enemy' && u.hp > 0);
  const win = why => { st.over = { win: true, why }; st.score += 500 + players.length * 50; };
  const lose = why => { st.over = { win: false, why }; };
  if (!players.length) lose('The squad drowned with the bells silent.');
  else if (st.def.objective === 'bells' && st.bellsRung.size >= 2) win('Both bells ring — the water retreats.');
  else if (st.def.objective === 'shrine' && st.shrineHeld >= 3) win('The shrine held for 3 rounds.');
  else if (st.def.objective === 'survive' && st.round > 6) win('You outlasted the flood.');
  else if (st.mode === 'puzzle' && st.round > 6) lose('Six rounds gone, bells un rung.');
  else if (!foes.length) win('The tideborn force is routed. The map ends, dry.');
  else if (st.round > st.def.rounds + 6) lose('The water took the whole map.');
  if (st.over && st.relics.includes(22)) st.score = Math.round(st.score * 1.25);
  return st.over;
}

// Enemy / autoplay brain: climb out of flood, ring nothing, hit the weakest
// reachable target with the strongest ready ability, else advance uphill.
export function aiTurn(st, rand = Math.random) {
  const u = active(st);
  if (!u || st.over) return;
  if (u.stunned) { u.stunned = false; log(st, u.name + ' is stunned and loses the turn.'); endTurn(st); return; }
  const foes = st.units.filter(t => t.hp > 0 && t.side !== u.side);
  const allies = st.units.filter(t => t.hp > 0 && t.side === u.side);
  const hurtAlly = allies.filter(t => t.hp < t.maxHp * 0.55).sort((a, b) => a.hp - b.hp)[0];
  const healIdx = cls(u).abilities.findIndex((a, i) => a[1] === 'heal' && u.cooldowns[i] === 0);
  if (hurtAlly && healIdx >= 0 && dist(u, hurtAlly) <= cls(u).abilities[healIdx][2]) {
    useAbility(st, u, hurtAlly, healIdx, rand); endTurn(st); return;
  }
  const reach = moveRange(st, u);
  let best = null;
  for (const k of reach.keys()) {
    const [x, y] = k.split(',').map(Number);
    const t = tileAt(st, x, y);
    for (const foe of foes) {
      for (let i = 0; i < 3; i++) {
        const ab = cls(u).abilities[i];
        if (u.cooldowns[i] > 0 || ['heal','shield','ward','dash'].includes(ab[1])) continue;
        const d = Math.abs(x - foe.x) + Math.abs(y - foe.y);
        if (d > ab[2] || d === 0) continue;
        const score = ab[3] * 2 - foe.hp * 0.3 + t.height * 3 - (flooded(st, t) ? 25 : 0);
        if (!best || score > best.score) best = { x, y, foe, i, score };
      }
    }
  }
  if (best) {
    u.x = best.x; u.y = best.y;
    useAbility(st, u, best.foe, best.i, rand);
  } else {
    let dest = { x: u.x, y: u.y }, bestScore = -1e9;
    for (const k of reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      const t = tileAt(st, x, y);
      const nearest = Math.min(...foes.map(f => Math.abs(x - f.x) + Math.abs(y - f.y)), 99);
      const bellBonus = u.side === 'player' && t.terrain === 'bell' && !st.bellsRung.has(key(x, y)) ? 40 : 0;
      const score = -nearest * 4 + t.height * 5 - (flooded(st, t) ? 60 : 0) + bellBonus;
      if (score > bestScore) { bestScore = score; dest = { x, y }; }
    }
    u.x = dest.x; u.y = dest.y;
    log(st, u.name + ' moves to high ground (' + dest.x + ',' + dest.y + ').');
  }
  endTurn(st);
}

export function autoplay(st, maxTurns = 400, seed = 42) {
  const rand = rng(seed); let turns = 0;
  while (!st.over && turns < maxTurns) { aiTurn(st, rand); turns++; checkEnd(st); }
  return { turns, over: st.over, round: st.round, kills: st.kills, score: st.score,
    playersAlive: st.units.filter(u => u.side === 'player' && u.hp > 0).length };
}

export function draftRelics(st, rand = Math.random) {
  const pool = RELICS.filter(r => !st.relics.includes(r.id));
  const picks = [];
  while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return picks;
}
