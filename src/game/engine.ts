import type {
  BossSpec,
  DifficultyLevel,
  FruitSpec,
  FruitTuple,
  GameEvent,
  LegendData,
  PlayerEntity,
  SimWorld,
} from './types';

export const W = 4000;
export const colors = [
  '#43ffd1',
  '#ff527d',
  '#ad80ff',
  '#ffcf55',
  '#49aaff',
  '#a5df41',
  '#d86b36',
  '#454b59',
];
export const KING = '__king__';
export const KING_INTERVAL = 6000;
export const KING_DURATION = 1200;
export const CELL = 48;

const baseFruits: FruitSpec[] = [
  { name: 'Manzana', color: '#e44342', shape: 'round', effect: '', value: 1.2 },
  { name: 'Naranja', color: '#f59b2e', shape: 'citrus', effect: '', value: 1.45 },
  { name: 'Fresa', color: '#e94758', shape: 'rough', effect: '', value: 1.7 },
  { name: 'Plátano', color: '#f7d33f', shape: 'pod', effect: '', value: 1.95 },
  { name: 'Uva', color: '#8252c9', shape: 'cluster', effect: '', value: 2.2 },
  { name: 'Sandía', color: '#f35c69', shape: 'slice', effect: '', value: 2.45 },
  { name: 'Piña', color: '#e5ad38', shape: 'rough', effect: '', value: 2.7 },
  { name: 'Cereza', color: '#de304e', shape: 'berry', effect: '', value: 1.2 },
  { name: 'Mango', color: '#edb64c', shape: 'oval', effect: '', value: 1.45 },
  { name: 'Pera', color: '#a9c34a', shape: 'pear', effect: '', value: 1.7 },
  { name: 'Kiwi', color: '#98734a', shape: 'slice', effect: '', value: 1.95 },
  { name: 'Papaya', color: '#f3a13d', shape: 'oval', effect: '', value: 2.2 },
  { name: 'Coco', color: '#795034', shape: 'coconut', effect: '', value: 2.45 },
  { name: 'Limón', color: '#f6e146', shape: 'lemon', effect: '', value: 2.7 },
  { name: 'Lima', color: '#79b932', shape: 'lemon', effect: '', value: 1.2 },
  { name: 'Mandarina', color: '#f18b29', shape: 'citrus', effect: '', value: 1.45 },
  { name: 'Toronja', color: '#f18d79', shape: 'citrus', effect: '', value: 1.7 },
  { name: 'Durazno', color: '#f69a81', shape: 'peach', effect: '', value: 1.95 },
  { name: 'Nectarina', color: '#d85742', shape: 'peach', effect: '', value: 2.2 },
  { name: 'Ciruela', color: '#87438d', shape: 'oval', effect: '', value: 2.45 },
  { name: 'Albaricoque', color: '#f6ac58', shape: 'peach', effect: '', value: 2.7 },
  { name: 'Arándano', color: '#4b67ad', shape: 'berry', effect: '', value: 1.2 },
  { name: 'Frambuesa', color: '#e43b70', shape: 'cluster', effect: '', value: 1.45 },
  { name: 'Mora', color: '#442b62', shape: 'cluster', effect: '', value: 1.7 },
  { name: 'Grosella roja', color: '#eb4545', shape: 'berry', effect: '', value: 1.95 },
  { name: 'Granada', color: '#bb3346', shape: 'crown', effect: '', value: 2.2 },
  { name: 'Higo', color: '#80496c', shape: 'pear', effect: '', value: 2.45 },
  { name: 'Guayaba', color: '#9fc755', shape: 'round', effect: '', value: 2.7 },
  { name: 'Maracuyá', color: '#aa5c9b', shape: 'slice', effect: '', value: 1.2 },
  { name: 'Pitahaya', color: '#e8418e', shape: 'dragon', effect: '', value: 1.45 },
  { name: 'Carambola', color: '#e8cb43', shape: 'star', effect: '', value: 1.7 },
  { name: 'Lichi', color: '#df747c', shape: 'rough', effect: '', value: 1.95 },
  { name: 'Rambután', color: '#d64243', shape: 'hair', effect: '', value: 2.2 },
  { name: 'Mangostán', color: '#683557', shape: 'crown', effect: '', value: 2.45 },
  { name: 'Chirimoya', color: '#96b76b', shape: 'rough', effect: '', value: 2.7 },
  { name: 'Guanábana', color: '#6b9b48', shape: 'spike', effect: '', value: 1.2 },
  { name: 'Tamarindo', color: '#94623b', shape: 'pod', effect: '', value: 1.45 },
  { name: 'Dátil', color: '#94512c', shape: 'oval', effect: '', value: 1.7 },
  { name: 'Caqui', color: '#ea8a39', shape: 'crown', effect: '', value: 1.95 },
  { name: 'Níspero', color: '#ecae48', shape: 'pear', effect: '', value: 2.2 },
  { name: 'Membrillo', color: '#d6b74e', shape: 'round', effect: '', value: 2.45 },
  { name: 'Aguacate', color: '#6c9845', shape: 'avocado', effect: '', value: 2.7 },
  { name: 'Melón', color: '#dbb884', shape: 'rough', effect: '', value: 1.2 },
  { name: 'Açaí', color: '#553372', shape: 'berry', effect: '', value: 1.45 },
  { name: 'Camu camu', color: '#cf3e64', shape: 'round', effect: '', value: 1.7 },
  { name: 'Lúcuma', color: '#c99b41', shape: 'round', effect: '', value: 1.95 },
  { name: 'Uchuva', color: '#f7b139', shape: 'husk', effect: '', value: 2.2 },
  { name: 'Tuna', color: '#d26082', shape: 'spike', effect: '', value: 2.45 },
  { name: 'Yaca', color: '#c6aa50', shape: 'rough', effect: '', value: 2.7 },
  { name: 'Fruta dorada', color: '#ffd45b', shape: 'gold', effect: 'gold', value: 6 },
  { name: 'Fruta eléctrica', color: '#72e7ff', shape: 'electric', effect: 'electric', value: 2 },
  { name: 'Fruta protectora', color: '#8cf4a5', shape: 'shield', effect: 'shield', value: 2 },
  { name: 'Fruta legendaria', color: '#d2a2ff', shape: 'gem', effect: 'gem', value: 12 },
  { name: 'Fruta venenosa', color: '#9fdb43', shape: 'poison', effect: 'poison', value: 0 },
];

const mythicalList: [string, string, string][] = [
  ['Fruta del tiempo', '#8fdaf8', 'time'],
  ['Fruta inmortal', '#fff09c', 'immortal'],
  ['Fruta del universo', '#af86f4', 'universe'],
  ['Fruta genética', '#78eeb1', 'dna'],
  ['Fruta fantasma', '#c3c7e9', 'phantom'],
  ['Fruta imperial', '#f9c756', 'imperial'],
  ['Fruta del dragón ancestral', '#f66c48', 'dragon'],
  ['Fruta gravitacional', '#f08ba7', 'gravity'],
  ['Fruta del renacimiento', '#a6f18a', 'rebirth'],
  ['Fruta del infinito', '#80d8ff', 'infinity'],
];

export const fruits: FruitSpec[] = [
  ...baseFruits,
  ...mythicalList.map(([name, color, effect]) => ({
    name,
    color,
    effect,
    shape: 'gem',
    value: 5,
  })),
];

export const bosses: BossSpec[] = [
  { type: 'gold', c: '#c79b39', name: 'REY DORADO' },
  { type: 'fire', c: '#f35e32', name: 'REY DE FUEGO' },
  { type: 'ice', c: '#55c9ef', name: 'REY DE HIELO' },
  { type: 'venom', c: '#8dd23f', name: 'REY VENENOSO' },
  { type: 'shadow', c: '#454b59', name: 'REY DE LAS SOMBRAS' },
  { type: 'electric', c: '#478cff', name: 'REY ELÉCTRICO' },
  { type: 'ancient', c: '#c9bca3', name: 'REY ANCESTRAL' },
];

