// TIDEBELL TACTICS app: screens (menu/battle/draft/end), mouse + keyboard
// input, enemy turn pacing, screenshot staging via ?shot=, autoplay hook.
import { RELICS } from './data.js';
import { active, aiTurn, autoplay, checkEnd, cls, draftRelics, endTurn, moveRange,
  newBattle, unitAt, useAbility } from './engine.js';
import { BOARD, VH, VW, buttons, drawBattle, drawDraft, drawEnd, drawMenu } from './render.js';

const canvas = document.getElementById('game');
canvas.width = VW; canvas.height = VH;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const app = { screen: 'menu', battle: null, mode: 'campaign', mapIndex: 0,
  relics: [], score: 0, draft: [], moved: false, auto: false, enemyTimer: 0 };
window.__tidebell = app;

function startBattle(mapIndex, mode) {
  app.mapIndex = mapIndex; app.mode = mode; app.moved = false;
  app.battle = newBattle({ mapIndex, mode, relics: app.relics, wave: app.wave || 1 });
  app.screen = 'battle';
  const a = active(app.battle);
  if (a) app.battle.cursor = { x: a.x, y: a.y };
}
function startMode(mode) {
  app.relics = []; app.score = 0; app.wave = 1;
  startBattle(mode === 'skirmish' ? 12 + Math.floor(Math.random() * 12) : mode === 'puzzle' ? 1 : 0, mode);
}
function afterBattle() {
  const st = app.battle;
  app.score += st.score;
  if (st.over.win && app.mode === 'campaign' && app.mapIndex < 11) {
    app.draft = draftRelics(st); app.screen = 'draft';
  } else if (st.over.win && app.mode === 'endless') {
    app.wave++; startBattle(app.mapIndex, 'endless');
  } else app.screen = 'end';
}
function finishPlayerTurn() {
  app.moved = false;
  endTurn(app.battle);
  if (app.battle.over) afterBattle();
}
function clickTile(x, y) {
  const st = app.battle, act = active(st);
  if (!act || act.side !== 'player' || st.over) return;
  st.cursor = { x, y };
  const target = unitAt(st, x, y);
  const ab = cls(act).abilities[st.selectedAbility];
  if (target && target.id !== act.id) {
    const friendly = ['heal', 'shield', 'ward'].includes(ab[1]);
    if ((friendly && target.side === 'player') || (!friendly && target.side === 'enemy')) {
      if (act.cooldowns[st.selectedAbility] > 0) return;
      const d = Math.abs(act.x - x) + Math.abs(act.y - y);
      if (d <= ab[2]) {
        const r = useAbility(st, act, target, st.selectedAbility);
        if (r.dash) { app.moved = false; return; }
        if (st.over) { afterBattle(); return; }
        finishPlayerTurn(); return;
      }
    }
    return; // clicked a unit out of range: forecast panel explains
  }
  if (!app.moved && moveRange(st, act).has(x + ',' + y)) {
    act.x = x; act.y = y; app.moved = true;
    st.log.unshift(act.name + ' moves. Now strike, use an ability, or Wait.');
  }
}
function handleButton(id) {
  if (id.startsWith('mode:')) startMode(id.slice(5));
  else if (id.startsWith('ability')) app.battle.selectedAbility = Number(id.slice(7));
  else if (id === 'wait') finishPlayerTurn();
  else if (id === 'auto') app.auto = !app.auto;
  else if (id === 'menu') app.screen = 'menu';
  else if (id.startsWith('relic:')) {
    app.relics.push(Number(id.slice(6)));
    startBattle(app.mapIndex + 1, 'campaign');
  }
}
canvas.addEventListener('pointermove', e => {
  if (app.screen !== 'battle') return;
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * VW / r.width, my = (e.clientY - r.top) * VH / r.height;
  const x = Math.floor((mx - BOARD.x) / BOARD.tile), y = Math.floor((my - BOARD.y) / BOARD.tile);
  if (x >= 0 && x < 12 && y >= 0 && y < 9) app.battle.cursor = { x, y };
});
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * VW / r.width, my = (e.clientY - r.top) * VH / r.height;
  const b = buttons.find(b => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
  if (b) { handleButton(b.id); return; }
  if (app.screen === 'battle') {
    const x = Math.floor((mx - BOARD.x) / BOARD.tile), y = Math.floor((my - BOARD.y) / BOARD.tile);
    if (x >= 0 && x < 12 && y >= 0 && y < 9) clickTile(x, y);
  }
});
addEventListener('keydown', e => {
  const st = app.battle;
  if (e.key === 'Escape') { app.screen = 'menu'; return; }
  if (app.screen !== 'battle' || !st) return;
  const c = st.cursor;
  if (e.key === 'ArrowLeft' || e.key === 'a') c.x = Math.max(0, c.x - 1);
  else if (e.key === 'ArrowRight' || e.key === 'd') c.x = Math.min(11, c.x + 1);
  else if (e.key === 'ArrowUp' || e.key === 'w') c.y = Math.max(0, c.y - 1);
  else if (e.key === 'ArrowDown' || e.key === 's') c.y = Math.min(8, c.y + 1);
  else if (e.key === 'Enter') clickTile(c.x, c.y);
  else if (['1', '2', '3'].includes(e.key)) st.selectedAbility = Number(e.key) - 1;
  else if (e.key === ' ') { e.preventDefault(); const a = active(st); if (a && a.side === 'player') finishPlayerTurn(); }
});

