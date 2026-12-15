// Turn engine: seeded 9-region pass, one quest per seed, a true clue, gear
// that gates danger, tactical ordinary encounters, and a changed return.
import { Rng, clamp, dist } from './rng.js';
import { REGIONS, GEAR, ENEMIES, QUESTS, INSCRIPTIONS, WEATHERS, UPGRADES } from './data.js';

export const RW = 19, RH = 12;            // one region
export const W = RW * 3, H = RH * 3;     // nine regions, 57x36
const key = (x, y) => x + ',' + y;
export const regionOf = (x, y) => Math.floor(y / RH) * 3 + Math.floor(x / RW); // 0..8

export function createGame(seedText = '1') {
  const seed = String(seedText || '1');
  const rng = new Rng('mountain:' + seed);
  const questId = ['relic', 'curse', 'beast'][rng.int(3)];
  const weather = WEATHERS[rng.int(WEATHERS.length)];
  const g = {
    seed, rng, questId, weather, turn: 0, phase: 'play', // play|levelup|won|dead
    tiles: new Map(), seen: new Set(), items: [], foes: [], log: [],
    returned: false, questDone: false, curseLeft: questId === 'curse' ? 3 : 0,
    kills: 0, regionsSeen: new Set([0]), bellUsedIn: new Set(), clueRead: false,
    player: { x: 2, y: H - 3, hp: 26, maxHp: 26, stam: 10, maxStam: 10, level: 1, xp: 0,
      rations: 3, rocks: 5, gear: new Set(), dmg: 4, sightBonus: 0, braced: false, dashFree: false },
    stats: { dmgDealt: 0, dmgTaken: 0, rocksThrown: 0, braces: 0, shoves: 0, meals: 0 },
  };
  genPass(g);
  placeQuest(g);
  g.clue = makeClue(g);
  log(g, `Seed ${seed} — ${QUESTS[questId].title}. Weather: ${weather.name}.`);
  log(g, 'Read the clue stone (!) in Region 2. It never lies.');
  log(g, 'Move: WASD/arrows or click. 1 strike 2 brace 3 rock 4 eat 5 shove F dash.');
  updateSeen(g);
  return g;
}

function tile(g, x, y) { return g.tiles.get(key(x, y)) || '#'; }
function set(g, x, y, c) { if (x >= 0 && y >= 0 && x < W && y < H) g.tiles.set(key(x, y), c); }
export function tileAt(g, x, y) { return tile(g, x, y); }
function log(g, s) { g.log.push(s); if (g.log.length > 60) g.log.shift(); }
export { log as pushLog };

