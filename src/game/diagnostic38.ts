export interface StatBucket {
  avg: number;
  p95: number;
  max: number;
}

export interface DiagReport {
  fps: number;
  frame: StatBucket | null;
  draw: StatBucket | null;
  step: StatBucket | null;
  flush: StatBucket | null;
  terrain: StatBucket | null;
  verts: StatBucket | null;
}

interface Samples {
  frames: number[];
  draw: number[];
  step: number[];
  flush: number[];
  verts: number[];
  terrain: number[];
}

const empty = (): Samples => ({
  frames: [],
  draw: [],
  step: [],
  flush: [],
  verts: [],
  terrain: [],
});

let samples = empty();
let start = 0;
let prev = 0;
let frameFlush = 0;
let frameVerts = 0;
let frameTerrain = 0;
let enabled = true;
let summary: DiagReport | null = null;

const add = (arr: number[], x: number) => {
  if (Number.isFinite(x) && x >= 0) {
    if (arr.length >= 1024) arr.splice(0, 512);
    arr.push(x);
  }
};

const stat = (a: number[]): StatBucket | null => {
  if (!a.length) return null;
  const b = a.slice().sort((x, y) => x - y);
  return {
    avg: a.reduce((s, x) => s + x, 0) / a.length,
    p95: b[Math.ceil(b.length * 0.95) - 1],
    max: b[b.length - 1],
  };
};

export const EvolutionDiag38 = {
  get enabled() {
    return enabled;
  },
  begin(t: number): void {
    if (!enabled) return;
    start = performance.now();
    frameFlush = frameVerts = frameTerrain = 0;
    if (prev && t - prev < 500) add(samples.frames, t - prev);
    prev = t;
  },
  end(): void {
    if (!enabled || !start) return;
    add(samples.draw, performance.now() - start);
    add(samples.flush, frameFlush);
    add(samples.verts, frameVerts);
    add(samples.terrain, frameTerrain);
    start = 0;
  },
  flush(ms: number, verts: number): void {
    if (enabled && start) {
      frameFlush += ms;
      frameVerts += verts;
    }
  },
  terrain(ms: number): void {
    if (enabled && start) frameTerrain += ms;
  },
  step(ms: number): void {
    if (enabled) add(samples.step, ms);
  },
  report(): DiagReport | null {
    if (!enabled) return null;
    const s = samples;
    samples = empty();
    if (s.frames.length < 2) return summary;
    const frameStats = stat(s.frames);
    summary = {
      fps: frameStats ? 1000 / frameStats.avg : 60,
      frame: frameStats,
      draw: stat(s.draw),
      step: stat(s.step),
      flush: stat(s.flush),
      terrain: stat(s.terrain),
      verts: stat(s.verts),
    };
    return summary;
  },
  reset(): void {
    samples = empty();
    start = prev = 0;
    summary = null;
  },
  set(v: boolean): void {
    enabled = !!v;
    this.reset();
  },
};
