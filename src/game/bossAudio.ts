import type { BossAudioType, GameEvent, PlayerEntity } from './types';

export const bossAudioTypes: BossAudioType[] = [
  'gold',
  'fire',
  'ice',
  'venom',
  'shadow',
  'electric',
  'ancient',
  'apocalypse',
  'leviathan',
  'hydra',
  'cosmic',
  'thanatos',
];

export const bossAudioNames = [
  'REY DORADO',
  'REY DE FUEGO',
  'REY DE HIELO',
  'REY VENENOSO',
  'REY DE LAS SOMBRAS',
  'REY ELÉCTRICO',
  'REY ANCESTRAL',
  'APOCALIPSIS',
  'LEVIATÁN',
  'HIDRA',
  'DEVORADOR CÓSMICO',
  'TÁNATOS',
];

export function normalizeBossType(t?: string | null): BossAudioType {
  return bossAudioTypes.includes(t as BossAudioType) ? (t as BossAudioType) : 'gold';
}

function priority(t: BossAudioType): number {
  return t === 'apocalypse' ? 2 : bossAudioTypes.indexOf(t) >= 8 ? 3 : 1;
}

export function bossAsset(t: string | null | undefined, kind: 'roar' | 'theme'): string {
  return `/boss-audio/${normalizeBossType(t)}-${kind === 'roar' ? 'roar' : 'theme'}.mp3`;
}

export class BossAudioTracker {
  live = new Map<string, BossAudioType>();
  queue: [string, BossAudioType][] = [];
  type: BossAudioType | null = null;
  next = 0;

  reset(): void {
    this.live = new Map();
    this.queue = [];
    this.type = null;
    this.next = 0;
  }

  update(
    players: Record<string, PlayerEntity> | null | undefined,
    event: GameEvent | null | undefined,
    local: boolean,
  ): { changed: boolean; fresh: BossAudioType[]; type: BossAudioType | null } {
    let entries: [string, BossAudioType][] = [];
    if (local) {
      entries = Object.values(players || {})
        .filter((p) => p && String(p.id).startsWith('__king__'))
        .map((p) => [p.id, normalizeBossType(p.type)]);
    } else if (event?.king) {
      const list = event.kings?.length ? event.kings : [event];
      const counts: Record<string, number> = {};
      entries = list.map((k) => {
        const t = normalizeBossType(k.type);
        counts[t] = (counts[t] || 0) + 1;
        return [`${t}:${counts[t]}`, t];
      });
    }
    const next = new Map(entries);
    this.queue = this.queue.filter((e) => next.has(e[0]) && next.get(e[0]) === e[1]);
    const fresh = entries
      .filter(([id, t]) => this.live.get(id) !== t)
      .sort((a, b) => priority(b[1]) - priority(a[1]));
    this.queue.push(...fresh);
    this.live = next;
    const top = entries.reduce((m, e) => Math.max(m, priority(e[1])), 0);
    const chosen =
      entries.find((e) => e[1] === this.type && priority(e[1]) === top) ||
      entries.find((e) => priority(e[1]) === top);
    const old = this.type;
    this.type = chosen?.[1] || null;
    if (!this.type) {
      this.queue = [];
      this.next = 0;
    }
    return { changed: old !== this.type, fresh: fresh.map((e) => e[1]), type: this.type };
  }

  poll(now: number, enabled: boolean): BossAudioType | null {
    if (!enabled) {
      this.queue = [];
      return null;
    }
    if (now < this.next || !this.queue.length) return null;
    const item = this.queue.shift();
    if (!item) return null;
    this.next = now + 2350;
    return item[1];
  }
}
