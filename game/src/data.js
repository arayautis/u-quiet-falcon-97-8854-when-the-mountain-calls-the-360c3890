// All names, gear, beasts and lore of the pass. Original writing for this game;
// the ASCII glyphs are drawn in code, no external art pack is used (see credits).
export const REGIONS = [
  { n: 1, name: 'Trailhead Pines', short: 'Pines', biome: 'pine', hue: '#7fd08a', desc: 'Sled ruts, pine resin, and the last warm stove for nine regions.' },
  { n: 2, name: 'Clue-Stone Hollow', short: 'Hollow', biome: 'hollow', hue: '#c9b458', desc: 'A carved stone older than the trail tells one true thing per seed.' },
  { n: 3, name: 'Rope Cliff', short: 'Cliff', biome: 'cliff', hue: '#d08a5a', desc: 'A sheer face. Without a rope the cliff simply says no.' },
  { n: 4, name: 'Wolf Saddle', short: 'Saddle', biome: 'saddle', hue: '#9ab8d8', desc: 'Wind combs the grass flat. Wolves hunt here in threes and flank.' },
  { n: 5, name: 'Lantern Cave', short: 'Cave', biome: 'cave', hue: '#8a7fd0', desc: 'Dark enough to lose your own hands. A lantern turns it into a road.' },
  { n: 6, name: 'Bandit Terraces', short: 'Terraces', biome: 'terraces', hue: '#d0a05a', desc: 'Old rice terraces, new tolls. Bandits steal rations, not lives, first.' },
  { n: 7, name: 'Ice Teeth', short: 'Ice', biome: 'ice', hue: '#a8e6f0', desc: 'Blue ice that slides you into trouble. Crampons bite; boots skate.' },
  { n: 8, name: 'Wraith Stair', short: 'Stair', biome: 'stair', hue: '#b08ad0', desc: 'Steps cut for giants. Wraiths step through stone every other turn.' },
  { n: 9, name: 'Summit Shrine', short: 'Summit', biome: 'summit', hue: '#f0d878', desc: 'The top of the pass, where the quest waits and the wind keeps score.' },
];

export const GEAR = {
  rope:    { glyph: 'R', name: 'Climbing Rope', color: '#e8b06a', gate: 'Rope Cliff (Region 3)', use: 'Climb sheer ^ faces; also shove foes farther.' },
  lantern: { glyph: 'L', name: 'Storm Lantern', color: '#ffe28a', gate: 'Lantern Cave (Region 5)', use: 'See 7 tiles in the cave; wraiths flinch from its light.' },
  crampons:{ glyph: 'C', name: 'Iron Crampons', color: '#a8e6f0', gate: 'Ice Teeth (Region 7)', use: 'No sliding on ice; +2 damage from high ground.' },
  spear:   { glyph: '/', name: 'Silver Spear', color: '#e8eef8', gate: 'the Alpha Beast', use: 'Reach 2 strike; double damage to beasts and wraiths.' },
  ward:    { glyph: 'W', name: 'Ward Charm', color: '#c99aff', gate: 'curse stones', use: 'Break curse stones safely; halves wraith damage.' },
  key:     { glyph: 'K', name: 'Sun Key', color: '#ffd23e', gate: 'Summit Shrine gate', use: 'Opens the shrine gate in Region 9.' },
  boots:   { glyph: 'B', name: 'Goat Boots', color: '#a8d08a', gate: 'scree and rivers', use: 'Scree and river tiles cost no extra stamina.' },
  shield:  { glyph: 'O', name: 'Pine Shield', color: '#c98a5a', gate: 'troll slams', use: 'Brace blocks all damage and counters for 3.' },
  cloak:   { glyph: 'M', name: 'Mist Cloak', color: '#9ab8c8', gate: 'blizzards', use: 'Wind never pushes you; wolves lose your scent at range.' },
  bell:    { glyph: 'b', name: 'Summit Bell', color: '#f0d878', gate: 'the return', use: 'Ring (G) to scatter every foe within 4 tiles, once per region.' },
};