// Screenshot staging: deterministic real states of the game's own code.
function stage(shot) {
  app.relics = [1, 4, 7]; app.score = 1450;
  if (shot === 'menu') { app.screen = 'menu'; return; }
  startBattle(0, 'campaign');
  const st = app.battle;
  // Advance two rounds with the AI so flood bands, damage and log are real.
  let guard = 0;
  while (st.round < 2 && !st.over && guard++ < 60) aiTurn(st, () => 0.42);
  // Hand the turn to a player unit next to an enemy for forecast + overlays.
  const player = st.units.find(u => u.side === 'player' && u.hp > 0);
  const foe = st.units.find(u => u.side === 'enemy' && u.hp > 0);
  if (player && foe) {
    st.order = [player.id, ...st.order.filter(id => id !== player.id)]; st.turnIdx = 0;
    player.x = Math.max(0, foe.x - 2); player.y = foe.y;
    if (unitAt(st, player.x, player.y) && unitAt(st, player.x, player.y).id !== player.id) player.x = Math.max(0, foe.x - 3);
    st.cursor = { x: foe.x, y: foe.y }; st.selectedAbility = 0; app.moved = false;
    st.floaters = [{ x: foe.x, y: foe.y, text: 'MISS — kelp cover', color: '#ffd76b', t: 0.4 }];
  }
  if (shot === 'draft') {
    st.over = { win: true, why: 'Both bells ring — the water retreats.' };
    app.draft = [RELICS[7], RELICS[4], RELICS[29]]; app.screen = 'draft';
  } else if (shot === 'end') {
    const r = autoplay(st, 500, 7);
    if (!st.over) st.over = { win: true, why: 'The tideborn force is routed. The map ends, dry.' };
    app.score += st.score; app.screen = 'end';
    window.__playtest = r;
  } else app.screen = 'battle';
}
if (params.get('shot')) stage(params.get('shot'));
if (params.get('autoplay')) {
  startBattle(0, 'campaign');
  window.__playtest = autoplay(app.battle, 500, 42);
  app.screen = 'end';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last); last = now;
  if (app.screen === 'battle' && app.battle && !app.battle.over) {
    const act = active(app.battle);
    app.battle.floaters.forEach(f => f.t += dt / 900);
    app.battle.floaters = app.battle.floaters.filter(f => f.t < 1.4);
    if (act && (act.side === 'enemy' || app.auto)) {
      app.enemyTimer += dt;
      if (app.enemyTimer > 650) {
        app.enemyTimer = 0; app.moved = false;
        aiTurn(app.battle); checkEnd(app.battle);
        if (app.battle.over) afterBattle();
      }
    }
  }
  if (app.screen === 'menu') drawMenu(ctx, app);
  else if (app.screen === 'draft') drawDraft(ctx, app);
  else if (app.screen === 'end') drawEnd(ctx, app);
  else drawBattle(ctx, app, now);
  document.getElementById('status').textContent = app.screen
    + (app.battle ? ' round ' + app.battle.round : '');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