function genPass(g) {
  const rng = g.rng;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(g, x, y, '#');
  // Carve each region: open floor with biome texture, walls on the seams,
  // and a guaranteed gate gap on every shared edge so all 9 connect.
  for (let r = 0; r < 9; r++) {
    const ox = (r % 3) * RW, oy = Math.floor(r / 3) * RH, biome = REGIONS[r].biome;
    for (let y = 1; y < RH - 1; y++) for (let x = 1; x < RW - 1; x++) {
      let c = '.';
      const roll = rng.next();
      if (biome === 'pine' && roll < 0.10) c = 'T';
      else if (biome === 'hollow' && roll < 0.07) c = ';';
      else if (biome === 'cliff' && roll < 0.16) c = ';';
      else if (biome === 'saddle' && roll < 0.06) c = '"';
      else if (biome === 'cave' && roll < 0.13) c = '#';
      else if (biome === 'terraces' && y % 3 === 0 && roll < 0.55) c = '~';
      else if (biome === 'ice' && roll < 0.42) c = '=';
      else if (biome === 'stair' && roll < 0.10) c = '#';
      else if (biome === 'summit' && roll < 0.12) c = '^';
      else if (roll < 0.025) c = '%';
      set(g, ox + x, oy + y, c);
    }
    // a little high ground (,) in every region: +damage, a real choice
    for (let i = 0; i < 5; i++) set(g, ox + rng.range(2, RW - 3), oy + rng.range(2, RH - 3), ',');
    // gates to east and south neighbours
    if (r % 3 < 2) { const gy = oy + rng.range(3, RH - 4); set(g, ox + RW - 1, gy, '+'); set(g, ox + RW, gy, '.'); set(g, ox + RW - 2, gy, '.'); }
    if (r < 6) { const gx = ox + rng.range(3, RW - 4); set(g, gx, oy + RH - 1, '+'); set(g, gx, oy + RH, '.'); set(g, gx, oy + RH - 2, '.'); }
  }
  // Region order is a climb: start bottom-left (region 1 tile at SW for the
  // story) — remap by placing the player in region index 6 visually? No: keep
  // numbers honest on the minimap (1 top-left .. 9 bottom-right) but start in
  // Region 1 and climb toward 9. Player start:
  g.player.x = 2; g.player.y = 2;
  set(g, 1, 1, '<'); set(g, 2, 1, '.'); set(g, 1, 2, '.'); set(g, 2, 2, '.');
  // Gear gates: a cliff wall inside Region 3, cave dark is sight-based,
  // an ice wall of teeth in Region 7, shrine gate in Region 9.
  const cliffX = 2 * RW + 9;
  for (let y = 1; y < RH - 1; y++) if (y !== 5) set(g, cliffX, y, '^');
  set(g, cliffX, 5, '^'); // the rope pitch: only rope crosses
  const iceX = 2 * RW + 9, iceY = 2 * RH;
  for (let y = 1; y < RH - 1; y++) set(g, iceX, iceY + y, y === 6 ? '=' : '^');
  // shrine ring in region 9
  const sx = 2 * RW + 13, sy = 2 * RH + 5;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) set(g, sx + dx, sy + dy, '#');
  set(g, sx - 2, sy, 'G'); g.shrine = { x: sx, y: sy }; // G: Sun-Key gate
  // Gear placement: each gate's answer lies before the gate.
  const put = (id, r, dx, dy) => { const x = (r % 3) * RW + dx, y = Math.floor(r / 3) * RH + dy;
    set(g, x, y, '.'); g.items.push({ kind: 'gear', id, x, y }); };
  put('rope', 1, 14, 3);        // Region 2, before Rope Cliff
  put('lantern', 3, 4, 8);      // Region 4, before the cave (5 is centre)
  put('crampons', 5, 14, 8);    // Region 6, before Ice Teeth (7)
  put('spear', 4, 15, 3);       // cave cache
  put('ward', 3, 15, 3);
  put('key', 7, 4, 3);          // Wraith Stair holds the Sun Key
  put('boots', 0, 15, 9); put('shield', 5, 4, 3);
  put('cloak', 6, 4, 9); put('bell', 8, 4, 9);
  // caches
  for (let r = 0; r < 9; r++) for (let i = 0; i < 2; i++) {
    const x = (r % 3) * RW + rng.range(2, RW - 3), y = Math.floor(r / 3) * RH + rng.range(2, RH - 3);
    if (tile(g, x, y) === '.') g.items.push({ kind: 'cache', x, y });
  }
  // clue stone in region 2
  const cx = RW + 9, cy = 6; set(g, cx, cy, '!'); g.clueStone = { x: cx, y: cy };
  // inscriptions
  for (let r = 0; r < 9; r++) {
    const x = (r % 3) * RW + rng.range(3, RW - 4), y = Math.floor(r / 3) * RH + rng.range(3, RH - 4);
    if (tile(g, x, y) === '.') g.items.push({ kind: 'inscription', x, y, text: INSCRIPTIONS[(r * 2 + rng.int(2)) % INSCRIPTIONS.length] });
  }
  spawnFoes(g, false);
}

