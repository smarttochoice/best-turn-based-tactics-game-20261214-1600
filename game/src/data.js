// TIDEBELL TACTICS data tables: every number in the title lives here and is
// consumed by the engine. 12 classes x 3 abilities = 36 abilities, 30 relics,
// 8 terrains, 24 maps (12 campaign + 12 seed maps), 18 enemy kinds, 4 modes.

export const TERRAINS = {
  plain:   { name: 'Salt Plain',  move: 1, cover: 0,  color: '#c9b078', glyph: '' },
  highland:{ name: 'Highland',    move: 2, cover: 5,  color: '#a98a5b', glyph: '^' },
  forest:  { name: 'Kelp Forest', move: 2, cover: 20, color: '#4d7a4a', glyph: 'Y' },
  reef:    { name: 'Coral Reef',  move: 2, cover: 15, color: '#c96f5a', glyph: '*' },
  bell:    { name: 'Bell Tower',  move: 1, cover: 10, color: '#e3c565', glyph: 'B' },
  bridge:  { name: 'Rope Bridge', move: 1, cover: 0,  color: '#8a6a48', glyph: '=' },
  shrine:  { name: 'Tide Shrine', move: 1, cover: 10, color: '#7fb3c8', glyph: 'S' },
  rock:    { name: 'Basalt Rock', move: 99, cover: 0, color: '#5a5f6b', glyph: '#' },
};

// kind: dmg | aoe | heal | shield | push | pull | stun | drain | ward | dash
// Each class: hp, atk, def, move, range, speed (turn order), shape (silhouette)
export const CLASSES = [
  { id:'bellkeeper', name:'Bellkeeper', glyph:'BK', shape:'bell',   hp:26, atk:7,  def:3, move:4, range:2, speed:8,  color:'#e3c565',
    abilities:[['Tolling Strike','dmg',2,9,0],['Peal of Mending','heal',3,10,2],['Hold the Water','ward',3,0,3]] },
  { id:'tideblade', name:'Tideblade', glyph:'TB', shape:'blade', hp:24, atk:9,  def:2, move:5, range:1, speed:11, color:'#4aa3c7',
    abilities:[['Undertow Cut','dmg',1,11,0],['Rip Current','pull',3,5,2],['Foam Step','dash',4,0,2]] },
  { id:'archer', name:'Reef Archer', glyph:'RA', shape:'bow', hp:20, atk:8,  def:1, move:4, range:4, speed:9,  color:'#d98a4a',
    abilities:[['Coral Arrow','dmg',4,9,0],['Volley of Shells','aoe',4,6,3],['Pinning Shot','stun',4,4,3]] },
  { id:'storm', name:'Stormcaller', glyph:'SC', shape:'bolt', hp:19, atk:10, def:1, move:4, range:3, speed:7,  color:'#9a7fd4',
    abilities:[['Arc Lance','dmg',3,11,0],['Tempest Ring','aoe',3,7,3],['Static Snare','stun',3,3,2]] },
  { id:'mender', name:'Mender', glyph:'ME', shape:'cross', hp:21, atk:5,  def:2, move:4, range:2, speed:8,  color:'#7fc98a',
    abilities:[['Suture Light','heal',3,12,0],['Brine Poultice','heal',2,8,1],['Aegis of Kelp','shield',3,8,2]] },
  { id:'bulwark', name:'Bulwark', glyph:'BU', shape:'shield', hp:36, atk:7,  def:5, move:3, range:1, speed:5,  color:'#b0b7c3',
    abilities:[['Shield Slam','push',1,7,0],['Anchor Stance','shield',0,12,2],['Breakwater','ward',2,0,3]] },
  { id:'runner', name:'Skiff Runner', glyph:'SR', shape:'sail', hp:20, atk:7,  def:1, move:7, range:1, speed:13, color:'#e0d060',
    abilities:[['Quick Jab','dmg',1,8,0],['Slipstream','dash',5,0,2],['Rope Trick','pull',2,4,2]] },
  { id:'eel', name:'Eel Dancer', glyph:'ED', shape:'wave', hp:22, atk:8,  def:2, move:6, range:2, speed:12, color:'#5ad4c0',
    abilities:[['Spark Whip','dmg',2,9,0],['Coil and Throw','push',2,6,2],['Slick Skin','shield',0,7,2]] },
  { id:'warden', name:'Coral Warden', glyph:'CW', shape:'coral', hp:30, atk:6,  def:4, move:3, range:2, speed:6,  color:'#e07a9a',
    abilities:[['Coral Spike','dmg',2,8,0],['Reef Wall','shield',2,9,2],['Tidal Roots','stun',2,4,3]] },
  { id:'alchemist', name:'Fog Alchemist', glyph:'FA', shape:'flask', hp:20, atk:7,  def:1, move:4, range:3, speed:9,  color:'#a8d45a',
    abilities:[['Acid Mist','aoe',3,6,1],['Draining Draught','drain',3,7,2],['Fog Veil','shield',3,6,2]] },
  { id:'harpooner', name:'Harpooner', glyph:'HA', shape:'spear', hp:25, atk:9,  def:2, move:4, range:3, speed:8,  color:'#c75a4a',
    abilities:[['Harpoon Throw','dmg',3,10,0],['Reel In','pull',4,5,2],['Barbed Line','stun',3,5,3]] },
  { id:'sage', name:'Lantern Sage', glyph:'LS', shape:'lantern', hp:21, atk:8, def:2, move:4, range:3, speed:10, color:'#f0b060',
    abilities:[['Lantern Flare','dmg',3,9,0],['Guiding Light','heal',4,7,2],['Drown the Dark','ward',4,0,3]] },
];

