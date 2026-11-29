export type GraphicsMode = 'auto' | '3d' | '2d';
export type BetaPreset = 'performance' | 'balanced' | 'high' | 'ultra';
export type QualityLevel = 'auto' | 'low' | 'medium' | 'high';
export type ControlTheme = 'bio' | 'tech' | 'min';
export type DifficultyLevel = 'easy' | 'normal' | 'hard' | 'nightmare';
export type LangCode = 'es' | 'en' | 'pt';
export type HornStyle = 'none' | 'bone' | 'crystal';
export type Role80 = 'attack' | 'guard' | 'heal' | 'special';
export type Element73 = 'fire' | 'ice' | 'electric' | 'nature' | 'dark' | 'crystal';

export type BossAudioType =
  | 'gold'
  | 'fire'
  | 'ice'
  | 'venom'
  | 'shadow'
  | 'electric'
  | 'ancient'
  | 'apocalypse'
  | 'leviathan'
  | 'hydra'
  | 'cosmic'
  | 'thanatos';

export type FruitTuple = [number, number, number, number];

export interface FruitSpec {
  name: string;
  color: string;
  shape: string;
  effect: string;
  value: number;
}

export interface BossSpec {
  type: string;
  c: string;
  name: string;
}

export interface Hazard {
  x: number;
  y: number;
  until: number;
}

export interface Trap {
  x: number;
  y: number;
  kind: 'lava' | 'ice' | 'plant';
}

export interface Pickup {
  x: number;
  y: number;
  k: string;
  until: number;
}

export interface EggChest {
  x: number;
  y: number;
  rarity: number;
  until: number;
}

export interface Creature {
  kind: 'firefly' | 'plant' | 'fish' | 'scorpion';
  x: number;
  y: number;
  a: number;
  until: number;
}

export interface DeathCause {
  reason: string;
  killerId: string | null;
  killerName: string | null;
  killerLife?: number;
  tick?: number;
  fruitCount?: number;
  kills?: number;
  bossKills?: number;
  escaped?: number;
  extraCoins?: number;
  bonusXP?: number;
  titanKills?: number;
  apocalypseDefeated?: boolean;
  mutationFinds?: string[];
  discovered?: number[];
  m?: number;
}

export interface PlayerEntity {
  id: string;
  name: string;
  life: number;
  born?: number;
  c: string;
  team: number | null;
  a: number;
  t?: number;
  b: boolean;
  m: number;
  energy: number;
  shieldUntil?: number;
  shield?: boolean;
  slowUntil?: number;
  ghostUntil?: number;
  magnetUntil?: number;
  extremeUntil?: number;
  dragonUntil?: number;
  infinityUntil?: number;
  gravityUntil?: number;
  portalUntil?: number;
  comboUntil52?: number;
  combo52?: string;
  secondChance?: boolean;
  power?: string | null;
  powerCooldown?: number;
  powerWait?: number;
  mutation?: string | null;
  mutationApplied?: boolean;
  mutationFinds?: string[];
  discovered?: number[];
  lastFruit?: number;
  fruitCount?: number;
  kills?: number;
  streak?: number;
  lastKill?: number;
  bossKills?: number;
  escaped?: number;
  extraCoins?: number;
  bonusXP?: number;
  titanKills?: number;
  apocalypseDefeated?: boolean;
  recordNotice?: boolean;
  species?: string;
  type?: string;
  hp?: number;
  maxHp?: number;
  hitBy?: string;
  phase?: number;
  phase80?: number;
  expires?: number;
  warningUntil?: number;
  nextAttack?: number;
  attack?: { x: number; y: number; at: number } | null;
  titan?: boolean;
  king73?: boolean;
  worldBoss74?: number;
  heads?: { next: number; attack: { x: number; y: number; at: number; r: number } | null }[];
  giant86?: boolean;
  form86?: string | null;
  emote86?: string | null;
  form73?: string | null;
  rewardSkin73?: boolean;
  founder53?: boolean;
  badge57?: 'F' | 'V' | null;
  cosmetics70?: Record<string, string | null>;
  stage73?: number;
  attackWait73?: number;
  element73?: Element73;
  teleport43?: number;
  parts?: [number, [number, number][]][];
  head?: [number, number];
  total?: number;
  body: [number, number][];
}