const FOE_TABLE = [
  ['goat'], ['goat', 'wolf'], ['goat', 'goat'], ['wolf', 'wolf', 'wolf'],
  ['wraith', 'goat'], ['bandit', 'bandit', 'wolf'], ['troll', 'goat'],
  ['wraith', 'wraith', 'wolf'], ['troll', 'wraith'],
];
function spawnFoes(g, returning) {
  const rng = g.rng;
  for (let r = 0; r < 9; r++) {
    const kinds = returning ? (r === 0 ? [] : ['revenant', ...FOE_TABLE[r].slice(0, 1)]) : FOE_TABLE[r];
    for (const kind of kinds) {
      for (let tries = 0; tries < 40; tries++) {
        const x = (r % 3) * RW + rng.range(2, RW - 3), y = Math.floor(r / 3) * RH + rng.range(2, RH - 3);
        if ('.#^'.includes(tile(g, x, y)) || dist({ x, y }, g.player) < 6) continue;
        if (g.foes.some(f => f.x === x && f.y === y)) continue;
        const base = ENEMIES[kind];
        g.foes.push({ kind, x, y, hp: base.hp, maxHp: base.hp, home: r, telegraph: false, stole: false, awake: false });
        break;
      }
    }
  }
}

function placeQuest(g) {
  if (g.questId === 'relic') {
    g.items.push({ kind: 'relic', x: g.shrine.x, y: g.shrine.y });
  } else if (g.questId === 'curse') {
    const spots = [[4, 9, 6], [6, 14, 6], [8, g.shrine.x - 2 * RW, g.shrine.y - 2 * RH]];
    for (const [r, dx, dy] of spots) {
      const x = (r % 3) * RW + dx, y = Math.floor(r / 3) * RH + dy;
      set(g, x, y, 'X');
    }
  } else {
    const x = RW + 13, y = 2 * RH + 6; set(g, x, y, '.');
    const b = ENEMIES.alpha;
    g.foes.push({ kind: 'alpha', x, y, hp: b.hp, maxHp: b.hp, home: 7, telegraph: false, awake: false });
    g.alphaDen = { x, y };
  }
}

function makeClue(g) {
  if (g.questId === 'relic') return 'CLUE (true): The Sun Relic (*) waits in the Summit Shrine, Region 9. The Sun Key is on the Wraith Stair (Region 8); rope, lantern and crampons open the way.';
  if (g.questId === 'curse') return 'CLUE (true): Three curse stones (X) stand in Regions 5, 7 and 9. Only the Ward Charm (Region 4) lets you shatter them unharmed.';
  return 'CLUE (true): The Alpha Beast (A) dens in Region 8, the Wraith Stair. The Silver Spear in the Lantern Cave (Region 5) wounds it double.';
}

export function sightRadius(g) {
  const p = g.player, r = regionOf(p.x, p.y);
  let s = 8 + p.sightBonus;
  if (r === 4) s = p.gear.has('lantern') ? 7 + p.sightBonus : 2;      // cave
  if (g.weather.id === 'blizzard') s -= p.gear.has('lantern') ? 1 : 3;
  if (g.returned) s -= 1;                                              // night on return
  return clamp(s, 2, 11);
}
function updateSeen(g) {
  const p = g.player, s = sightRadius(g);
  for (let y = p.y - s; y <= p.y + s; y++) for (let x = p.x - s; x <= p.x + s; x++)
    if (Math.hypot(x - p.x, y - p.y) <= s + 0.4) g.seen.add(key(x, y));
  g.regionsSeen.add(regionOf(p.x, p.y));
}

function passable(g, x, y, who) {
  const c = tile(g, x, y), p = g.player;
  if (c === '#' || c === 'T') return who === 'wraith' && g.turn % 2 === 0;
  if (c === '^') return who === 'player' && p.gear.has('rope');
  if (c === 'G') return who === 'player' && p.gear.has('key');
  if (c === 'X') return who === 'player'; // stepping on a curse stone interacts
  return true;
}
function foeAt(g, x, y) { return g.foes.find(f => f.x === x && f.y === y && f.hp > 0); }

