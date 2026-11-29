export class FrameBudget {
  next: number | null = null;
  target = 0;
  last: number | null = null;
  adaptive = false;
  bad = 0;
  good = 0;
  work = 0;
  gap = 16.7;

  reset(): void {
    this.next = null;
    this.target = 0;
    this.last = null;
    this.adaptive = false;
    this.bad = 0;
    this.good = 0;
    this.work = 0;
    this.gap = 16.7;
  }

  allow(t: number, limit: number, active: boolean): boolean {
    if (!active) {
      if (this.last !== null) this.reset();
      limit = Math.min(limit, 30);
    } else {
      if (this.last !== null) {
        const dt = t - this.last;
        if (dt > 250 || dt <= 0) this.reset();
        else this.gap = 0.85 * this.gap + 0.15 * dt;
      }
      this.last = t;
    }
    const hz = limit === 30 || this.adaptive ? 30 : 60;
    const period = 1000 / hz;
    if (this.target !== hz || this.next === null) {
      this.target = hz;
      this.next = t;
    }
    if (t + 1.5 < this.next) return false;
    this.next = Math.max(this.next + period, t + period - 3);
    return true;
  }

  record(ms: number, active: boolean, limit: number): void {
    if (!active || limit === 30) return;
    this.work = 0.85 * this.work + 0.15 * Math.min(250, Math.max(0, ms));
    if (!this.adaptive) {
      if (this.work > 18 || this.gap > 24) {
        if (++this.bad >= 45) {
          this.adaptive = true;
          this.good = 0;
        }
      } else {
        this.bad = Math.max(0, this.bad - 2);
      }
    } else {
      if (this.work < 10 && this.gap < 20) {
        if (++this.good >= 180) {
          this.adaptive = false;
          this.bad = 0;
        }
      } else {
        this.good = 0;
      }
    }
  }
}

export function lruGet<K, V>(map: Map<K, V>, key: K): V | undefined {
  if (!map.has(key)) return undefined;
  const v = map.get(key)!;
  map.delete(key);
  map.set(key, v);
  return v;
}

export function lruSet<K, V>(map: Map<K, V>, key: K, value: V, max = 32): V {
  map.delete(key);
  map.set(key, value);
  while (map.size > max) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
  return value;
}

export function connectionState(
  age: number,
  partyPaused: boolean,
  closing: boolean,
): 'paused' | 'reconnect' | 'warning' | 'ok' {
  return partyPaused ? 'paused' : age > 10000 && !closing ? 'reconnect' : age > 3500 ? 'warning' : 'ok';
}
