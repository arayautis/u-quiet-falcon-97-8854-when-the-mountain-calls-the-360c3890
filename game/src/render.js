// Canvas renderer: the whole 57x36 pass at a glance (explored tiles stay
// dimly known), a quest/gear/clue panel, a 3x3 region minimap and the log.
// Legibility is the point: every screenshot must read when shrunk.
import { W, H, RW, RH, regionOf, tileAt, sightRadius, score, questText } from './engine.js';
import { REGIONS, GEAR, ENEMIES, CREDITS } from './data.js';

const TILE_COLORS = { '#': '#5a6478', '.': '#3d4a3a', 'T': '#4fae62', '^': '#c8a878', '~': '#4a9ad8',
  '=': '#bfeaf5', ';': '#a89878', ',': '#d8c86a', '"': '#7a9a5a', '+': '#e8b06a', '<': '#7fd08a',
  '!': '#ffd23e', 'X': '#c99aff', '%': '#8ae08a', 'G': '#ffd23e' };

export function draw(ctx, g, opts = {}) {
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  ctx.fillStyle = g.returned ? '#0d1020' : '#10141f'; ctx.fillRect(0, 0, cw, ch);
  const p = g.player, region = REGIONS[regionOf(p.x, p.y)];
  // header
  ctx.fillStyle = '#f0d878'; ctx.font = 'bold 30px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillText('WHEN THE MOUNTAIN CALLS', 18, 38);
  ctx.fillStyle = '#c8d4e8'; ctx.font = '16px ui-monospace, monospace';
  ctx.fillText(`The ASCII Roguelike · seed ${g.seed} · turn ${g.turn} · ${g.weather.name}${g.returned ? ' · ★ NIGHT: THE PASS HAS CHANGED' : ''}`, 18, 62);
  // map
  const mx = 14, my = 76, cell = 13.2;
  ctx.fillStyle = '#0a0e16'; ctx.fillRect(mx - 4, my - 4, W * cell + 8, H * cell + 8);
  ctx.font = 'bold 13px ui-monospace, monospace'; ctx.textBaseline = 'middle';
  const sight = sightRadius(g);
  const itemAt = new Map(g.items.map(it => [it.x + ',' + it.y, it]));
  const foeAt = new Map(g.foes.map(f => [f.x + ',' + f.y, f]));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const seen = g.seen.has(x + ',' + y);
    const lit = Math.hypot(x - p.x, y - p.y) <= sight + 0.4;
    if (!seen && !opts.reveal) continue;
    let glyph = tileAt(g, x, y), color = TILE_COLORS[glyph] || '#8a94a8';
    const it = itemAt.get(x + ',' + y);
    if (it && lit) {
      if (it.kind === 'gear') { glyph = GEAR[it.id].glyph; color = GEAR[it.id].color; }
      if (it.kind === 'cache') { glyph = '$'; color = '#ffd23e'; }
      if (it.kind === 'relic') { glyph = '*'; color = '#ffe98a'; }
      if (it.kind === 'inscription') { glyph = ':'; color = '#9ab8c8'; }
    }
    const foe = foeAt.get(x + ',' + y);
    if (foe && lit) { glyph = ENEMIES[foe.kind].glyph; color = foe.telegraph ? '#ff4040' : ENEMIES[foe.kind].color; }
    ctx.globalAlpha = lit ? 1 : 0.34;
    ctx.fillStyle = color;
    ctx.fillText(glyph, mx + x * cell, my + y * cell + cell / 2);
    ctx.globalAlpha = 1;
  }
  // region seams + numbers
  ctx.strokeStyle = 'rgba(200,212,232,0.25)'; ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(mx + i * RW * cell, my); ctx.lineTo(mx + i * RW * cell, my + H * cell); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx, my + i * RH * cell); ctx.lineTo(mx + W * cell, my + i * RH * cell); ctx.stroke();
  }
  ctx.font = 'bold 12px ui-monospace, monospace';
  for (let r = 0; r < 9; r++) {
    ctx.fillStyle = REGIONS[r].hue;
    ctx.fillText(`${r + 1} ${REGIONS[r].short}`, mx + (r % 3) * RW * cell + 4, my + Math.floor(r / 3) * RH * cell + 9);
  }
  // player
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px ui-monospace, monospace';
  ctx.fillRect(mx + p.x * cell - 2, my + p.y * cell - 1, cell + 3, cell + 3);
  ctx.fillStyle = '#10141f'; ctx.fillText('@', mx + p.x * cell, my + p.y * cell + cell / 2);
  // side panel
  const px = mx + W * cell + 22; let py = 92;
  const line = (s, color = '#dbe4f2', size = 16, bold = false) => {
    ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px ui-monospace, monospace`;
    for (const part of wrap(s, 34)) { ctx.fillText(part, px, py); py += size + 5; }
  };
  const bar = (label, v, max, color) => {
    ctx.fillStyle = '#dbe4f2'; ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.fillText(`${label} ${v}/${max}`, px, py);
    ctx.fillStyle = '#2a3244'; ctx.fillRect(px + 132, py - 11, 130, 13);
    ctx.fillStyle = color; ctx.fillRect(px + 132, py - 11, 130 * Math.max(0, v / max), 13);
    py += 24;
  };
  line(`Region ${region.n}/9 — ${region.name}`, region.hue, 19, true);
  line(region.desc, '#9fb0c8', 14); py += 4;
  bar('HP', p.hp, p.maxHp, p.hp > p.maxHp / 3 ? '#7fd08a' : '#ff6a5a');
  bar('Stamina', p.stam, p.maxStam, '#e8b06a');
  line(`Lv ${p.level} · XP ${p.xp}/${p.level * 8} · dmg ${p.dmg} · score ${score(g)}`, '#dbe4f2', 15);
  line(`Rations ${p.rations} (4) · Rocks ${p.rocks} (3)`, '#dbe4f2', 15); py += 2;
  line('QUEST — ' + questText(g).title + (g.questDone ? ' ✓ DONE: return to <' : ''), '#ffd23e', 17, true);
  line(questText(g).verb, '#e8eef8', 14);
  line(g.clueRead ? g.clue : 'Clue: read the carved stone (!) in Region 2 — it tells the one true thing.', '#c99aff', 14);
  py += 2;
  // nearest foe first: the tactical read must never fall off the panel
  const near = g.foes.filter(f => Math.abs(f.x - p.x) + Math.abs(f.y - p.y) <= 7)
    .sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0];
  if (near) {
    line(`FOE: ${ENEMIES[near.kind].glyph} ${ENEMIES[near.kind].name} ${near.hp}/${near.maxHp} HP${near.telegraph ? ' ⚠ SLAM NEXT TURN' : ''}`, '#ff9a8a', 15, true);
    line(ENEMIES[near.kind].note, '#e8c8c0', 13);
    line('Choose: 1 strike · 2 brace · 3 rock · 4 eat · 5 shove into hazard · F dash', '#ffd23e', 13, true);
    py += 2;
  }
  line('GEAR (gates danger) ✓=carried', '#7fd08a', 16, true);
  const all = Object.entries(GEAR);
  for (let i = 0; i < all.length; i += 2) {
    const cellText = ([id, gear]) => `${p.gear.has(id) ? '✓' : '·'}${gear.glyph} ${gear.name.replace('Climbing ', '').replace('Storm ', '').replace('Iron ', '').replace('Silver ', '').replace('Summit ', '').replace('Goat ', '').replace('Pine ', '').replace('Mist ', '')}`;
    line(cellText(all[i]).padEnd(17) + (all[i + 1] ? cellText(all[i + 1]) : ''), '#cfe0d8', 13);
  }
  line('Rope→cliff · Lantern→cave · Crampons→ice · Spear→beast · Ward→curse · Key→shrine', '#8fa2bc', 12);
  py += 2;
  line('WASD/click move · 1 strike 2 brace 3 rock 4 eat 5 shove F dash G bell H help Shift+R new seed M mute', '#8fa2bc', 12);
  // log under map
  let ly = my + H * cell + 26;
  ctx.font = '15px ui-monospace, monospace';
  for (const s of g.log.slice(-5)) {
    ctx.fillStyle = s.startsWith('★') || s.startsWith('GEAR') || s.startsWith('CLUE') ? '#ffd23e' : '#c8d4e8';
    for (const part of wrap(s, 58)) { ctx.fillText(part, 18, ly); ly += 19; }
  }
  ctx.fillStyle = '#7787a0'; ctx.font = '12px ui-monospace, monospace';
  ctx.fillText(CREDITS, 18, ch - 12);
  if (g.phase === 'levelup') overlay(ctx, cw, ch, `LEVEL ${p.level} — CHOOSE (1/2/3)`,
    g.choices.map((c, i) => `${i + 1}. ${c.name} — ${c.desc}`));
  if (opts.help) overlay(ctx, cw, ch, 'HOW TO CLIMB', [
    'Nine connected regions, one @, keyboard turns. Each seed = one quest.',
    'Read the true clue (!) in Region 2. Gear found early gates danger later:',
    'Rope climbs ^, Lantern lights the cave, Crampons stop ice slides,',
    'Silver Spear doubles vs beasts, Ward Charm breaks curse stones, Sun Key opens the shrine.',
    'Ordinary fights are choices: strike / brace / throw a rock / eat / shove into',
    'river, ice or scree / dash out of a telegraphed troll slam. High ground (,) hits harder.',
    'Finish the quest and the pass changes: night, avalanche, flood, revenants.',
    'Get home to < in Region 1 to win. Death ends the run and reports it.',
    'Press H to close. ' + CREDITS]);
  if (g.phase === 'won' || g.phase === 'dead') {
    overlay(ctx, cw, ch, g.phase === 'won' ? '★ YOU CAME HOME — QUEST COMPLETE' : '☠ DEATH ON THE PASS — RUN OVER', [
      `Outcome: ${g.phase === 'won' ? 'quest complete, returned alive' : 'died in Region ' + region.n + ' (' + region.name + ')'}`,
      `Seed ${g.seed} · Quest: ${questText(g).title} · ${g.questDone ? 'quest done' : 'quest unfinished'}`,
      `Turns ${g.turn} · Level ${p.level} · Kills ${g.kills} · Regions seen ${g.regionsSeen.size}/9 · Gear ${p.gear.size}/10`,
      `Damage dealt ${g.stats.dmgDealt} · taken ${g.stats.dmgTaken} · rocks ${g.stats.rocksThrown} · braces ${g.stats.braces} · shoves ${g.stats.shoves} · meals ${g.stats.meals}`,
      `Final score ${score(g)}`,
      'Press R for a new seed, N to type a seed. ' + CREDITS]);
  }
  ctx.textBaseline = 'alphabetic';
}
function wrap(s, n) {
  const words = String(s).split(' '), out = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) out.push(cur.trim());
  return out.length ? out : [''];
}
function overlay(ctx, cw, ch, title, lines) {
  ctx.fillStyle = 'rgba(8,10,18,0.92)'; ctx.fillRect(90, 120, cw - 180, 110 + lines.length * 30);
  ctx.strokeStyle = '#f0d878'; ctx.lineWidth = 2; ctx.strokeRect(90, 120, cw - 180, 110 + lines.length * 30);
  ctx.fillStyle = '#f0d878'; ctx.font = 'bold 30px ui-monospace, monospace'; ctx.fillText(title, 130, 175);
  ctx.fillStyle = '#e8eef8'; ctx.font = '19px ui-monospace, monospace';
  lines.forEach((s, i) => { wrap(s, 78).forEach((part, j) => ctx.fillText(part, 130, 220 + i * 30 + j * 22)); });
}