export function move(g, dx, dy) {
  if (g.phase !== 'play') return;
  const p = g.player, nx = p.x + dx, ny = p.y + dy;
  const foe = foeAt(g, nx, ny);
  if (foe) { strike(g, foe); return; }
  if (!passable(g, nx, ny, 'player')) {
    const c = tile(g, nx, ny);
    if (c === '^') log(g, 'Sheer cliff (^). You need the Climbing Rope — search Region 2.');
    else if (c === 'G') log(g, 'The shrine gate (G) is locked. The Sun Key waits on the Wraith Stair (Region 8).');
    else if (c === 'T') log(g, 'A pine blocks the way. The trail bends around it.');
    else log(g, 'Rock. The mountain declines.');
    return; // bumping a wall is free: no turn spent
  }
  p.x = nx; p.y = ny;
  const c = tile(g, nx, ny);
  if (c === '=' && !p.gear.has('crampons')) { // ice slide: one extra tile
    const sx = nx + dx, sy = ny + dy;
    if (passable(g, sx, sy, 'player') && !foeAt(g, sx, sy)) { p.x = sx; p.y = sy; log(g, 'Ice! You slide. Crampons (Region 6) would bite here.'); }
  }
  if ((c === '~' || c === ';') && !p.gear.has('boots')) p.stam = Math.max(0, p.stam - 1);
  if (c === '%' ) { set(g, nx, ny, '.'); heal(g, 5); log(g, 'You eat a bitter herb (%). +5 HP.'); }
  interact(g);
  endTurn(g);
}

function interact(g) {
  const p = g.player;
  const i = g.items.findIndex(it => it.x === p.x && it.y === p.y);
  if (i >= 0) {
    const it = g.items[i];
    if (it.kind === 'gear') {
      p.gear.add(it.id); g.items.splice(i, 1);
      log(g, `GEAR: ${GEAR[it.id].name} (${GEAR[it.id].glyph}) — ${GEAR[it.id].use} Gates: ${GEAR[it.id].gate}.`);
    } else if (it.kind === 'cache') {
      g.items.splice(i, 1); p.rations += 1; p.rocks += 2;
      log(g, 'Cache ($): +1 ration, +2 rocks.');
    } else if (it.kind === 'relic') {
      g.items.splice(i, 1); completeQuest(g, 'You lift the Sun Relic (*). It is warm as a held hand.');
    } else if (it.kind === 'inscription') {
      log(g, 'Carving: ' + it.text);
    }
  }
  if (tile(g, p.x, p.y) === '!' && !g.clueRead) { g.clueRead = true; log(g, g.clue); }
  else if (tile(g, p.x, p.y) === '!') log(g, g.clue);
  if (tile(g, p.x, p.y) === 'X') {
    if (p.gear.has('ward')) {
      set(g, p.x, p.y, '.'); g.curseLeft--;
      log(g, `The Ward Charm sings; the curse stone (X) shatters. ${g.curseLeft} remain.`);
      if (g.curseLeft <= 0) completeQuest(g, 'The last curse stone breaks. The pass exhales.');
    } else { hurt(g, 5, 'The curse stone burns you — you need the Ward Charm (Region 4).'); }
  }
  if (tile(g, p.x, p.y) === '<' && g.questDone) win(g);
  else if (tile(g, p.x, p.y) === '<') log(g, 'Home (<). Finish the quest first — the mountain is still calling.');
}

function completeQuest(g, msg) {
  if (g.questDone) return;
  g.questDone = true; g.returned = true;
  log(g, msg);
  log(g, '★ THE PASS HAS CHANGED: night falls, an avalanche seals the old saddle gate, the terraces flood, and Return Revenants walk the trail home. Reach < in Region 1!');
  // Avalanche: block a saddle gate, open a scree shortcut in the cliff.
  for (let x = RW; x < 2 * RW; x++) if (tile(g, x, RH - 1) === '+') set(g, x, RH - 1, '#');
  for (let y = 1; y < RH - 1; y++) if (tile(g, 2 * RW + 9, y) === '^' && y === 9) set(g, 2 * RW + 9, y, ';');
  for (let x = 1; x < RW - 1; x++) for (let y = 1; y < RH - 1; y++)
    if (tile(g, 2 * RW + x, RH + y) === '.' && g.rng.chance(0.18)) set(g, 2 * RW + x, RH + y, '~');
  spawnFoes(g, true);
}

