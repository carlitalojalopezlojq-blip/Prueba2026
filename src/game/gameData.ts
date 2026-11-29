import type { BetaPreset, GraphicsMode, QualityLevel } from './types';

export const modeNames: Record<string, string> = {
  survival: 'Supervivencia',
  royale: 'Battle Royale',
  teams: 'Equipos',
  invasion: 'Invasión de reyes',
  duel: 'Duelo 1 vs. 1',
  infinite: 'Modo infinito',
  hardcore: 'Hardcore',
  explore: 'Exploración',
  custom: 'Personalizado',
  duos: 'Dúos 2 vs. 2',
  infection: 'Infección',
  titan: 'Cacería del titán',
};

export const modeDescriptions: Record<string, string> = {
  survival: 'Arena clásica sin tiempo límite.',
  royale: 'La zona segura se reduce. Último superviviente gana.',
  teams: 'Azules contra rojos. No chocas con aliados.',
  invasion: 'Tres reyes aparecen juntos cada evento.',
  duel: 'Un rival, gana el último en pie.',
  infinite: 'Oleadas de reyes cada minuto. Solo offline.',
  hardcore: 'Una vida por partida.',
  explore: 'Explora sin bots ni jefes.',
  custom: 'Configura bots, frutas y reyes en Leyendas.',
  duos: 'Partida rápida online · cuatro jugadores, dos equipos. El último dúo en pie gana.',
  infection: 'Partida rápida online · mínimo tres jugadores. El infectado contagia al acercarse; sobrevive dos minutos.',
  titan: 'Partida rápida online · mínimo dos jugadores. Acércate al titán con turbo para reducir su vida; derrota al jefe antes de tres minutos.',
};

export const arenaOptions: { value: string; label: string; lobbyLabel?: string }[] = [
  { value: 'neon', label: 'Neón' },
  { value: 'jungle', label: 'Selva' },
  { value: 'lava', label: 'Volcán' },
  { value: 'ice', label: 'Hielo', lobbyLabel: 'Glaciar' },
  { value: 'desert', label: 'Desierto' },
  { value: 'swamp', label: 'Pantano' },
  { value: 'ocean', label: 'Mundo submarino', lobbyLabel: 'Submarino' },
  { value: 'temple', label: 'Templo maldito', lobbyLabel: 'Templo' },
  { value: 'alien', label: 'Planeta desconocido', lobbyLabel: 'Planeta' },
  { value: 'haunted', label: 'Bosque embrujado', lobbyLabel: 'Bosque' },
  { value: 'city', label: 'Ciudad abandonada', lobbyLabel: 'Ciudad' },
  { value: 'jurassic', label: 'Mundo jurásico', lobbyLabel: 'Jurásico' },
];

export const baseSkinOptions: { value: string; label: string; requiresGold?: boolean }[] = [
  { value: 'auto', label: 'Aleatoria' },
  { value: '#43ffd1', label: 'Esmeralda' },
  { value: '#49aaff', label: 'Zafiro' },
  { value: '#ff527d', label: 'Rubí' },
  { value: '#ffcf55', label: 'Oro · masa 80', requiresGold: true },
  { value: '#454b59', label: 'Obsidiana' },
  { value: '#ad80ff', label: 'Eléctrico' },
];

export const qualityOptions: { value: QualityLevel; label: string }[] = [
  { value: 'auto', label: 'Automática' },
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
];

export const qualityCards51: {
  label: string;
  g: GraphicsMode;
  preset: BetaPreset;
  q: QualityLevel;
  fps: 30 | 60;
}[] = [
  { label: '2D económico', g: '2d', preset: 'performance', q: 'low', fps: 30 },
  { label: '2D fluido', g: '2d', preset: 'performance', q: 'low', fps: 60 },
  { label: '3D bajo', g: '3d', preset: 'performance', q: 'low', fps: 60 },
  { label: '3D equilibrado', g: '3d', preset: 'balanced', q: 'medium', fps: 60 },
  { label: '3D alto', g: '3d', preset: 'high', q: 'high', fps: 60 },
  { label: '3D ultra', g: '3d', preset: 'ultra', q: 'high', fps: 60 },
  { label: 'Automático', g: 'auto', preset: 'balanced', q: 'medium', fps: 60 },
];

