let cache512: Uint8Array | null = null;

export function map33(size = 512): Uint8Array {
  if (cache512 && cache512.length === size * size * 4) return cache512;
  const a = new Uint8Array(size * size * 4);
  const hash = (x: number, y: number) => {
    let h = Math.imul(x + 731, 374761393) ^ Math.imul(y + 923, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (u: number, v: number, n: number) => {
    const x = u * n;
    const y = v * n;
    const i = Math.floor(x);
    const j = Math.floor(y);
    let s = x - i;
    let t = y - j;
    s = s * s * (3 - 2 * s);
    t = t * t * (3 - 2 * t);
    const H = (xx: number, yy: number) => hash(((xx % n) + n) % n, ((yy % n) + n) % n);
    return (H(i, j) * (1 - s) + H(i + 1, j) * s) * (1 - t) + (H(i, j + 1) * (1 - s) + H(i + 1, j + 1) * s) * t;
  };
  const clamp = (x: number) => Math.max(0, Math.min(255, Math.round(x * 255)));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const k = (y * size + x) * 4;
      const n = noise(u, v, 8);
      const f = noise(u, v, 32);
      const g = noise(u, v, 128);
      const p = hash(x, y);
      const ridges = Math.pow(0.5 + 0.5 * Math.sin((u * 32 + noise(u, v, 16) * 0.7) * Math.PI * 2), 7);
      const pores = Math.pow(g, 8);
      a[k] = clamp(0.34 + 0.33 * n + 0.18 * f + 0.12 * g + 0.035 * p - 0.08 * pores);
      a[k + 1] = clamp(0.3 + 0.23 * n + 0.18 * f + 0.12 * g + 0.1 * ridges - 0.14 * pores);
      a[k + 2] = clamp(0.29 + 0.28 * f + 0.16 * g + 0.15 * p);
      a[k + 3] = 255;
    }
  }
  cache512 = a;
  return a;
}