function heal(g, n) { g.player.hp = clamp(g.player.hp + n, 0, g.player.maxHp); }
function hurt(g, n, why) {
  const p = g.player;
  if (p.braced) n = p.gear.has('shield') ? 0 : Math.ceil(n / 2);
  p.hp -= n; g.stats.dmgTaken += n;
  if (why) log(g, why + (n ? ` (-${n} HP)` : ' (blocked!)'));
  if (p.hp <= 0) { p.hp = 0; g.phase = 'dead'; log(g, 'You die on the pass. The mountain keeps your name for a season.'); }
}

function damageFoe(g, foe, n, how) {
  foe.hp -= n; foe.awake = true; g.stats.dmgDealt += n;
  log(g, `${how} ${ENEMIES[foe.kind].name} for ${n}. (${Math.max(0, foe.hp)}/${foe.maxHp} HP)`);
  if (foe.hp <= 0) {
    g.kills++; gainXp(g, ENEMIES[foe.kind].xp);
    log(g, `${ENEMIES[foe.kind].name} falls. +${ENEMIES[foe.kind].xp} XP.`);
    if (foe.kind === 'bandit' && foe.stole) { g.player.rations++; log(g, 'You recover your stolen ration.'); }
    if (foe.kind === 'alpha') completeQuest(g, 'The Alpha Beast limps into the dark and does not return.');
    g.foes = g.foes.filter(f => f !== foe);
  }
}
function gainXp(g, n) {
  const p = g.player; p.xp += n;
  if (p.xp >= p.level * 8 && g.phase === 'play') {
    p.level++; p.xp = 0; g.phase = 'levelup';
    g.choices = g.rng.shuffle(UPGRADES).slice(0, 3);
    log(g, `Level ${p.level}! Choose an upgrade: press 1, 2 or 3.`);
  }
}
export function chooseUpgrade(g, i) {
  if (g.phase !== 'levelup' || !g.choices?.[i]) return;
  const p = g.player, u = g.choices[i];
  if (u.id === 'might') p.dmg++;
  if (u.id === 'lungs') { p.maxStam += 4; p.stam += 4; heal(g, 6); }
  if (u.id === 'heart') { p.maxHp += 6; heal(g, 10); }
  if (u.id === 'pack') { p.rations += 3; p.rocks += 4; }
  if (u.id === 'step') p.dashFree = true;
  if (u.id === 'eye') p.sightBonus += 2;
  log(g, `Upgrade: ${u.name} — ${u.desc}`);
  g.phase = 'play'; g.choices = null;
}

