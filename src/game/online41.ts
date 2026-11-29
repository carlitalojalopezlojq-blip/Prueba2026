import { turnToward59 } from './engine';
import type { PlayerEntity } from './types';

const clamp = (x: number, l: number, h: number) => Math.max(l, Math.min(h, x));

export function ranges(
  q: PlayerEntity,
  old: PlayerEntity | undefined,
  visible: (v: [number, number] | undefined) => boolean,
): [number, number][] {
  const result: [number, number][] = [];
  for (const [offset, part] of q.parts || []) {
    let start = -1;
    for (let i = 0; i < part.length; i++) {
      const j = offset + i;
      if (!q.body[j]) continue;
      if (visible(q.body[j]) || visible(old?.body[j])) {
        if (start < 0) start = Math.max(0, i - 2);
      } else if (start >= 0) {
        result.push([offset + start, offset + Math.min(part.length, i + 2)]);
        start = -1;
      }
    }
    if (start >= 0) result.push([offset + start, offset + part.length]);
  }
  return result;
}

export function serverHeading(q: Partial<PlayerEntity>): number {
  return Number.isFinite(q.t) ? (q.t as number) : Number.isFinite(q.a) ? (q.a as number) : 0;
}

export function estimate(
  q: PlayerEntity,
  dir: number,
  boost: boolean,
  age: number,
  ping: number | null,
  bounds?: [number, number],
): { head: [number, number]; angle: number } {
  const h = q.body[0];
  const maxAge = 200;
  if (!h || age > 350) return { head: h, angle: q.a };
  const steps = clamp(Math.max(0, age) + clamp((ping ?? 70) / 2, 35, 120), 0, maxAge) / 50;
  let x = h[0];
  let y = h[1];
  let a = q.a;
  const v = boost && q.energy > 1 ? 12 : 7;
  for (let k = 0; k < Math.ceil(steps); k++) {
    const f = Math.min(1, steps - k);
    a = turnToward59(a, dir, q.m, f);
    x += Math.cos(a) * v * f;
    y += Math.sin(a) * v * f;
  }
  const [lo, hi] = bounds || [0, 4000];
  return { head: [clamp(x, lo, hi), clamp(y, lo, hi)], angle: a };
}

export class Motion {
  head: [number, number] | null = null;
  rotation: number | null = null;
  at: number | null = null;
  id: string | null = null;
  life: number | null = null;
  lastArrival: number | null = null;
  interval = 100;
  shift: [number, number] = [0, 0];

  reset(): void {
    this.head = null;
    this.rotation = null;
    this.at = null;
    this.id = null;
    this.life = null;
    this.lastArrival = null;
    this.interval = 100;
    this.shift = [0, 0];
  }

  arrival(t: number): number {
    if (this.lastArrival !== null) {
      const gap = t - this.lastArrival;
      if (gap >= 25 && gap < 350) {
        const weight = gap < this.interval ? 0.45 : 0.25;
        this.interval = this.interval * (1 - weight) + gap * weight;
      } else if (gap >= 350) {
        this.interval = 100;
      }
    }
    this.lastArrival = t;
    return clamp(this.interval, 45, 160);
  }

  frame(
    q: PlayerEntity,
    base: [number, number],
    t: number,
    stamp: number,
    dir: number,
    boost: boolean,
    ping: number | null,
    bounds?: [number, number],
  ): number {
    const e = estimate(q, serverHeading(q), q.b === true, t - stamp, ping, bounds);
    const dt = clamp(t - (this.at ?? t - 16), 1, 50);
    const [lo, hi] = bounds || [0, 4000];
    if (
      this.id !== q.id ||
      this.life !== q.life ||
      !this.head ||
      Math.hypot(e.head[0] - this.head[0], e.head[1] - this.head[1]) > 150
    ) {
      const first = estimate(q, dir, boost, t - stamp, ping, bounds);
      this.head = [first.head[0], first.head[1]];
      this.rotation = first.angle;
    } else {
      this.rotation = turnToward59(this.rotation ?? q.a, dir, q.m, dt / 50);
      const speed = ((boost && q.energy > 1 ? 12 : 7) * dt) / 50;
      let x = this.head[0] + Math.cos(this.rotation) * speed;
      let y = this.head[1] + Math.sin(this.rotation) * speed;
      const dx = e.head[0] - x;
      const dy = e.head[1] - y;
      const len = Math.hypot(dx, dy);
      const correction = Math.min(len * (1 - Math.exp(-dt / 95)), speed * 0.45);
      if (len > 0) {
        x += (dx / len) * correction;
        y += (dy / len) * correction;
      }
      this.head = [clamp(x, lo, hi), clamp(y, lo, hi)];
    }
    this.at = t;
    this.id = q.id;
    this.life = q.life;
    let dx = this.head[0] - base[0];
    let dy = this.head[1] - base[1];
    const len = Math.hypot(dx, dy);
    if (len > 85) {
      dx *= 85 / len;
      dy *= 85 / len;
      this.head = [base[0] + dx, base[1] + dy];
    }
    this.shift = [dx, dy];
    return this.rotation;
  }

  point(p: [number, number], i: number): [number, number] {
    const k = Math.max(0, 1 - i / 16);
    return [p[0] + this.shift[0] * k, p[1] + this.shift[1] * k];
  }
}

export function cameraFactor59(dt: number, online: boolean): number {
  return 1 - Math.exp(-clamp(dt, 1, 100) / (online ? 20 : 45));
}

export class Latency87 {
  sent: number | null = null;
  pending = false;
  last: number | null = null;
  raw: number | null = null;
  samples: number[] = [];

  reset(): void {
    this.sent = null;
    this.pending = false;
    this.last = null;
    this.raw = null;
    this.samples = [];
  }

  probe(now: number, ws: WebSocket | null): boolean {
    if (!ws || ws.readyState !== 1 || ws.bufferedAmount > 0) return false;
    if (this.sent !== null && now - this.sent < (this.pending ? 6000 : 1500)) return false;
    this.sent = now;
    this.pending = true;
    ws.send(JSON.stringify({ type: 'ping', t: now }));
    return true;
  }

  receive(echo: number, now: number): boolean {
    if (!this.pending || echo !== this.sent || !Number.isFinite(echo) || now < echo || now - echo > 6000) {
      return false;
    }
    this.pending = false;
    this.raw = Math.round(now - echo);
    this.last = now;
    this.samples.push(this.raw);
    if (this.samples.length > 5) this.samples.shift();
    return true;
  }

  current(now: number): number | null {
    return this.last !== null && now - this.last <= 5500 ? this.raw : null;
  }

  prediction(now: number): number | null {
    if (this.current(now) === null) return null;
    const sorted = this.samples.slice().sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  }
}

export function pingLevel87(ping: number | null): 'unknown' | 'good' | 'fair' | 'warm' | 'bad' {
  return ping === null ? 'unknown' : ping <= 60 ? 'good' : ping <= 100 ? 'fair' : ping <= 150 ? 'warm' : 'bad';
}