export interface Kings73State {
  phase: 'prep' | 'fight' | 'retry' | 'portal' | 'complete';
  world74?: number;
  secret80?: boolean;
  worldName74?: string;
  party74?: number;
  entered74?: number;
  arena74?: string;
  portal74?: { x: number; y: number } | null;
  bosses: { name: string; hp: number; maxHp: number; phase80?: number }[];
  eggs: { x: number; y: number; tier80?: number }[];
  attacks: { x: number; y: number; radius?: number }[];
  shots: { from: [number, number]; to: [number, number]; element: string; damage: number }[];
  chest80?: { x: number; y: number } | null;
  fallen80?: { x: number; y: number }[];
  weather80?: string | null;
}

export interface GameEvent {
  seconds: number;
  king?: boolean;
  type?: string;
  name?: string;
  position?: [number, number];
  kings?: { type: string; position: [number, number] }[];
  hazards?: Hazard[];
  bounds?: [number, number];
  mode?: string;
  winner?: { id: string | null; name: string } | null;
  kings73?: Kings73State;
  practice56?: boolean;
  tournament50?: boolean;
  connected56?: number;
  capacity56?: number;
  minimum56?: number;
  mode60?: string;
  titanHp60?: number;
  titanMax60?: number;
  remaining60?: number;
  infected60?: number;
  alive60?: number;
  advanced42?: boolean;
  portals?: [number, number][];
  traps?: Trap[];
  eggs?: EggChest[];
  chests?: EggChest[];
  creatures?: Creature[];
  pickups?: Pickup[];
  attacks?: { x: number; y: number }[];
  weather?: string | null;
  rare51?: { x: number; y: number; k: string; until: number }[];
}

export interface SimWorld {
  mode: string;
  p: Record<string, PlayerEntity>;
  f: FruitTuple[];
  tick: number;
  nextKing: number;
  kingUntil: number;
  bossNumber: number;
  hazards: Hazard[];
  deaths: Record<string, DeathCause>;
  lifeSerial: number;
  started: boolean;
  winner: { id: string | null; name: string } | null;
  legends?: boolean;
  pickups: Pickup[];
  weather: { kind: string; until: number } | null;
  nextWeather: number;
  nextPower: number;
  seenKings: number[];
  mutations?: boolean;
  difficulty: DifficultyLevel;
  arena: string;
  equipped: string | null;
  nextApocalypse: number;
  nextEgg: number;
  eggs: EggChest[];
  chests: EggChest[];
  nextChest: number;
  wave: number;
  nextWave: number;
  notices: { text: string; tick: number }[];
  portals: [number, number][];
  traps: Trap[];
  rare51?: { x: number; y: number; k: string; until: number }[];
  nextRare51?: number;
  domination?: {
    species: string;
    bots: number;
    kings: boolean;
    fruitTarget: number;
    nextTitan: number;
    titanIndex: number;
    creatures: Creature[];
    nextCreature: number;
  };
  practice56?: boolean;
  expedition80?: boolean;
  betaFruitTarget?: number;
}

export interface Appearance25 {
  eye: string;
  horn: HornStyle;
}

export interface DomPrefs {
  species: string;
  bots: number;
  fruits: number;
  kings: boolean;
  ambient: boolean;
  adaptive?: boolean;
  customColor?: string;
}

export interface LegendData {
  coins: number;
  owned: string[];
  chapter: number;
  stats: {
    fruitCount: number;
    kills: number;
    bossKills: number;
    escaped: number;
    m: number;
  };
  day: string;
  daily: {
    fruitCount: number;
    kills: number;
    bossKills: number;
    escaped: number;
    m: number;
  };
  claimed: string[];
  season24?: number[];
}