// 18 enemy kinds: the 12 tideborn mirrors plus 6 named elites/bosses.
export const ENEMY_KINDS = [
  ...CLASSES.map(c => ({ name: 'Tideborn ' + c.name, classId: c.id, elite: false })),
  { name: 'Bell Eater', classId: 'bulwark', elite: true },
  { name: 'Mother of Undertow', classId: 'storm', elite: true },
  { name: 'The Drowned Cartographer', classId: 'sage', elite: true },
  { name: 'Reef Tyrant', classId: 'warden', elite: true },
  { name: 'First Flood', classId: 'eel', elite: true },
  { name: 'Keeper of the Last Bell', classId: 'bellkeeper', elite: true },
];

export const RELICS = [
  ['Brass Lung','+4 max HP, flood damage halved'],['Swift Oar','+1 move for all'],
  ['Glass Harpoon','+2 attack at range 3+'],['Kelp Heart','heal 2 each round'],
  ['Storm Pearl','+10% crit'],['Anchor Charm','cannot be pushed or pulled'],
  ['Fog Lantern','+15 dodge in forest/fog'],['Tide Compass','bells push water 2 rows'],
  ['Coral Plate','+2 defence'],['Eelskin Boots','flood tiles cost 1 move'],
  ['Bell Rope','ringing a bell heals allies 4'],['Salt Sigil','+1 attack on highland'],
  ['Moon Chart','see enemy range always'],['Drowned Crown','+3 attack below half HP'],
  ['Foam Cloak','first hit each map misses'],['Reef Hook','pull abilities +1 range'],
  ['Sailcloth Banner','+2 speed, act earlier'],['Brine Vial','heals also cleanse stun'],
  ['Basalt Heart','+8 max HP, -1 move'],['Gull Feather','dash abilities +2 range'],
  ['Deep Pearl','ward also grants shield 5'],['Iron Bell Clapper','bell toll stuns adjacent foes'],
  ['Tide Ledger','+25% score'],['Wreck Lantern','+1 range for lantern/bell classes'],
  ['Shark Tooth','kills refund the turn action'],['Mermaid Comb','heal abilities +4'],
  ['Storm Sail','+1 move when tide is high'],['Quiet Bell','enemies miss 10% more often'],
  ['Golden Anchor','start each map with shield 8'],['Last Lighthouse','revive one ally at 1 HP per map'],
].map(([name, desc], i) => ({ id: i, name, desc }));

export const OBJECTIVES = {
  rout: 'Rout the tideborn force', bells: 'Ring both bell towers',
  survive: 'Survive the flood rounds', escort: 'Keep the Lantern Sage alive and rout',
  shrine: 'Hold the tide shrine 3 rounds', boss: 'Defeat the named elite',
};

const CAMPAIGN_NAMES = ['First Bell at Saltmarsh','Kelp Forest Ambush','The Rope Bridges',
  'Reef of Small Hours','Fog Over the Shrine','The Cartographer\'s Chart','Basalt Steps',
  'Mother of Undertow','The Sunken Market','Lanterns on Black Water','The Last Bell',
  'Keeper of the Last Bell'];
export const MAPS = [
  ...CAMPAIGN_NAMES.map((name, i) => ({
    name, seed: 1000 + i * 137, campaign: i + 1,
    objective: ['rout','bells','rout','shrine','survive','bells','rout','boss','escort','survive','bells','boss'][i],
    foes: 5 + Math.min(5, Math.floor(i / 2)), rounds: 8 + i,
  })),
  ...Array.from({ length: 12 }, (_, i) => ({
    name: 'Seed Chart ' + (i + 1) + ' — ' + ['Glass Shoals','Widow\'s Reef','Low Water','Bell Graveyard','Eel Nursery','Storm Steps','Salt Cathedral','Drowned Orchard','Gull Rock','The Long Shallows','Mirror Lagoon','Final Chart'][i],
    seed: 7000 + i * 291, campaign: 0,
    objective: ['rout','bells','survive','shrine'][i % 4], foes: 6 + (i % 4), rounds: 10,
  })),
];

export const MODES = [
  { id: 'campaign', name: 'Campaign — 12 bells', desc: '12 named maps, relic draft between maps' },
  { id: 'endless', name: 'Endless Tide', desc: 'Waves rise with the water, score chase' },
  { id: 'skirmish', name: 'Skirmish — 12 seed charts', desc: 'One seeded chart, any objective' },
  { id: 'puzzle', name: 'Puzzle Bells', desc: 'Ring both bells in 6 rounds, fixed squad' },
];

export const COUNTS = { maps: MAPS.length, classes: CLASSES.length,
  abilities: CLASSES.reduce((n, c) => n + c.abilities.length, 0),
  relics: RELICS.length, terrains: Object.keys(TERRAINS).length,
  foes: ENEMY_KINDS.length, modes: MODES.length, objectives: Object.keys(OBJECTIVES).length };