export const modes = [
  'survival',
  'royale',
  'teams',
  'invasion',
  'duel',
  'infinite',
  'hardcore',
  'explore',
  'custom',
  'duos',
  'infection',
  'titan',
];

export const stages = ['Nacimiento', 'Evolución', 'Depredador', 'Legendario'];

export const isBot = (p?: PlayerEntity | { id: string } | null): boolean =>
  !!p && /^bot\d+$/.test(p.id);

export const isKing = (p?: PlayerEntity | { id: string } | null): boolean =>
  !!p && p.id.startsWith(KING);

export const canRevive = (s: SimWorld): boolean =>
  !s.winner && !['royale', 'duel', 'hardcore'].includes(s.mode);

export const evolution = (m: number): number =>
  m >= 1000 ? 3 : m >= 500 ? 2 : m >= 100 ? 1 : 0;

const key = (x: number, y: number): number => Math.floor(x / CELL) + Math.floor(y / CELL) * 128;
const dist = (a: number[], b: number[]): number => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const distance = (a: number[], b: number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export function fruit(
  x = Math.random() * W,
  y = Math.random() * W,
  m: number | null = null,
  type: number | null = null,
): FruitTuple {
  if (type === null) {
    const chance = Math.random();
    if (fruits.length > 54 && chance < 0.002) {
      type = 54 + Math.floor(Math.random() * (fruits.length - 54));
    } else {
      type =
        chance < 0.006
          ? 52
          : chance < 0.017
            ? 49
            : chance < 0.028
              ? 50
              : chance < 0.039
                ? 51
                : chance < 0.05
                  ? 53
                  : Math.floor(Math.random() * 49);
    }
  }
  return [
    Math.max(12, Math.min(W - 12, x)),
    Math.max(12, Math.min(W - 12, y)),
    m ?? fruits[type].value,
    type,
  ];
}

export function world(mode = 'survival'): SimWorld {
  return {
    mode: modes.includes(mode) ? mode : 'survival',
    p: Object.create(null),
    f: Array.from({ length: 950 }, () => fruit()),
    tick: 0,
    nextKing: mode === 'invasion' ? 1200 : KING_INTERVAL,
    kingUntil: 0,
    bossNumber: 0,
    hazards: [],
    deaths: Object.create(null),
    lifeSerial: 0,
    started: false,
    winner: null,
    pickups: [],
    weather: null,
    nextWeather: 900,
    nextPower: 1,
    seenKings: [],
    difficulty: 'normal',
    arena: 'neon',
    equipped: null,
    nextApocalypse: 36000,
    nextEgg: 300,
    eggs: [],
    chests: [],
    nextChest: 700,
    wave: 0,
    nextWave: 600,
    notices: [],
    portals: [],
    traps: [],
  };
}

export function spawn(s: SimWorld, id: string, name: string, c?: string): PlayerEntity {
  let x = 400 + Math.random() * 3200;
  let y = 400 + Math.random() * 3200;
  const boss = id.startsWith(KING);
  const m = boss ? 90 : 24;
  const a = Math.random() * Math.PI * 2;
  if (boss) {
    const players = Object.values(s.p).filter((q) => !isKing(q));
    let best = -1;
    for (let i = 0; i < 24; i++) {
      const xx = 500 + Math.random() * 3000;
      const yy = 500 + Math.random() * 3000;
      const score = players.length
        ? Math.min(...players.map((q) => dist([xx, yy], q.body[0])))
        : Infinity;
      if (score > best) {
        best = score;
        x = xx;
        y = yy;
      }
      if (score > 650 ** 2) break;
    }
  }
  const team =
    s.mode === 'teams' && !boss
      ? Object.values(s.p).filter((q) => q.team === 0).length <=
        Object.values(s.p).filter((q) => q.team === 1).length
        ? 0
        : 1
      : null;
  delete s.deaths[id];
  const entity: PlayerEntity = {
    id,
    name,
    life: ++s.lifeSerial,
    born: s.tick,
    c:
      team === null
        ? c || colors[(Math.random() * colors.length) | 0]
        : team
          ? '#ff527d'
          : '#49aaff',
    team,
    a,
    t: a,
    b: false,
    m,
    energy: 100,
    shieldUntil: 0,
    slowUntil: 0,
    body: Array.from({ length: m }, (_, i) => [x - Math.cos(a) * i * 5, y - Math.sin(a) * i * 5]),
  };
  s.p[id] = entity;
  return entity;
}

export function revive(s: SimWorld, id: string, name: string, c?: string): PlayerEntity | null {
  if (!canRevive(s) || s.p[id]) return null;
  const p = spawn(s, id, name, c);
  p.shieldUntil = s.tick + 100;
  return p;
}

export function bounds(s: SimWorld): [number, number] {
  const inset =
    s.mode === 'royale' && !s.practice56
      ? Math.min(1750, Math.max(0, (s.tick - 600) * 0.17))
      : 0;
  return [inset, W - inset];
}

export function finish(s: SimWorld): void {
  if (!['royale', 'duel'].includes(s.mode) || !s.started || s.winner) return;
  const alive = Object.values(s.p).filter((p) => !isKing(p));
  if (alive.length <= 1) {
    s.winner = alive.length
      ? { id: alive[0].id, name: alive[0].name }
      : { id: null, name: 'Sin supervivientes' };
  }
}

export function radius(p: { id: string; m: number; giant86?: boolean }): number {
  return isKing(p)
    ? 23
    : (10 + Math.min(7, Math.sqrt(Math.max(0, p.m - 24)) * 0.32)) * (p.giant86 ? 1.4 : 1);
}

export function growth(m: number, value: number): number {
  return value * Math.max(0.03, 1 / (1 + Math.max(0, m - 24) / 90));
}

export function info(s: SimWorld): GameEvent {
  const kings = Object.values(s.p).filter(isKing);
  return {
    king: kings.length > 0,
    type: kings[0]?.type,
    name: kings[0]?.name,
    position: kings[0]?.body[0],
    kings: kings.map((k) => ({ type: k.type || 'gold', position: k.body[0] })),
    hazards: s.hazards,
    bounds: bounds(s),
    mode: s.mode,
    winner: s.winner,
    seconds: Math.max(
      0,
      Math.ceil(
        ((kings.length ? Math.max(...kings.map((k) => k.expires ?? s.kingUntil)) : s.nextKing) -
          s.tick) /
          20,
      ),
    ),
  };
}

export function turnLimit59(m: number, boss = false): number {
  return boss ? 0.095 : 0.55 - 0.2 * Math.min(1, Math.max(0, (Number.isFinite(m) ? m : 24) - 24) / 300);
}

export function turnToward59(
  a: number,
  target: number,
  m: number,
  fraction = 1,
  boss = false,
): number {
  const d = Math.atan2(Math.sin(target - a), Math.cos(target - a));
  const limit = turnLimit59(m, boss) * fraction;
  return a + Math.max(-limit, Math.min(limit, d));
}

export function killerFor(s: SimWorld, id: string): PlayerEntity | null {
  const d = s.deaths[id];
  const q = d && d.killerId ? s.p[d.killerId] : undefined;
  return q && q.life === d?.killerLife ? q : null;
}

// =========================================================================
// Legends
// =========================================================================

export const powers: [string, string, string][] = [
  ['shield', 'Escudo', '#8de8ff'],
  ['extreme', 'Turbo extremo', '#ffcd63'],
  ['ghost', 'Fantasma', '#d0a5ff'],
  ['magnet', 'Imán', '#ff7598'],
  ['freeze', 'Congelación', '#95eaff'],
  ['second', 'Segunda oportunidad', '#9ee593'],
  ['fire70', 'Fuego solar', '#ff9350'],
  ['lightning70', 'Rayo', '#d3dbff'],
  ['nature70', 'Naturaleza', '#8df29b'],
  ['dark70', 'Oscuridad', '#ae87ff'],
];

export const weatherNames: Record<string, string> = {
  storm: 'Tormenta eléctrica',
  fog: 'Niebla misteriosa',
  eruption: 'Erupción',
  snow: 'Nevada',
  rain: 'Lluvia de frutas',
  legend: 'Lluvia legendaria',
};

export const chapters: [string, string, string, keyof PlayerEntity, number][] = [
  ['El nacimiento', 'jungle', 'survival', 'fruitCount', 35],
  ['La selva prohibida', 'jungle', 'survival', 'm', 100],
  ['El reino congelado', 'ice', 'survival', 'escaped', 1],
  ['El despertar infernal', 'lava', 'survival', 'kills', 2],
  ['La invasión de las sombras', 'swamp', 'invasion', 'escaped', 1],
  ['La guerra de los siete reyes', 'desert', 'invasion', 'bossKills', 1],
  ['El rey supremo', 'neon', 'survival', 'm', 500],
];

export const shop: [string, string, number][] = [
  ['Oro imperial', '#dba535', 1500],
  ['Infernal', '#a52739', 2000],
  ['Glaciar', '#89d9ef', 1800],
  ['Oscura', '#542773', 1800],
  ['Apocalipsis', '#861a39', 999999999],
];

export const Legends = {
  powers,
  weatherNames,
  chapters,
  shop,
  init(s: SimWorld): SimWorld {
    s.legends = true;
    s.pickups = [];
    s.weather = null;
    s.nextWeather = 900;
    s.nextPower = 1;
    s.seenKings = [];
    return s;
  },
  use(s: SimWorld, p?: PlayerEntity | null): boolean {
    if (!p?.power || (p.powerCooldown ?? 0) > s.tick) return false;
    const k = p.power;
    p.power = null;
    p.powerCooldown = s.tick + 240;
    switch (k) {
      case 'shield':
        p.shieldUntil = Math.max(p.shieldUntil || 0, s.tick + 100);
        break;
      case 'extreme':
        p.extremeUntil = s.tick + 60;
        p.energy = 100;
        break;
      case 'ghost':
        p.ghostUntil = s.tick + 80;
        break;
      case 'magnet':
        p.magnetUntil = s.tick + 160;
        break;
      case 'freeze':
        for (const q of Object.values(s.p)) {
          if (q !== p && !(p.team !== null && q.team === p.team) && distance(q.body[0], p.body[0]) < 230) {
            q.slowUntil = s.tick + 80;
            if (isKing(q) && !isBot(p)) {
              q.hp = Math.max(
                0,
                (q.hp ?? (q.type === 'ancient' ? 150 : q.type === 'gold' ? 120 : 100)) -
                  ((p.dragonUntil ?? 0) > s.tick ? 45 : 30),
              );
              q.hitBy = p.id;
            }
          }
        }
        break;
      case 'second':
        p.secondChance = true;
        break;
      case 'fire70':
        for (const q of Object.values(s.p)) {
          if (isKing(q) && !isBot(p) && distance(q.body[0], p.body[0]) < 190) {
            q.hp = Math.max(0, (q.hp ?? 100) - 25);
            q.hitBy = p.id;
          }
        }
        break;
      case 'lightning70':
        p.energy = Math.min(100, p.energy + 45);
        p.extremeUntil = s.tick + 35;
        break;
      case 'nature70':
        p.magnetUntil = s.tick + 100;
        p.shieldUntil = Math.max(p.shieldUntil || 0, s.tick + 25);
        break;
      case 'dark70':
        p.ghostUntil = s.tick + 45;
        break;
    }
    return true;
  },
  before(s: SimWorld): void {
    if (s.mutations) Mutations.before(s);
    if (s.tick >= s.nextPower) {
      s.nextPower = s.tick + 140;
      if (s.pickups.length < 22) {
        const k = powers[Math.floor(Math.random() * powers.length)][0];
        const p = s.p.me;
        const near = p && Math.random() < 0.65;
        const h = near ? p.body[0] : [Math.random() * W, Math.random() * W];
        const a = Math.random() * 6.28;
        const r = 120 + Math.random() * 200;
        s.pickups.push({
          x: Math.max(25, Math.min(W - 25, h[0] + Math.cos(a) * r)),
          y: Math.max(25, Math.min(W - 25, h[1] + Math.sin(a) * r)),
          k,
          until: s.tick + 1800,
        });
      }
    }
    if (s.tick >= s.nextWeather) {
      const ks = Object.keys(weatherNames);
      const kind = ks[Math.floor(Math.random() * ks.length)];
      s.weather = { kind, until: s.tick + 360 };
      s.nextWeather = s.tick + 1500;
      if (kind === 'rain' || kind === 'legend') {
        const h = s.p.me?.body[0] || [2000, 2000];
        for (let i = 0; i < 45; i++) {
          s.f.push(
            fruit(
              h[0] + (Math.random() - 0.5) * 650,
              h[1] + (Math.random() - 0.5) * 650,
              null,
              kind === 'legend' ? 52 : null,
            ),
          );
        }
      }
    }
    if (s.weather && s.weather.until <= s.tick) s.weather = null;
    s.pickups = s.pickups.filter((k) => k.until > s.tick);
    for (const p of Object.values(s.p)) {
      if (isKing(p)) continue;
      const h = p.body[0];
      if (!p.power && !((p.powerCooldown ?? 0) > s.tick)) {
        const i = s.pickups.findIndex((v) => distance(h, [v.x, v.y]) < radius(p) + 15);
        if (i >= 0) p.power = s.pickups.splice(i, 1)[0].k;
      }
      if ((p.magnetUntil ?? 0) > s.tick) {
        for (const f of s.f) {
          const d = distance(h, f);
          if (d > 1 && d < 145 && f[3] !== 53) {
            f[0] += ((h[0] - f[0]) / d) * 5;
            f[1] += ((h[1] - f[1]) / d) * 5;
          }
        }
      }
      if (p.id.startsWith('bot') && p.power && s.tick % 83 === 0 && Math.random() < 0.5) {
        Legends.use(s, p);
      }
    }
  },
  after(s: SimWorld): void {
    const kings = Object.values(s.p).filter(isKing);
    for (const k of kings) {
      if (k.king73) continue;
      if (k.hp == null) {
        k.maxHp = k.type === 'ancient' ? 150 : k.type === 'gold' ? 120 : 100;
        k.hp = k.maxHp;
      }
      if ((k.slowUntil ?? 0) > s.tick) k.t = k.a;
      if (s.tick - (k.born ?? 0) >= 60 && s.tick % 8 === 0) {
        for (const p of Object.values(s.p)) {
          if (
            isKing(p) ||
            isBot(p) ||
            (p.shieldUntil ?? 0) > s.tick ||
            (p.ghostUntil ?? 0) > s.tick
          ) {
            continue;
          }
          for (let i = 5; i < p.body.length; i += 3) {
            if (distance(k.body[0], p.body[i]) < radius(k) + radius(p) * 0.75) {
              k.hp -=
                ((p.dragonUntil ?? 0) > s.tick ? 8 : 5) *
                (s.mutations ? Mutations.difficulties[s.difficulty]?.damage || 1 : 1);
              k.hitBy = p.id;
              break;
            }
          }
        }
      }
      if (k.hp <= 0) {
        if (isBot({ id: k.hitBy || '' })) {
          k.hp = 1;
          continue;
        }
        const winner = k.hitBy ? s.p[k.hitBy] : undefined;
        if (winner) {
          winner.bossKills = (winner.bossKills || 0) + 1;
          if (k.titan) {
            winner.extraCoins = (winner.extraCoins || 0) + 1200;
            winner.titanKills = (winner.titanKills || 0) + 1;
          }
          if (k.type === 'apocalypse') {
            winner.extraCoins = (winner.extraCoins || 0) + 750;
            winner.apocalypseDefeated = true;
            winner.mutationFinds = [...new Set([...(winner.mutationFinds || []), 'demon'])];
            if (s.mutations) Mutations.announce(s, '¡APOCALIPSIS DERROTADO!');
          }
        }
        for (let i = 0; i < 28; i++) {
          s.f.push(
            fruit(
              k.body[0][0] + (Math.random() - 0.5) * 160,
              k.body[0][1] + (Math.random() - 0.5) * 160,
              null,
              52,
            ),
          );
        }
        delete s.p[k.id];
      }
    }
    const current = Object.values(s.p)
      .filter(isKing)
      .map((k) => k.life);
    if (s.seenKings.length && !current.length) {
      for (const p of Object.values(s.p)) {
        if (!isKing(p)) p.escaped = (p.escaped || 0) + 1;
      }
    }
    s.seenKings = current;
    if (s.mutations) Mutations.after(s);
  },
  defaults(): LegendData {
    return {
      coins: 0,
      owned: [],
      chapter: 0,
      stats: { fruitCount: 0, kills: 0, bossKills: 0, escaped: 0, m: 0 },
      day: '',
      daily: { fruitCount: 0, kills: 0, bossKills: 0, escaped: 0, m: 0 },
      claimed: [],
    };
  },
  record(d: LegendData, p: Partial<PlayerEntity>): void {
    for (const k of ['fruitCount', 'kills', 'bossKills', 'escaped'] as const) {
      d.stats[k] += p[k] || 0;
      d.daily[k] += p[k] || 0;
    }
    d.stats.m = Math.max(d.stats.m, p.m || 0);
    d.daily.m = Math.max(d.daily.m, p.m || 0);
    d.coins +=
      Math.floor((p.fruitCount || 0) / 3) +
      (p.kills || 0) * 15 +
      (p.bossKills || 0) * 150 +
      (p.escaped || 0) * 40;
  },
};

// =========================================================================
// Mutations
// =========================================================================

export const mutationsList: [string, string, string, string][] = [
  ['radio', 'Radiactiva', '#69f34d', 'Resistencia al veneno'],
  ['cyber', 'Cibernética', '#a5c8e1', 'Recarga de energía'],
  ['cosmic', 'Cósmica', '#a57aff', 'Atracción de frutas'],
  ['demon', 'Demoníaca', '#e54851', 'Escudo al renacer'],
  ['crystal', 'Cristalina', '#75e9fa', 'Segunda oportunidad'],
  ['ancient', 'Prehistórica', '#b69b62', 'Resistencia a zonas peligrosas'],
];

export const difficulties: Record<DifficultyLevel, { label: string; speed: number; damage: number }> = {
  easy: { label: 'Fácil', speed: 0.85, damage: 1.25 },
  normal: { label: 'Normal', speed: 1, damage: 1 },
  hard: { label: 'Difícil', speed: 1.13, damage: 0.85 },
  nightmare: { label: 'Pesadilla', speed: 1.24, damage: 0.7 },
};

export const extraMaps: [string, string, string, string, string][] = [
  ['ocean', 'Mundo submarino', '#0d3544', '#226375', '#80d7c4'],
  ['temple', 'Templo maldito', '#342d24', '#68523b', '#d9b56b'],
  ['alien', 'Planeta desconocido', '#211c3b', '#50376e', '#b7f174'],
  ['haunted', 'Bosque embrujado', '#252029', '#4a3c4b', '#d35f69'],
  ['city', 'Ciudad abandonada', '#252d32', '#485359', '#a3b0b3'],
  ['jurassic', 'Mundo jurásico', '#26361d', '#4d5b2b', '#c8bf82'],
];

export const APO = KING + '-apocalypse';
export const APO_INTERVAL = 36000;

function placeNearPlayer(s: SimWorld): { x: number; y: number } {
  const h = s.p.me?.body[0] || [2000, 2000];
  const a = Math.random() * Math.PI * 2;
  const r = 180 + Math.random() * 250;
  return {
    x: Math.max(70, Math.min(W - 70, h[0] + Math.cos(a) * r)),
    y: Math.max(70, Math.min(W - 70, h[1] + Math.sin(a) * r)),
  };
}

function rewardEggChest(s: SimWorld, p: PlayerEntity, rarity: number): void {
  p.extraCoins = (p.extraCoins || 0) + [25, 90, 240][rarity];
  if (rarity > 0) {
    const m = mutationsList[Math.floor(Math.random() * mutationsList.length)][0];
    p.mutationFinds = [...new Set([...(p.mutationFinds || []), m])];
    Mutations.announce(s, 'ADN descubierto · ' + mutationsList.find((x) => x[0] === m)?.[1]);
  } else {
    p.energy = 100;
    Mutations.announce(s, 'Recompensa · 25 monedas y turbo');
  }
  if (rarity === 1 && !p.power) p.power = 'magnet';
  if (rarity === 2) {
    p.shieldUntil = s.tick + 100;
    for (let i = 0; i < 6; i++) {
      s.f.push(
        fruit(
          p.body[0][0] + (Math.random() - 0.5) * 100,
          p.body[0][1] + (Math.random() - 0.5) * 100,
          null,
          52,
        ),
      );
    }
  }
}

export const Mutations = {
  mutations: mutationsList,
  difficulties,
  maps: extraMaps,
  APO,
  INTERVAL: APO_INTERVAL,
  init(
    s: SimWorld,
    opts: { difficulty?: DifficultyLevel; arena?: string; equipped?: string | null } = {},
  ): SimWorld {
    s.mutations = true;
    s.difficulty = opts.difficulty && difficulties[opts.difficulty] ? opts.difficulty : 'normal';
    s.arena = opts.arena || 'neon';
    s.equipped = mutationsList.some((m) => m[0] === opts.equipped) ? opts.equipped || null : null;
    s.nextApocalypse = APO_INTERVAL;
    s.nextEgg = 300;
    s.eggs = [];
    s.chests = [];
    s.nextChest = 700;
    s.wave = 0;
    s.nextWave = 600;
    s.notices = [];
    s.portals = [];
    s.traps = [];
    if (!['royale', 'duel'].includes(s.mode)) {
      s.portals = [
        [700, 700],
        [3300, 3300],
        [700, 3300],
        [3300, 700],
      ];
      const hazardMap: Record<string, 'lava' | 'ice' | 'plant'> = {
        lava: 'lava',
        ice: 'ice',
        jungle: 'plant',
        jurassic: 'plant',
        haunted: 'plant',
      };
      const hazard = hazardMap[s.arena];
      if (hazard) {
        for (let i = 0; i < 5; i++) {
          s.traps.push({ x: 550 + i * 700, y: 1000 + (i % 2) * 1700, kind: hazard });
        }
      }
    }
    return s;
  },
  announce(s: SimWorld, text: string): void {
    s.notices.push({ text, tick: s.tick });
    if (s.notices.length > 8) s.notices.shift();
  },
  equip(s: SimWorld, p?: PlayerEntity | null): void {
    if (!p || p.mutationApplied) return;
    p.mutationApplied = true;
    p.mutation = s.equipped;
    if (p.mutation === 'demon') p.shieldUntil = Math.max(p.shieldUntil || 0, s.tick + 100);
    if (p.mutation === 'crystal') p.secondChance = true;
  },
  boss(s: SimWorld): PlayerEntity {
    const k = spawn(s, APO, 'APOCALIPSIS', '#a31e39');
    Object.assign(k, {
      type: 'apocalypse',
      hp: 360,
      maxHp: 360,
      phase: 1,
      expires: s.tick + 2400,
      warningUntil: s.tick + 80,
      nextAttack: s.tick + 140,
      m: 180,
    });
    Mutations.announce(s, 'APOCALIPSIS · FASE I — prepárate');
    return k;
  },
  enableRare51(s: SimWorld): SimWorld {
    if (!s.rare51) {
      s.rare51 = [];
      s.nextRare51 = s.tick + 1200;
    }
    return s;
  },
  tickRare51(s: SimWorld): void {
    if (
      !Array.isArray(s.rare51) ||
      !['survival', 'invasion', 'infinite', 'hardcore', 'explore', 'custom'].includes(s.mode)
    ) {
      return;
    }
    if (s.tick >= (s.nextRare51 ?? 0)) {
      s.nextRare51 = s.tick + 1800 + Math.floor(Math.random() * 1200);
      if (s.rare51.length < 2) {
        const k = mutationsList[Math.floor(Math.random() * mutationsList.length)][0];
        s.rare51.push({
          x: 80 + Math.random() * (W - 160),
          y: 80 + Math.random() * (W - 160),
          k,
          until: s.tick + 4800,
        });
      }
    }
    const players = Object.values(s.p).filter((p) => !isKing(p) && !isBot(p));
    s.rare51 = s.rare51.filter((v) => {
      if (v.until <= s.tick) return false;
      const p = players.find((pl) => distance(pl.body[0], [v.x, v.y]) < radius(pl) + 14);
      if (!p) return true;
      if (p.mutation && p.mutation !== v.k) {
        p.combo52 = [p.mutation, v.k].sort().join('+');
        p.comboUntil52 = s.tick + 600;
        Mutations.announce(s, 'FUSIÓN GENÉTICA · 30 segundos de energía extra');
      }
      p.mutation = v.k;
      p.mutationApplied = true;
      p.mutationFinds = [...new Set([...(p.mutationFinds || []), v.k])];
      if (v.k === 'demon') p.shieldUntil = Math.max(p.shieldUntil || 0, s.tick + 100);
      if (v.k === 'crystal') p.secondChance = true;
      Mutations.announce(s, 'MUTACIÓN · ' + mutationsList.find((m) => m[0] === v.k)?.[1]);
      return false;
    });
  },
  before(s: SimWorld): void {
    if (!s.mutations) return;
    Mutations.tickRare51(s);
    if (s.domination) Domination.before(s);
    const p = s.p.me;
    Mutations.equip(s, p);
    if (p && (p.comboUntil52 ?? 0) > s.tick) p.energy = Math.min(100, p.energy + 0.25);
    if (s.tick >= s.nextApocalypse) {
      s.nextApocalypse = s.tick + APO_INTERVAL;
      if (!['royale', 'duel', 'explore'].includes(s.mode) && s.domination?.kings !== false && !s.p[APO]) {
        Mutations.boss(s);
      }
    }
    const k = s.p[APO];
    if (k) {
      const phase = (k.hp ?? 360) <= 120 ? 3 : (k.hp ?? 360) <= 240 ? 2 : 1;
      if (phase > (k.phase || 1)) {
        k.phase = phase;
        k.warningUntil = s.tick + 80;
        Mutations.announce(s, 'APOCALIPSIS · FASE ' + phase);
        const spec = bosses[phase === 2 ? 1 : 4];
        const id = KING + '-apocalypse-minion' + phase;
        Object.assign(spawn(s, id, spec.name, spec.c), spec, { expires: s.tick + 650 });
      }
      if (s.tick >= (k.nextAttack ?? 0)) {
        k.nextAttack = s.tick + 220;
        const [x, y] = k.body[0];
        k.attack = { x, y, at: s.tick + 60 };
        Mutations.announce(s, '¡Aléjate del círculo de Apocalipsis!');
      }
      if (k.attack && s.tick >= k.attack.at) {
        for (const q of Object.values(s.p)) {
          if (
            !isKing(q) &&
            (q.shieldUntil ?? 0) <= s.tick &&
            distance(q.body[0], [k.attack.x, k.attack.y]) < 130
          ) {
            q.slowUntil = s.tick + 70;
            q.energy = Math.max(0, q.energy - 30);
          }
        }
        k.attack = null;
      }
    }
    if (s.mode === 'infinite' && s.tick >= s.nextWave) {
      s.wave++;
      s.nextWave = s.tick + 1200;
      s.nextKing = Math.min(s.nextKing, s.tick + 100);
      Mutations.announce(s, 'OLEADA ' + s.wave);
    }
    if (!p) return;
    const h = p.body[0];
    if (p.mutation === 'cyber') p.energy = Math.min(100, p.energy + 0.3);
    if (p.mutation === 'cosmic' && s.tick % 2 === 0) {
      for (const f of s.f) {
        const d = distance(h, f);
        if (d > 1 && d < 90 && f[3] !== 53) {
          f[0] += ((h[0] - f[0]) / d) * 2;
          f[1] += ((h[1] - f[1]) / d) * 2;
        }
      }
    }
    if (s.tick >= s.nextEgg) {
      s.nextEgg = s.tick + 700;
      if (s.eggs.length < 4) {
        const r = Math.random();
        s.eggs.push({ ...placeNearPlayer(s), rarity: r < 0.08 ? 2 : r < 0.35 ? 1 : 0, until: s.tick + 2400 });
      }
    }
    if (s.tick >= s.nextChest) {
      s.nextChest = s.tick + 1400;
      if (s.chests.length < 2) {
        s.chests.push({ ...placeNearPlayer(s), rarity: 1, until: s.tick + 2800 });
      }
    }
    for (const kName of ['eggs', 'chests'] as const) {
      s[kName] = s[kName].filter((v) => {
        if (distance(h, [v.x, v.y]) < radius(p) + 16) {
          rewardEggChest(s, p, v.rarity);
          return false;
        }
        return v.until > s.tick;
      });
    }
    if (!((p.portalUntil ?? 0) > s.tick)) {
      for (let i = 0; i < s.portals.length; i++) {
        if (distance(h, s.portals[i]) < 24) {
          const to = s.portals[i ^ 1];
          const dx = to[0] - h[0];
          const dy = to[1] - h[1];
          p.body = p.body.map((v) => [
            Math.max(8, Math.min(W - 8, v[0] + dx)),
            Math.max(8, Math.min(W - 8, v[1] + dy)),
          ]);
          p.portalUntil = s.tick + 160;
          p.shieldUntil = Math.max(p.shieldUntil || 0, s.tick + 40);
          Mutations.announce(s, 'Portal atravesado');
          break;
        }
      }
    }
    if ((p.shieldUntil ?? 0) <= s.tick && p.mutation !== 'ancient') {
      for (const z of s.traps) {
        if (distance(h, [z.x, z.y]) < 43) {
          p.slowUntil = s.tick + 15;
          if (z.kind === 'lava') p.m = Math.max(24, p.m - 0.08);
        }
      }
    }
  },
  after(s: SimWorld): void {
    if (!s.mutations) return;
    const p = s.p.me;
    if (p && p.lastFruit !== undefined) {
      p.discovered = [...new Set([...(p.discovered || []), p.lastFruit])];
    }
  },
  speed(s: SimWorld, p: PlayerEntity, v: number): number {
    if (!s.mutations || !isKing(p)) return v;
    let f = difficulties[s.difficulty]?.speed || 1;
    if (s.mode === 'infinite') f *= 1 + Math.min(0.25, (s.wave || 0) * 0.025);
    if (p.type === 'apocalypse') {
      return s.tick < (p.warningUntil ?? 0) ? 3.8 : Math.min(10, (6.1 + ((p.phase || 1) - 1) * 0.65) * f);
    }
    return Math.min(10, v * f);
  },
};

// =========================================================================
// Domination
// =========================================================================

export const species: [string, string, string][] = [
  ['normal', 'Clásica', 'Sin modificador'],
  ['venom', 'Venenosa', 'Resiste veneno'],
  ['aquatic', 'Acuática', 'Más ágil bajo el agua'],
  ['armor', 'Blindada', 'Escudo inicial de 6 s'],
  ['spectral', 'Espectral', 'Camuflaje inicial de 4 s'],
];

export const titans: [string, string, string][] = [
  ['leviathan', 'LEVIATÁN', '#207e9c'],
  ['hydra', 'HIDRA', '#68964d'],
  ['cosmic', 'DEVORADOR CÓSMICO', '#6853b2'],
  ['thanatos', 'TÁNATOS', '#5b4350'],
];

export const Domination = {
  species,
  titans,
  mythical: mythicalList,
  init(s: SimWorld, o: { species?: string; bots?: number; fruits?: number; kings?: boolean } = {}): SimWorld {
    if (s.domination) return s;
    const explore = s.mode === 'explore';
    s.domination = {
      species: species.some((x) => x[0] === o.species) ? o.species! : 'normal',
      bots: explore ? 0 : s.mode === 'custom' ? clamp(Math.floor(+(o.bots ?? 0)), 0, 30) : s.mode === 'duel' ? 1 : 18,
      kings: !explore && (s.mode !== 'custom' || o.kings !== false),
      fruitTarget: s.mode === 'custom' ? clamp(Math.floor(+(o.fruits ?? 950)), 300, 1500) : 950,
      nextTitan: s.tick + 48000,
      titanIndex: 0,
      creatures: [],
      nextCreature: s.tick + 30,
    };
    if (s.mode === 'custom') s.f = s.f.slice(0, s.domination.fruitTarget);
    if (explore) {
      s.traps = [];
      s.nextKing = Number.MAX_SAFE_INTEGER;
      s.nextApocalypse = Number.MAX_SAFE_INTEGER;
    }
    return s;
  },
  speed(s: SimWorld, p: PlayerEntity, v: number): number {
    if (p.species === 'aquatic' && s.arena === 'ocean') v *= 1.12;
    if ((p.gravityUntil ?? 0) > s.tick) v *= 0.9;
    return v;
  },
  titan(s: SimWorld, i = 0): PlayerEntity {
    const [type, name, c] = titans[i % titans.length];
    const k = spawn(s, KING + '-titan', name, c);
    Object.assign(k, {
      type,
      titan: true,
      hp: 520,
      maxHp: 520,
      warningUntil: s.tick + 100,
      expires: s.tick + 3000,
      nextAttack: s.tick + 160,
      m: 190,
    });
    Mutations.announce(s, name + ' · TITÁN ANCESTRAL');
    return k;
  },
  eat(s: SimWorld, p: PlayerEntity, e: string): void {
    if (isBot(p) || isKing(p)) return;
    switch (e) {
      case 'time':
        for (const q of Object.values(s.p)) {
          if (q !== p && distance(q.body[0], p.body[0]) < 240) q.slowUntil = s.tick + 100;
        }
        break;
      case 'immortal':
        p.shieldUntil = s.tick + 200;
        break;
      case 'universe':
        p.extraCoins = (p.extraCoins || 0) + 30;
        p.bonusXP = (p.bonusXP || 0) + 100;
        break;
      case 'dna':
        p.mutationFinds = [
          ...new Set([...(p.mutationFinds || []), mutationsList[Math.floor(Math.random() * 6)][0]]),
        ];
        break;
      case 'phantom':
        p.ghostUntil = s.tick + 100;
        break;
      case 'imperial':
        p.extraCoins = (p.extraCoins || 0) + 100;
        break;
      case 'dragon':
        p.dragonUntil = s.tick + 200;
        break;
      case 'gravity':
        p.magnetUntil = s.tick + 200;
        break;
      case 'rebirth':
        p.secondChance = true;
        break;
      case 'infinity':
        p.infinityUntil = s.tick + 200;
        break;
    }
  },
  hydraHeads(k: Pick<PlayerEntity, 'body' | 'a'>): { x: number; y: number; a: number; i: number }[] {
    const [x, y] = k.body[0];
    const a = k.a || 0;
    return [-1, 0, 1].map((side, i) => ({
      x: x + Math.cos(a) * (-Math.abs(side) * 16) + Math.sin(a) * side * 45,
      y: y + Math.sin(a) * (-Math.abs(side) * 16) - Math.cos(a) * side * 45,
      a: a - side * 0.48,
      i,
    }));
  },
  hydraStep(s: SimWorld, k: PlayerEntity): void {
    if (!Array.isArray(k.heads)) {
      k.heads = [0, 1, 2].map((i) => ({ next: s.tick + 100 + i * 55, attack: null }));
    }
    const heads = Domination.hydraHeads(k);
    for (let i = 0; i < 3; i++) {
      const h = k.heads[i];
      const pos = heads[i];
      if (!h.attack && s.tick >= h.next) {
        const targets = Object.values(s.p)
          .filter((q) => !isKing(q) && distance(q.body[0], [pos.x, pos.y]) < 360)
          .sort((a, b) => distance(a.body[0], [pos.x, pos.y]) - distance(b.body[0], [pos.x, pos.y]));
        const target = targets[0]?.body[0];
        h.attack = {
          x: target ? target[0] : pos.x + Math.cos(pos.a) * 100,
          y: target ? target[1] : pos.y + Math.sin(pos.a) * 100,
          at: s.tick + 55,
          r: 85,
        };
        h.next = s.tick + 240 + i * 30;
        Mutations.announce(s, 'HIDRA · Cabeza ' + (i + 1) + ' · ¡Esquiva!');
      }
      if (h.attack && s.tick >= h.attack.at) {
        for (const q of Object.values(s.p)) {
          if (
            isKing(q) ||
            (q.shieldUntil ?? 0) > s.tick ||
            (q.ghostUntil ?? 0) > s.tick ||
            distance(q.body[0], [h.attack.x, h.attack.y]) >= h.attack.r
          ) {
            continue;
          }
          if (i === 0) q.slowUntil = Math.max(q.slowUntil || 0, s.tick + 65);
          else if (i === 1) q.energy = Math.max(0, q.energy - 28);
          else {
            q.energy = Math.max(0, q.energy - 12);
            q.slowUntil = Math.max(q.slowUntil || 0, s.tick + 35);
          }
        }
        h.attack = null;
      }
    }
  },
  before(s: SimWorld): void {
    const d = s.domination;
    if (!d) return;
    const p = s.p.me;
    if (p && !p.species) {
      p.species = d.species;
      if (p.species === 'armor') p.shieldUntil = Math.max(p.shieldUntil || 0, s.tick + 120);
      if (p.species === 'spectral') p.ghostUntil = s.tick + 80;
    }
    if (d.kings && !['duel', 'royale'].includes(s.mode) && s.tick >= d.nextTitan) {
      d.nextTitan = s.tick + 48000;
      if (!s.p[KING + '-titan']) Domination.titan(s, d.titanIndex++);
    }
    const k = s.p[KING + '-titan'];
    if (k?.type === 'hydra') {
      Domination.hydraStep(s, k);
    } else if (k) {
      if (s.tick >= (k.nextAttack ?? 0)) {
        k.nextAttack = s.tick + 240;
        k.attack = { x: k.body[0][0], y: k.body[0][1], at: s.tick + 60 };
        Mutations.announce(s, k.name + ' · ¡Aléjate de la zona!');
      }
      if (k.attack && s.tick >= k.attack.at) {
        for (const q of Object.values(s.p)) {
          if (
            !isKing(q) &&
            (q.shieldUntil ?? 0) <= s.tick &&
            distance(q.body[0], [k.attack.x, k.attack.y]) < 140
          ) {
            q.slowUntil = s.tick + (k.type === 'leviathan' ? 140 : 80);
            q.energy = Math.max(0, q.energy - (k.type === 'hydra' ? 40 : 25));
            if (k.type === 'cosmic') q.gravityUntil = s.tick + 140;
          }
        }
        if (k.type === 'thanatos' && Object.values(s.p).filter(isKing).length < 4) {
          const spec = bosses[4];
          Object.assign(spawn(s, KING + '-titan-minion', spec.name, spec.c), spec, {
            expires: s.tick + 500,
          });
        }
        k.attack = null;
      }
    }
    if (s.tick >= d.nextCreature) {
      d.nextCreature = s.tick + 180;
      if (d.creatures.length < 12) {
        const kind =
          s.arena === 'desert'
            ? 'scorpion'
            : ['jungle', 'jurassic', 'haunted'].includes(s.arena)
              ? 'plant'
              : s.arena === 'ocean'
                ? 'fish'
                : 'firefly';
        d.creatures.push({
          kind,
          x: 100 + Math.random() * 3800,
          y: 100 + Math.random() * 3800,
          a: Math.random() * 6.28,
          until: s.tick + 2000,
        });
      }
    }
    d.creatures = d.creatures.filter((c) => c.until > s.tick);
    for (const c of d.creatures) {
      if (c.kind !== 'plant') {
        c.x = clamp(c.x + Math.cos(c.a) * 1.3, 40, 3960);
        c.y = clamp(c.y + Math.sin(c.a) * 1.3, 40, 3960);
        if (s.tick % 40 === 0) c.a += (Math.random() - 0.5) * 2;
      }
      if (
        p &&
        distance(p.body[0], [c.x, c.y]) < 30 &&
        s.mode !== 'explore' &&
        ['plant', 'scorpion'].includes(c.kind) &&
        (p.shieldUntil ?? 0) <= s.tick
      ) {
        p.slowUntil = s.tick + 12;
      }
    }
  },
};

// =========================================================================
// Main simulation step
// =========================================================================

export function step(s: SimWorld, legacyTurn = false): void {
  if (s.winner) return;
  s.tick++;
  if (s.legends) Legends.before(s);
  if (s.tick >= s.nextKing) {
    s.nextKing += s.mode === 'invasion' ? 1800 : KING_INTERVAL;
    if (!['duel', 'explore'].includes(s.mode) && s.domination?.kings !== false) {
      s.kingUntil = s.tick + KING_DURATION;
      const n = s.mode === 'invasion' ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const spec = bosses[s.bossNumber++ % bosses.length];
        const bid = i ? KING + i : KING;
        Object.assign(spawn(s, bid, spec.name, spec.c), spec);
      }
    }
  }
  for (const p of Object.values(s.p)) {
    if (isKing(p) && s.tick >= (p.expires ?? s.kingUntil)) delete s.p[p.id];
  }
  s.hazards = s.hazards.filter((z) => z.until > s.tick);
  const [min, max] = bounds(s);
  const ps = Object.values(s.p);
  const dead = new Map<string, { reason: string; killerId: string | null; killerName: string | null; killerLife?: number }>();
  const grid = new Map<number, [string, number, number, number][]>();
  const fg = new Map<number, number[]>();
  const eaten = new Set<number>();
  const bodyRadii: number[] = [];

  for (let i = 0; i < s.f.length; i++) {
    const f = s.f[i];
    const k = key(f[0], f[1]);
    let v = fg.get(k);
    if (!v) fg.set(k, (v = []));
    v.push(i);
  }

  const kings = ps.filter(isKing);
  for (const king of kings) {
    const h = king.body[0];
    let best = Infinity;
    let v: [number, number] | null = null;
    for (const p of ps) {
      if (isKing(p) || (p.shieldUntil ?? 0) > s.tick) continue;
      const d = dist(h, p.body[0]);
      if (d < best && d < 460 ** 2) {
        best = d;
        v = p.body[0];
      }
    }
    if (v && s.tick - (king.born ?? 0) >= 60) {
      king.t = Math.atan2(v[1] - h[1], v[0] - h[0]);
    } else if (s.tick % 35 === 0) {
      king.t = king.a + (Math.random() - 0.5) * 1.4;
    }
    if (h[0] < min + 180 || h[1] < min + 180 || h[0] > max - 180 || h[1] > max - 180) {
      king.t = Math.atan2(W / 2 - h[1], W / 2 - h[0]);
    }
    if (king.type === 'venom' && s.tick - (king.born ?? 0) >= 60 && s.tick % 20 === 0) {
      s.hazards.push({ x: h[0], y: h[1], until: s.tick + 100 });
    }
  }

  for (const p of ps) {
    const boss = isKing(p);
    const target = p.t ?? p.a;
    if (legacyTurn) {
      const d = Math.atan2(Math.sin(target - p.a), Math.cos(target - p.a));
      const turn = boss ? 0.095 : 0.25 - 0.07 * Math.min(1, Math.max(0, p.m - 24) / 300);
      p.a += Math.max(-turn, Math.min(turn, d));
    } else {
      p.a = turnToward59(p.a, target, p.m, 1, boss);
    }
    let h = p.body[0];
    const boost = !boss && p.b && p.energy > 1;
    let v = boss
      ? s.tick - (p.born ?? 0) < 60
        ? 4.5
        : p.type === 'fire' && s.tick % 120 < 18
          ? 8.5
          : p.type === 'ancient'
            ? 6.5
            : 6.1
      : boost
        ? 12
        : 7;
    if (s.mutations) v = Mutations.speed(s, p, v);
    if (boss && s.expedition80) v *= 1 + ((p.phase80 || 1) - 1) * 0.12;
    if (boss && (p.slowUntil ?? 0) > s.tick) v *= 0.6;
    if (!boss) {
      for (const k of kings) {
        if (
          (p.shieldUntil ?? 0) <= s.tick &&
          s.tick - (k.born ?? 0) >= 60 &&
          dist(h, k.body[0]) < 100 ** 2
        ) {
          if (k.type === 'ice') v *= 0.88;
          if (k.type === 'electric') p.energy = Math.max(0, p.energy - 0.45);
        }
      }
      if (
        s.hazards.some((z) => dist(h, [z.x, z.y]) < 55 ** 2) &&
        (p.shieldUntil ?? 0) <= s.tick &&
        (s.legends || (p.mutation !== 'ancient' && p.mutation !== 'radio'))
      ) {
        p.slowUntil = s.tick + 20;
        p.m = Math.max(24, p.m - 0.07);
      }
      if ((p.slowUntil ?? 0) > s.tick) v *= 0.75;
      if (s.domination) v = Domination.speed(s, p, v);
      if (s.legends && (p.extremeUntil ?? 0) > s.tick) v = boost ? 16 : 13;
    }
    if (boost) {
      p.m = Math.max(24, p.m - 0.15);
      p.energy = Math.max(0, p.energy - 1.15);
    } else {
      p.energy = Math.min(100, p.energy + 0.42);
    }
    const oldHead = h;
    h = [h[0] + Math.cos(p.a) * v, h[1] + Math.sin(p.a) * v];
    const lethalEdge = s.mode === 'royale' && !s.practice56;
    if (!lethalEdge || boss) {
      h = [Math.max(min, Math.min(max, h[0])), Math.max(min, Math.min(max, h[1]))];
    }
    if (h[0] !== oldHead[0] || h[1] !== oldHead[1]) p.body.unshift(h);
    while (p.body.length > Math.floor(p.m)) p.body.pop();
    if (!boss && lethalEdge && (h[0] < min || h[1] < min || h[0] > max || h[1] > max)) {
      dead.set(p.id, { reason: 'boundary', killerId: null, killerName: null });
    }
    const cx = Math.floor(h[0] / CELL);
    const cy = Math.floor(h[1] / CELL);
    const r = radius(p) + 13;
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const list = fg.get(cx + i + (cy + j) * 128);
        if (!list) continue;
        for (const n of list) {
          if (!eaten.has(n) && dist(h, s.f[n]) < r * r) {
            eaten.add(n);
            const f = s.f[n];
            const effect = fruits[f[3]]?.effect || '';
            if (effect === 'poison') {
              if (
                !boss &&
                (p.shieldUntil ?? 0) <= s.tick &&
                p.mutation !== 'radio' &&
                p.species !== 'venom'
              ) {
                p.m = Math.max(24, p.m - 2);
              }
            } else {
              p.m +=
                growth(p.m, f[2]) *
                ((p.infinityUntil ?? 0) > s.tick ? 1.6 : 1);
              if (effect === 'electric') p.energy = 100;
              if (effect === 'shield') p.shieldUntil = s.tick + 100;
            }
            p.lastFruit = f[3];
            if (s.mutations && p.id === 'me') {
              p.discovered = p.discovered || [];
              if (!p.discovered.includes(f[3])) p.discovered.push(f[3]);
            }
            if (s.domination) Domination.eat(s, p, effect);
            if (s.legends) p.fruitCount = (p.fruitCount || 0) + 1;
          }
        }
      }
    }
    bodyRadii.push(radius(p));
  }

  const wanted = new Set<number>();
  for (const p of ps) {
    if (isKing(p)) continue;
    const h = p.body[0];
    const cx = Math.floor(h[0] / CELL);
    const cy = Math.floor(h[1] / CELL);
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) wanted.add(cx + i + (cy + j) * 128);
    }
  }
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    const r = bodyRadii[i];
    for (let n = 0; n < p.body.length; n += 2) {
      const q = p.body[n];
      const k = key(q[0], q[1]);
      if (!wanted.has(k)) continue;
      let list = grid.get(k);
      if (!list) grid.set(k, (list = []));
      list.push([p.id, q[0], q[1], r]);
    }
  }
  for (const p of ps) {
    if (isKing(p)) continue;
    const h = p.body[0];
    const cx = Math.floor(h[0] / CELL);
    const cy = Math.floor(h[1] / CELL);
    const headRadius71 = radius(p) * 0.75;
    outer: for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const list = grid.get(cx + i + (cy + j) * 128);
        if (!list) continue;
        for (const q of list) {
          if (q[0] === p.id || (p.team !== null && s.p[q[0]]?.team === p.team)) continue;
          const r = q[3] + headRadius71;
          if ((h[0] - q[1]) ** 2 + (h[1] - q[2]) ** 2 < r * r) {
            const killer = s.p[q[0]];
            if (isBot(killer) && p.m >= 500) continue;
            if (s.legends && (killer.ghostUntil ?? 0) > s.tick) continue;
            if (
              (p.shieldUntil ?? 0) > s.tick ||
              (p.ghostUntil ?? 0) > s.tick ||
              dead.has(p.id) ||
              (isKing(killer) &&
                (s.tick - (killer.born ?? 0) < 60 || (killer.warningUntil ?? 0) > s.tick))
            ) {
              continue;
            }
            if (p.secondChance) {
              p.secondChance = false;
              p.shieldUntil = s.tick + 100;
              continue;
            }
            dead.set(p.id, {
              reason: 'collision',
              killerId: killer.id,
              killerName: killer.name,
              killerLife: killer.life,
            });
            break outer;
          }
        }
      }
    }
  }
  if (eaten.size) s.f = s.f.filter((_, i) => !eaten.has(i));
  for (const [id, cause] of dead) {
    const p = s.p[id];
    if (!p) continue;
    const stride = Math.max(4, Math.ceil(p.body.length / 500));
    const value = 3 + Math.min(5, Math.max(0, p.m - 100) / 150);
    for (let i = 0; i < p.body.length; i += stride) {
      s.f.push(fruit(p.body[i][0], p.body[i][1], value, Math.floor(Math.random() * 49)));
    }
    if (s.legends && cause.killerId && s.p[cause.killerId]) {
      const k = s.p[cause.killerId];
      k.kills = (k.kills || 0) + 1;
      k.streak = s.tick - (k.lastKill ?? -9999) < 200 ? (k.streak || 1) + 1 : 1;
      k.lastKill = s.tick;
    }
    s.deaths[id] = {
      ...cause,
      tick: s.tick,
      fruitCount: p.fruitCount || 0,
      kills: p.kills || 0,
      bossKills: p.bossKills || 0,
      escaped: p.escaped || 0,
      extraCoins: p.extraCoins || 0,
      bonusXP: p.bonusXP || 0,
      titanKills: p.titanKills || 0,
      apocalypseDefeated: !!p.apocalypseDefeated,
      mutationFinds: p.mutationFinds || [],
      discovered: p.discovered || [],
      m: p.m,
    };
    delete s.p[id];
  }
  if (s.legends) Legends.after(s);
  finish(s);
  const floor = s.domination?.fruitTarget || s.betaFruitTarget || 950;
  while (s.f.length < floor) s.f.push(fruit());
  if (s.f.length > floor + 550) s.f.splice(0, s.f.length - floor - 550);
}