export interface Progress23 {
  unlocked: string[];
  equipped: string | null;
  fruits: number[];
  records: Record<string, number>;
}

export interface LocalProfile {
  id: string;
  xp: number;
  totalSeconds?: number;
  longest?: number;
  wins?: number;
  history: { mass: number; mode: string; seconds: number; xp: number }[];
}

export interface CatalogItem45 {
  id: string;
  name: string;
  color: string;
  price: number;
  rewardOnly?: boolean;
}

export interface CloudProfile {
  name: string;
  display53?: string;
  public_id51?: string;
  publicAlias53?: string;
  founder53?: boolean;
  badge57?: 'F' | 'V' | null;
  has_email51?: boolean;
  xp: number;
  best: number;
  coins: number;
  wins: number;
  kills: number;
  bosses: number;
  games?: number;
  adn?: string[];
  discovered?: number[];
  friends: string[];
  friendBadges81?: { name: string; badge57?: 'F' | 'V' | null }[];
  invites: { from: string; code: string; badge57?: 'F' | 'V' | null }[];
  catalog45?: CatalogItem45[];
  skins45?: string[];
  skin45?: string | null;
  level60?: number;
  xp60?: number;
  baseXp60?: number;
  nextXp60?: number | null;
  founderMax60?: boolean;
  prestige86?: number;
  prestigeNext86?: number;
  equipped70?: Record<string, string | null>;
}

export interface Evo86State {
  points: number;
  materials: number;
  fruit: number;
  form: string | null;
  remaining: number;
  cooldown: number;
  unlocked: string[];
  canSave?: boolean;
}

export interface LobbyPlayer {
  id: string;
  name: string;
  publicId?: string | null;
  badge57?: 'F' | 'V' | null;
  role80?: string;
  connected: boolean;
  ready: boolean;
}

export interface LobbyChatMessage {
  name: string;
  badge57?: 'F' | 'V' | null;
  text: string;
}

export interface LobbyState {
  code: string;
  host: string;
  nightmare80?: boolean;
  tournament?: boolean;
  settings: {
    arena: string;
    mode: string;
    bots: number;
    difficulty: DifficultyLevel;
    advanced: boolean;
    party74?: number;
  };
  players: LobbyPlayer[];
  chat: LobbyChatMessage[];
}

export interface Ledger43 {
  coins: number;
  xp: number;
  adn: string[];
  discovered: number[];
  bosses: number;
}

export interface EliminationEvent53 {
  killer: string;
  victim: string;
  killerBadge57?: 'F' | 'V' | null;
  victimBadge57?: 'F' | 'V' | null;
  gold?: boolean;
  victimGold?: boolean;
}

export type ActivePanel =
  | null
  | 'online'
  | 'skins'
  | 'maps'
  | 'records'
  | 'settings'
  | 'modes'
  | 'profile'
  | 'fruitbook'
  | 'legendPanel'
  | 'cloudPanel51'
  | 'community52'
  | 'universe70';

export type CloudSubTab = 'account' | 'social' | 'rank' | 'store';
export type LegendTab = 'shop' | 'missions' | 'story' | 'lab' | 'beast' | 'trophy' | 'tutorial' | 'dom';

export interface FriendEntry82 {
  id: string;
  name: string;
  badge57?: 'F' | 'V' | null;
  status: 'online' | 'offline' | 'lobby' | 'playing';
  level?: number;
  xp?: number;
  best?: number;
  wins?: number;
  kills?: number;
  games?: number;
  bosses?: number;
  self?: boolean;
  friend?: boolean;
  sent?: boolean;
  received?: boolean;
  party?: number;
  code?: string;
  nightmare?: boolean;
}

export interface FriendsData82 {
  friends: FriendEntry82[];
  requests: FriendEntry82[];
  invites: FriendEntry82[];
}