export function strike(g, foe) {
  const p = g.player;
  let n = p.dmg + g.rng.range(0, 2);
  if (tile(g, p.x, p.y) === ',') { n += p.gear.has('crampons') ? 3 : 2; log(g, 'High ground (,) — your strike falls like weather.'); }
  if (p.gear.has('spear') && (foe.kind === 'alpha' || foe.kind === 'wolf' || foe.kind === 'wraith')) n *= 2;
  damageFoe(g, foe, n, 'You strike the');
  endTurn(g);
}
// Tactical verbs: the ordinary-encounter choice the whole game is built on.
export function act(g, verb, dx = 0, dy = 0) {
  if (g.phase !== 'play') return;
  const p = g.player;
  if (verb === 'brace') {
    p.braced = true; g.stats.braces++;
    log(g, p.gear.has('shield') ? 'You brace behind the Pine Shield: next hit blocked, then counter.' : 'You brace: next hit halved. Trolls hate this.');
    endTurn(g); return;
  }
  if (verb === 'eat') {
    if (p.rations <= 0) { log(g, 'No rations. Caches ($) and bandits carry food.'); return; }
    p.rations--; g.stats.meals++; heal(g, 9); p.stam = p.maxStam;
    log(g, 'You eat a ration: +9 HP, stamina full. Eating mid-fight is a real choice: it costs your turn.');
    endTurn(g); return;
  }
  if (verb === 'rock') {
    if (p.rocks <= 0) { log(g, 'No rocks left. Caches ($) restock them.'); return; }
    const near = g.foes.filter(f => dist(f, p) <= 5).sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (!near) { log(g, 'No foe within rock range (5).'); return; }
    p.rocks--; g.stats.rocksThrown++;
    damageFoe(g, near, 3 + g.rng.range(0, 2), 'Your thrown rock cracks the');
    endTurn(g); return;
  }
  if (verb === 'shove') {
    const foe = g.foes.filter(f => dist(f, p) === 1)[0];
    if (!foe) { log(g, 'Shove needs a foe beside you.'); return; }
    const ddx = Math.sign(foe.x - p.x), ddy = Math.sign(foe.y - p.y);
    const reach = (p.gear.has('rope') ? 2 : 1) + (p.dashFree ? 1 : 0);
    let moved = 0;
    for (let i = 0; i < reach; i++) {
      const nx = foe.x + ddx, ny = foe.y + ddy;
      if (!passable(g, nx, ny, 'foe') || foeAt(g, nx, ny)) break;
      foe.x = nx; foe.y = ny; moved++;
    }
    g.stats.shoves++;
    const c = tile(g, foe.x, foe.y);
    const bonus = c === '~' ? 4 : c === '=' ? 3 : c === ';' ? 2 : moved === 0 ? 2 : 1;
    damageFoe(g, foe, bonus, moved ? `You shove the ${ENEMIES[foe.kind].name} into ${c === '~' ? 'the river' : c === '=' ? 'the ice' : 'the scree'} —` : 'You shove the foe against rock —');
    endTurn(g); return;
  }
  if (verb === 'dash') {
    if (!p.dashFree && p.stam < 3) { log(g, 'Too winded to dash (needs 3 stamina). Eat or brace to recover.'); return; }
    if (!p.dashFree) p.stam -= 3;
    let steps = 0;
    for (let i = 0; i < 3; i++) {
      const nx = p.x + dx, ny = p.y + dy;
      if (!passable(g, nx, ny, 'player') || foeAt(g, nx, ny)) break;
      p.x = nx; p.y = ny; steps++;
    }
    log(g, steps ? `You dash ${steps} tiles — out of the slam, out of the flank.` : 'Dash blocked.');
    interact(g); endTurn(g); return;
  }
  if (verb === 'bell') {
    if (!p.gear.has('bell')) { log(g, 'No Summit Bell yet (Region 9).'); return; }
    const r = regionOf(p.x, p.y);
    if (g.bellUsedIn.has(r)) { log(g, 'The bell already rang in this region.'); return; }
    g.bellUsedIn.add(r);
    for (const f of g.foes) if (dist(f, p) <= 4) { f.x += Math.sign(f.x - p.x) * 3; f.y += Math.sign(f.y - p.y) * 3; }
    log(g, 'The Summit Bell rings: every foe within 4 tiles scatters.');
    endTurn(g); return;
  }
  if (verb === 'wait') { p.stam = clamp(p.stam + 2, 0, p.maxStam); log(g, 'You breathe thin air. +2 stamina.'); endTurn(g); }
}

function endTurn(g) {
  if (g.phase === 'dead' || g.phase === 'won') { updateSeen(g); return; }
  g.turn++;
  const p = g.player;
  if (g.turn % 3 === 0) p.stam = clamp(p.stam + 1, 0, p.maxStam);
  if (g.weather.id === 'wind' && g.turn % 6 === 0 && !p.gear.has('cloak') && !p.braced) {
    if (passable(g, p.x + 1, p.y, 'player') && !foeAt(g, p.x + 1, p.y)) { p.x++; log(g, 'Crosswind shoves you east. A Mist Cloak or bracing prevents it.'); }
  }
  foesAct(g);
  p.braced = false;
  updateSeen(g);
}