export const betaPresetLabels: Record<BetaPreset, string> = {
  performance: 'Rendimiento',
  balanced: 'Equilibrado',
  high: 'Calidad alta',
  ultra: 'Ultra 3D',
};

export const route74Worlds: [string, number][] = [
  ['Selva del despertar', 1],
  ['Desierto de los huesos', 2],
  ['Pantano de la peste', 2],
  ['Glaciar de las mandíbulas', 2],
  ['Abismo sin luz', 2],
  ['Caldera del coloso', 2],
  ['Tierra de los kaijus', 3],
  ['Bosque de las pesadillas', 3],
  ['Dimensión del vacío', 3],
  ['Templo del fin', 3],
];

export const missions22: [keyof { fruitCount: number; escaped: number; m: number; kills: number; bossKills: number }, string, number, number][] = [
  ['fruitCount', 'Come 500 frutas', 500, 150],
  ['escaped', 'Sobrevive a 3 eventos de reyes', 3, 300],
  ['m', 'Alcanza masa 2000', 2000, 500],
  ['kills', 'Elimina 10 rivales', 10, 250],
  ['bossKills', 'Derrota un rey', 1, 500],
];

export const tipsIntro = [
  'Reserva el turbo para escapar del rey.',
  'Los gusanos gigantes crecen más despacio.',
  'Evita chocar contra otros gusanos.',
];

export const elements73: Record<string, string> = {
  fire: 'Fuego · 5 s',
  ice: 'Hielo · 8 s',
  electric: 'Rayo · 6 s',
  nature: 'Naturaleza · 10 s',
  dark: 'Oscuridad · 7 s',
  crystal: 'Cristal · 12 s',
};

export const roles80: Record<string, string> = {
  attack: 'Atacante · +25% daño',
  guard: 'Defensor · escudo cercano',
  heal: 'Sanador · masa y energía aliadas',
  special: 'Especialista · ralentiza al rey',
};

export const roleShort80: Record<string, string> = {
  attack: 'Atacante',
  guard: 'Defensor',
  heal: 'Sanador',
  special: 'Especialista',
};

export const eggOddsTable80: { tier: string; probs: string }[] = Array.from({ length: 6 }, (_, t) => ({
  tier: ['Dorado', 'Diamante', 'Mítico', 'Divino', 'Apocalíptico', 'Desconocido'][t],
  probs: [7000 - 400 * t, 2300 + 200 * t, 500 + 100 * t, 180 + 75 * t, 20 + 25 * t]
    .map((x) => (x / 100).toLocaleString('es-PE') + '%')
    .join(' / '),
}));

export const bestiaryBossDescs51 = [
  'Resistencia elevada',
  'Aceleración breve',
  'Ralentiza',
  'Zonas tóxicas',
  'Ocultación parcial',
  'Reduce turbo',
  'Gran resistencia',
  '360 HP · tres fases',
  'Ataques acuáticos',
  'Tres cabezas',
  'Altera movilidad',
  'Invoca otros reyes',
];

export const fruitEffectDescriptions: Record<string, string> = {
  gold: 'crecimiento extra',
  electric: 'recarga turbo',
  shield: 'escudo 5 s',
  gem: 'crecimiento excepcional',
  poison: 'reduce masa',
  time: 'ralentiza rivales',
  immortal: 'escudo 10 s',
  universe: '100 XP',
  dna: 'ADN',
  phantom: 'modo fantasma',
  imperial: '100 monedas',
  dragon: 'daño aumentado a jefes',
  gravity: 'imán de frutas',
  rebirth: 'segunda oportunidad',
  infinity: 'crecimiento x1.6 durante 10 s',
};

export const evo86FormNames: Record<string, string> = {
  guardian: 'Guardián',
  storm: 'Tormenta',
  hunter: 'Cazador',
  giant: 'Gigante',
};

export const evo86FormDescs: Record<string, string> = {
  guardian: 'escudo',
  storm: 'energía',
  hunter: 'daño +30%',
  giant: 'tamaño +40%, daño +20%',
};

export const evo86Emotes: Record<string, string> = {
  wave: '👋',
  heart: '♥',
  cheer: '🎉',
  help: '🆘',
};
