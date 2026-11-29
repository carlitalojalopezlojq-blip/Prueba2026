import type { Renderer3D } from './render3d';

export function introShot33(p: number, w: number, h: number) {
  p = Math.max(0, Math.min(1, p));
  const ease = (x: number) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  if (p < 0.28) {
    const k = ease(p / 0.28);
    return {
      fire: [w * (0.25 + 0.07 * k), h * (0.38 - 0.05 * k), 1.05 + 0.16 * k],
      ice: [w * (0.83 - 0.07 * k), h * 0.48, 0.72 + 0.1 * k],
      flash: 0,
      phase: 0,
    };
  }
  if (p < 0.67) {
    const k = ease((p - 0.28) / 0.39);
    return {
      fire: [w * (0.32 + 0.1 * k), h * (0.33 + 0.04 * k), 1.21 - 0.24 * k],
      ice: [w * (0.76 - 0.18 * k), h * (0.48 - 0.11 * k), 0.82 + 0.15 * k],
      flash: Math.pow(Math.max(0, 1 - Math.abs(k - 0.86) * 10), 2) * 0.16,
      phase: 1,
    };
  }
  const k = ease((p - 0.67) / 0.33);
  return {
    fire: [w * (0.42 - 0.2 * k), h * (0.37 + 0.02 * k), 0.97 - 0.23 * k],
    ice: [w * (0.58 + 0.2 * k), h * (0.37 + 0.02 * k), 0.97 - 0.23 * k],
    flash: 0,
    phase: 2,
  };
}

export function renderCinemaPortrait(
  r: Renderer3D,
  g: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  boss: string | null,
  color: string,
): boolean {
  const radius = h * 0.19;
  const pts = Array.from({ length: 34 }, (_, i) => [
    w * 0.62 - i * radius * 0.105,
    h * 0.48 + Math.sin(i * 0.15 + t * 0.004) * radius * 0.35 + i * 0.08 * radius,
  ]);
  r.boss31 = boss || null;
  const angle = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
  return r.worm(pts, angle, color, radius, !!boss, true, false, 0, pts.length, null, g, t);
}

export function cinemaBossForTitle(title: string): [string, string] {
  const s = title.toLowerCase();
  const pairs: [RegExp, string, string][] = [
    [/fuego|infernal/, 'fire', '#e05d32'],
    [/hielo|glaciar/, 'ice', '#6dc8ed'],
    [/venen/, 'venom', '#8ab83a'],
    [/sombra/, 'shadow', '#644789'],
    [/eléctric/, 'electric', '#4eb6ff'],
    [/apocalipsis/, 'apocalypse', '#ae3744'],
    [/leviat/, 'leviathan', '#268faf'],
    [/hidra/, 'hydra', '#91b44c'],
    [/cósmic/, 'cosmic', '#9370e8'],
    [/tánatos/, 'thanatos', '#a79a83'],
    [/ancestral/, 'ancient', '#b8a67d'],
  ];
  for (const [re, type, color] of pairs) {
    if (re.test(s)) return [type, color];
  }
  return ['gold', '#cda94f'];
}
