import type { Renderer3D } from './render3d';
import type { QualityLevel } from './types';

const patterns = new WeakMap<CanvasRenderingContext2D, WeakMap<HTMLCanvasElement, CanvasPattern>>();

export const EvolutionFPS35 = {
  pattern(ctx: CanvasRenderingContext2D, tile: HTMLCanvasElement): CanvasPattern | null {
    let p = patterns.get(ctx);
    if (!p) {
      p = new WeakMap();
      patterns.set(ctx, p);
    }
    let v = p.get(tile);
    if (!v) {
      v = ctx.createPattern(tile, 'repeat') || undefined;
      if (v) p.set(tile, v);
    }
    return v || null;
  },
  sample(r: Renderer3D, t: number, dt: number, boss: boolean): void {
    let s = r.perf35;
    if (!s) {
      s = r.perf35 = { at: t, n: 0, sum: 0, slow: 0, good: 0, lastBoss: false };
    }
    if (dt > 250 || dt <= 0) {
      s.at = t;
      s.n = 0;
      s.sum = 0;
      s.slow = 0;
      s.good = 0;
      return;
    }
    if (boss && !s.lastBoss) s.good = 0;
    s.lastBoss = boss;
    s.n++;
    s.sum += dt;
    if (dt > 20) s.slow++;
    if (t - s.at < 700 || s.n < 10) return;
    const avg = s.sum / s.n;
    const bad = s.slow / s.n;
    let tier = r.mobileTier37 || 0;
    let scale = r.performanceScale35 || 1;
    if (avg > 18.5 && bad > 0.18) {
      tier = Math.min(3, tier + 1);
      scale = Math.max(0.5, Math.round((scale - (avg > 26 ? 0.15 : 0.08)) * 100) / 100);
      s.good = 0;
    } else if (avg < 17.6 && bad < 0.12) {
      if (++s.good >= 7) {
        scale = Math.min(1, Math.round((scale + 0.04) * 100) / 100);
        if (scale >= 0.9) tier = Math.max(0, tier - 1);
        s.good = 0;
      }
    } else {
      s.good = 0;
    }
    r.mobileTier37 = tier;
    r.performanceScale35 = scale;
    r.perfStats37 = {
      fps: Math.round(1000 / avg),
      slow: Math.round(100 * bad),
      tier,
      scale,
      boss,
    };
    s.at = t;
    s.n = 0;
    s.sum = 0;
    s.slow = 0;
  },
  reset(r: Renderer3D): void {
    r.perf35 = null;
    r.performanceScale35 = 1;
    r.mobileTier37 = 0;
  },
  richFruit(quality: QualityLevel | string, tier: number, battery: boolean, kind: number): boolean {
    if (battery || quality === 'low' || tier >= 3) return false;
    return tier < 2 || kind >= 49;
  },
};