export function botSteer(s: SimWorld, p: PlayerEntity): void {
  p.b = false;
  const h = p.body[0];
  let best = Infinity;
  let target: FruitTuple | null = null;
  const weighted = p.id.endsWith('3');
  for (const f of s.f) {
    if (fruits[f[3]]?.effect === 'poison') continue;
    const d = dist(h, f) / (weighted ? Math.max(1, f[2]) : 1);
    if (d < best) {
      best = d;
      target = f;
    }
  }
  if (target) p.t = Math.atan2(target[1] - h[1], target[0] - h[0]);
  let risk = 95 ** 2;
  let avoid: [number, number] | null = null;
  for (const q of Object.values(s.p)) {
    if (q === p || (p.team !== null && p.team === q.team)) continue;
    for (let i = 0; i < q.body.length; i += 4) {
      const v = q.body[i];
      if (Math.abs(h[0] - v[0]) >= 95 || Math.abs(h[1] - v[1]) >= 95) continue;
      const d = dist(h, v);
      if (d < risk) {
        risk = d;
        avoid = v;
      }
    }
  }
  if (s.legends && risk >= 95 ** 2 && Math.random() < 0.32) {
    p.b = false;
    const role = (Number(p.id.replace(/\D/g, '')) || 0) % 6;
    const foes = Object.values(s.p).filter(
      (q) =>
        q !== p &&
        !isKing(q) &&
        q.m < Math.max(100, p.m * 1.5) &&
        (p.team === null || q.team !== p.team),
    );
    const q = foes.sort((a, b) => dist(h, a.body[0]) - dist(h, b.body[0]))[0];
    if (q && [0, 1, 5].includes(role) && dist(h, q.body[0]) < 420 ** 2) {
      const lead = role === 1 ? 40 : 20;
      p.t = Math.atan2(
        q.body[0][1] + Math.sin(q.a) * lead - h[1],
        q.body[0][0] + Math.cos(q.a) * lead - h[0],
      );
      p.b = role === 0 && p.energy > 65 && Math.random() < 0.35;
    }
    if (role === 2 || role === 4) {
      const rare = s.f
        .filter((f) => f[3] >= 49 && f[3] < 53 && dist(h, f) < 400 ** 2)
        .sort((a, b) => dist(h, a) - dist(h, b))[0];
      if (rare) p.t = Math.atan2(rare[1] - h[1], rare[0] - h[0]);
    }
    if (role === 3) {
      const k = Object.values(s.p).find((q2) => isKing(q2) && dist(h, q2.body[0]) < 400 ** 2);
      if (k) {
        p.t = Math.atan2(h[1] - k.body[0][1], h[0] - k.body[0][0]);
        p.b = true;
      }
    }
  }
  if (risk < 80 ** 2 && avoid) p.t = Math.atan2(h[1] - avoid[1], h[0] - avoid[0]);
  p.b =
    (risk < 80 ** 2 && p.m > 30) ||
    (!!s.legends && p.b && risk >= 95 ** 2 && p.energy > 30);
}

export const Game = {
  turnLimit59,
  turnToward59,
  isBot,
  killerFor,
  canRevive,
  revive,
  radius,
  growth,
  botSteer,
  W,
  colors,
  KING,
  world,
  spawn,
  step,
  info,
  fruit,
  fruits,
  bosses,
  isKing,
  modes,
  evolution,
  stages,
  bounds,
  finish,
};
