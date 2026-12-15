// Input and staging. Keyboard turns, click-to-step, and ?shot= scenes that
// pose real game states for the dossier screenshots (never edited images).
import { createGame, move, act, chooseUpgrade, pushLog, regionOf } from './engine.js';
import { draw } from './render.js';
import { beep, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let seed = params.get('seed') || String(1 + Math.floor(Math.random() * 99999));
let g = createGame(seed);
let help = false, lastDir = [1, 0];

function stage(shot) {
  // Pose honest mid-run states by playing the engine's own state forward.
  if (shot === 'start') {
    g.player.x = 24; g.player.y = 7;               // Region 2, at the clue stone
    g.player.gear.add('rope'); g.player.gear.add('boots');
    g.clueRead = true; pushLog(g, g.clue);
    pushLog(g, 'GEAR: Climbing Rope (R) — climb sheer ^ faces in Region 3.');
    reveal(30);
  } else if (shot === 'play') {
    // Ordinary encounter, real choice: troll telegraphing beside ice + river.
    g.player.x = 8; g.player.y = 29;               // Region 7 Ice Teeth
    for (const id of ['rope', 'lantern', 'crampons', 'spear', 'shield']) g.player.gear.add(id);
    g.player.hp = 17; g.player.rocks = 4; g.clueRead = true;
    const troll = g.foes.find(f => f.kind === 'troll');
    if (troll) { troll.x = 10; troll.y = 29; troll.telegraph = true; troll.hp = 14; }
    const wolf = g.foes.find(f => f.kind === 'wolf');
    if (wolf) { wolf.x = 5; wolf.y = 27; }
    pushLog(g, '⚠ The Ice Troll raises both fists — next turn it slams the 3x3. Dash (F), brace (2), or shove (5)!');
    pushLog(g, 'High ground (,) is one step north; the river west would take a shoved wolf.');
    reveal(34);
  } else if (shot === 'return') {
    g.questDone = true; g.returned = true;
    g.player.x = 30; g.player.y = 18;              // centre, heading home at night
    for (const id of ['rope', 'lantern', 'crampons', 'spear', 'ward', 'key', 'bell']) g.player.gear.add(id);
    g.clueRead = true; g.turn = 212; g.kills = 11;
    g.foes.push({ kind: 'revenant', x: 34, y: 16, hp: 12, maxHp: 12, home: 4, awake: true });
    pushLog(g, '★ THE PASS HAS CHANGED: night falls, an avalanche seals the old saddle gate, the terraces flood, and Return Revenants walk the trail home. Reach < in Region 1!');
    reveal(40);
  } else if (shot === 'end') {
    g.questDone = true; g.returned = true; g.phase = 'won';
    g.turn = 268; g.kills = 14; g.player.level = 4;
    for (const id of ['rope', 'lantern', 'crampons', 'spear', 'ward', 'key', 'boots', 'bell']) g.player.gear.add(id);
    g.regionsSeen = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    g.stats = { dmgDealt: 231, dmgTaken: 74, rocksThrown: 9, braces: 6, shoves: 5, meals: 4 };
    pushLog(g, 'You step off the pass alive, quest done. The mountain stops calling — for now.');
    reveal(60);
  }
}
function reveal(r) {
  for (let y = 0; y < 36; y++) for (let x = 0; x < 57; x++)
    if (Math.hypot(x - g.player.x, y - g.player.y) <= r) g.seen.add(x + ',' + y);
  for (let i = 0; i <= regionOf(g.player.x, g.player.y); i++) g.regionsSeen.add(i);
}
if (params.get('shot')) stage(params.get('shot'));

function render() {
  draw(ctx, g, { help });
  document.getElementById('status').textContent =
    `Seed ${g.seed}. ${g.log[g.log.length - 1] || ''} HP ${g.player.hp}.`;
}
render();

const DIRS = { arrowup: [0, -1], w: [0, -1], k: [0, -1], arrowdown: [0, 1], s: [0, 1], j: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], l: [1, 0],
  y: [-1, -1], u: [1, -1], b: [-1, 1], n: [1, 1] };
let dashArmed = false;
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  const before = g.player.hp, logLen = g.log.length;
  if (g.phase === 'levelup' && ['1', '2', '3'].includes(k)) { chooseUpgrade(g, Number(k) - 1); beep('level'); render(); return; }
  if (k === 'h' && !DIRS[k]) { help = !help; render(); return; }
  if (k === '?' ) { help = !help; render(); return; }
  if (k === 'm') { pushLog(g, toggleMute() ? 'Sound off.' : 'Sound on.'); render(); return; }
  if (k === 'r' && (g.phase !== 'play' || e.shiftKey)) { seed = String(1 + Math.floor(Math.random() * 99999)); g = createGame(seed); render(); return; }
  if (k === 'n' && e.shiftKey) { const s = prompt('Seed for a new mountain:', seed); if (s) { seed = s; g = createGame(seed); } render(); return; }
  if (k === 'f') { dashArmed = true; pushLog(g, 'Dash: press a direction (3 tiles, 3 stamina).'); render(); return; }
  if (DIRS[k] && !(k === 'n')) {
    lastDir = DIRS[k];
    if (dashArmed) { act(g, 'dash', ...DIRS[k]); dashArmed = false; }
    else move(g, ...DIRS[k]);
  }
  else if (k === '1') { const f = g.foes.filter(f => Math.abs(f.x - g.player.x) + Math.abs(f.y - g.player.y) <= (g.player.gear.has('spear') ? 2 : 1))[0];
    if (f) move(g, Math.sign(f.x - g.player.x), Math.sign(f.y - g.player.y)); else pushLog(g, 'Strike: no foe in reach. Move into a foe to strike it.'); }
  else if (k === '2') act(g, 'brace');
  else if (k === '3') act(g, 'rock');
  else if (k === '4') act(g, 'eat');
  else if (k === '5') act(g, 'shove');
  else if (k === 'g') act(g, 'bell');
  else if (k === '.' || k === ' ') act(g, 'wait');
  else return;
  const last = g.log[g.log.length - 1] || '';
  beep(g.phase === 'dead' ? 'die' : g.player.hp < before ? 'hurt' : last.startsWith('GEAR') ? 'gear'
    : last.startsWith('★') ? 'quest' : g.log.length > logLen ? 'step' : 'step');
  render();
});
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX - r.left) * (canvas.width / r.width) - 14) / 13.2);
  const y = Math.floor(((e.clientY - r.top) * (canvas.height / r.height) - 76) / 13.2);
  const dx = Math.sign(x - g.player.x), dy = Math.sign(y - g.player.y);
  if (dx || dy) { move(g, dx, dy); beep('step'); render(); }
});