export const ENEMIES = {
  goat:   { glyph: 'g', name: 'Scree Goat', hp: 6, dmg: 2, xp: 2, color: '#d8c8a8', ai: 'charger', note: 'Telegraphs a charge in a straight line. Sidestep, then punish.' },
  wolf:   { glyph: 'w', name: 'Saddle Wolf', hp: 7, dmg: 3, xp: 3, color: '#b8c8d8', ai: 'flanker', note: 'Circles to your side; two wolves beside you hit harder.' },
  bandit: { glyph: 'd', name: 'Toll Bandit', hp: 10, dmg: 3, xp: 4, color: '#e0a05a', ai: 'thief', note: 'Steals a ration, then runs. Shove him into the river to get it back.' },
  wraith: { glyph: 'W', name: 'Stair Wraith', hp: 9, dmg: 4, xp: 5, color: '#c99aff', ai: 'phaser', note: 'Phases through walls on even turns. Lantern light makes it hesitate.' },
  troll:  { glyph: 'T', name: 'Ice Troll', hp: 22, dmg: 6, xp: 9, color: '#8ad0e0', ai: 'slammer', note: 'Raises both fists: next turn the 3x3 around it slams. Brace or leave.' },
  revenant:{ glyph: 'r', name: 'Return Revenant', hp: 12, dmg: 4, xp: 6, color: '#ff9a8a', ai: 'hunter', note: 'Only walks the pass after your quest is done. It knows the way home.' },
  alpha:  { glyph: 'A', name: 'Alpha of the Pass', hp: 34, dmg: 6, xp: 20, color: '#ff6a5a', ai: 'alpha', note: 'Howls to summon wolves, lunges 3 tiles, fears silver.' },
};

export const QUESTS = {
  relic: { title: 'Recover the Sun Relic', verb: 'Take the Sun Relic (*) from the Summit Shrine (Region 9), then return to the Trailhead exit (<) in Region 1.' },
  curse: { title: 'Break the Pass Curse', verb: 'Shatter the 3 curse stones (X) in Regions 5, 7 and 9 with the Ward Charm, then return to the Trailhead exit (<).' },
  beast: { title: 'Drive Out the Alpha Beast', verb: 'Defeat the Alpha of the Pass (A) denning in Region 8, then return to the Trailhead exit (<) in Region 1.' },
};

export const UPGRADES = [
  { id: 'might', name: 'Might of the Slope', desc: '+1 strike damage forever.' },
  { id: 'lungs', name: 'Thin-Air Lungs', desc: '+4 max stamina, heal 6.' },
  { id: 'heart', name: 'Trail Heart', desc: '+6 max HP and heal 10 now.' },
  { id: 'pack', name: 'Deep Pack', desc: '+3 rations and +4 rocks.' },
  { id: 'step', name: 'Sure Step', desc: 'Dash (F) costs no stamina; shove +1.' },
  { id: 'eye', name: 'Clue Eye', desc: 'See 2 tiles farther everywhere.' },
];

export const INSCRIPTIONS = [
  '“The pass is nine rooms the mountain lent us. Return them tidy.”',
  '“A rope is a promise you make to a cliff.”',
  '“Wolves count your sides. Keep one side to the wall.”',
  '“The cave is not dark. You are merely unlit.”',
  '“Bandits tax the hungry. Arrive full, leave smug.”',
  '“Ice remembers every boot that trusted it.”',
  '“Wraiths use the stairs we cannot see.”',
  '“The summit does not care. That is its kindness.”',
  '“On the way back, the mountain edits the trail.”',
  '“Brace when the troll inhales. Strike when it apologises.”',
  '“High ground is just low ground that won an argument.”',
  '“A thrown rock is a short, honest negotiation.”',
  '“Eat before the blizzard, not during the argument with it.”',
  '“The bell rings once per region. Spend it like a surname.”',
  '“Silver is only metal until a beast reads it.”',
  '“Every seed is a different mountain wearing the same name.”',
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear air', desc: 'The pass shows its whole hand.' },
  { id: 'wind', name: 'Crosswind', desc: 'Every 6 turns wind shoves you east unless cloaked or braced.' },
  { id: 'blizzard', name: 'Blizzard', desc: 'Sight shrinks; lantern and Clue Eye push back.' },
  { id: 'thaw', name: 'Thaw', desc: 'Rivers run fast: river tiles drain stamina.' },
];

export const CREDITS = 'Art: original ASCII glyphs drawn in code for this game — no external asset pack. Design & code: quiet-heron-97.';
export const LEGEND = [
  ['@', 'you, the adventurer'], ['#', 'rock wall'], ['^', 'sheer cliff (needs Rope)'],
  ['~', 'river'], ['=', 'ice (slides w/o Crampons)'], [';', 'scree'], ['T', 'pine / troll by colour'],
  ['+', 'gate / door'], ['<', 'Trailhead exit (home)'], ['*', 'Sun Relic'], ['X', 'curse stone'],
  ['!', 'quest marker / clue stone'], ['$', 'cache: rations & rocks'], ['%', 'herb: heals'],
];