function foesAct(g) {
  const p = g.player;
  for (const foe of [...g.foes]) {
    if (g.phase !== 'play') return;
    const d = dist(foe, p);
    if (d > 9 && !foe.awake) continue;
    foe.awake = true;
    const base = ENEMIES[foe.kind];
    // Troll telegraph: the turn you can read and answer.
    if (foe.kind === 'troll') {
      if (foe.telegraph) {
        foe.telegraph = false;
        if (Math.max(Math.abs(p.x - foe.x), Math.abs(p.y - foe.y)) <= 1) {
          hurt(g, base.dmg, 'The troll SLAMS the 3x3 around it!');
          if (p.gear.has('shield') && foe.hp > 0) damageFoe(g, foe, 3, 'Your shield counter cracks the');
        } else log(g, 'The troll slams empty stone. You read it right.');
        continue;
      }
      if (d <= 2) { foe.telegraph = true; log(g, '⚠ The Ice Troll raises both fists — next turn it slams the 3x3. Dash (F), brace (2), or shove (5)!'); continue; }
    }
    if (foe.kind === 'alpha' && d <= 6 && g.turn % 5 === 0) {
      log(g, 'The Alpha howls! A wolf answers from the stair.');
      g.foes.push({ kind: 'wolf', x: foe.x + 2, y: foe.y, hp: ENEMIES.wolf.hp, maxHp: ENEMIES.wolf.hp, home: foe.home, awake: true });
      continue;
    }
    if (d === 1) {
      if (foe.kind === 'bandit' && !foe.stole && p.rations > 0) {
        foe.stole = true; p.rations--;
        log(g, 'The Toll Bandit snatches a ration and bolts! Shove or rock him to recover it.');
        stepToward(g, foe, -Math.sign(p.x - foe.x), -Math.sign(p.y - foe.y));
        continue;
      }
      let n = base.dmg + g.rng.range(0, 1);
      if (foe.kind === 'wolf' && g.foes.filter(f => f.kind === 'wolf' && dist(f, p) === 1).length >= 2) { n += 2; log(g, 'Flanked by wolves! (+2 damage — keep a wall at your side.)'); }
      if (foe.kind === 'wraith' && p.gear.has('ward')) n = Math.ceil(n / 2);
      if (foe.kind === 'wraith' && p.gear.has('lantern') && g.rng.chance(0.4)) { log(g, 'The wraith flinches from your lantern light.'); continue; }
      hurt(g, n, `The ${base.name} hits you`);
      continue;
    }
    // movement AI per kind
    let dx = Math.sign(p.x - foe.x), dy = Math.sign(p.y - foe.y);
    if (foe.kind === 'wolf' && d <= 4) { // flank: prefer the side tile
      if (Math.abs(p.x - foe.x) > Math.abs(p.y - foe.y)) { dx = 0; dy = foe.y <= p.y ? 1 : -1; }
    }
    if (foe.kind === 'goat' && (foe.x === p.x || foe.y === p.y) && d <= 4) {
      stepToward(g, foe, dx, dy); stepToward(g, foe, dx, dy);
      if (dist(foe, p) === 1) hurt(g, base.dmg, 'The Scree Goat charges into you');
      continue;
    }
    if (foe.kind === 'bandit' && foe.stole) { stepToward(g, foe, -dx, -dy); continue; }
    if (Math.abs(p.x - foe.x) >= Math.abs(p.y - foe.y)) { if (!stepToward(g, foe, dx, 0)) stepToward(g, foe, 0, dy); }
    else if (!stepToward(g, foe, 0, dy)) stepToward(g, foe, dx, 0);
  }
}
function stepToward(g, foe, dx, dy) {
  const nx = foe.x + dx, ny = foe.y + dy;
  if (!passable(g, nx, ny, foe.kind) || foeAt(g, nx, ny)) return false;
  if (nx === g.player.x && ny === g.player.y) return false;
  foe.x = nx; foe.y = ny; return true;
}

function win(g) {
  g.phase = 'won';
  log(g, 'You step off the pass alive, quest done. The mountain stops calling — for now.');
}
export function score(g) {
  const p = g.player;
  return Math.max(0, (g.questDone ? 500 : 0) + (g.phase === 'won' ? 500 : 0) +
    g.kills * 25 + g.regionsSeen.size * 40 + p.gear.size * 30 + p.level * 50 - g.turn);
}
export function questText(g) { return QUESTS[g.questId]; }
