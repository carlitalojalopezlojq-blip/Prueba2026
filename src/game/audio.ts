import { bossAsset, BossAudioTracker } from './bossAudio';

class GameAudioManager {
  trackEl: HTMLAudioElement | null = null;
  bossFx: HTMLAudioElement | null = null;
  ac: AudioContext | null = null;
  tracker = new BossAudioTracker();

  private currentSrc = '';

  attachTrack(el: HTMLAudioElement | null): void {
    this.trackEl = el;
  }

  stopBossFx(): void {
    if (this.bossFx) {
      this.bossFx.pause();
      this.bossFx = null;
    }
  }

  playBossFx(type: string, muted: boolean, paused: boolean, fxVol: number): void {
    if (muted || document.hidden || paused || !fxVol) return;
    try {
      if (this.bossFx) this.bossFx.pause();
      this.bossFx = new Audio(bossAsset(type, 'roar'));
      this.bossFx.volume = Math.max(0, Math.min(1, fxVol));
      this.bossFx.play().catch(() => {});
    } catch {
      // ignore autoplay blocks
    }
  }

  syncMusic(opts: {
    muted: boolean;
    paused: boolean;
    kingAudio: boolean;
    active: boolean;
    introDone: boolean;
    local: boolean;
    arena: string;
    musicVol: number;
    fxVol: number;
  }): void {
    const enabled = !opts.muted && !document.hidden && !opts.paused;
    const stage = opts.kingAudio
      ? `boss:${this.tracker.type || 'gold'}`
      : opts.active
        ? 'game'
        : opts.introDone
          ? 'menu'
          : 'intro';

    if (!enabled || !opts.fxVol) this.stopBossFx();
    const audio = this.trackEl;
    if (!audio) return;

    audio.volume = Math.max(0, Math.min(1, opts.musicVol));
    const src = stage.startsWith('boss:')
      ? bossAsset(stage.slice(5), 'theme')
      : stage === 'game' && opts.local
        ? `/arena-${opts.arena}.mp3`
        : stage === 'game'
          ? '/music.mp3'
          : stage === 'menu'
            ? '/menu.mp3'
            : '/intro.mp3';

    if (this.currentSrc !== src) {
      this.currentSrc = src;
      audio.src = src;
    }
    if (enabled) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  sfx(
    kind: 'eat' | 'boost' | 'evolve' | 'heart' | 'dead' | 'king',
    fxVol: number,
    muted: boolean,
    pan = 0,
  ): void {
    if (!fxVol || muted || document.hidden) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ac = this.ac || new AudioCtx();
      this.ac.resume().catch(() => {});
      const o = this.ac.createOscillator();
      const g = this.ac.createGain();
      const t = this.ac.currentTime;
      o.type = kind === 'dead' || kind === 'king' ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(
        kind === 'king'
          ? 95
          : kind === 'dead'
            ? 220
            : kind === 'boost'
              ? 160
              : kind === 'heart'
                ? 65
                : kind === 'evolve'
                  ? 440
                  : 520,
        t,
      );
      o.frequency.exponentialRampToValueAtTime(
        kind === 'king'
          ? 52
          : kind === 'dead'
            ? 45
            : kind === 'boost'
              ? 420
              : kind === 'heart'
                ? 39
                : kind === 'evolve'
                  ? 1320
                  : 1040,
        t + 0.16,
      );
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12 * fxVol, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      o.connect(g);
      if (this.ac.createStereoPanner) {
        const stereo = this.ac.createStereoPanner();
        stereo.pan.value = Math.max(-1, Math.min(1, pan));
        g.connect(stereo).connect(this.ac.destination);
      } else {
        g.connect(this.ac.destination);
      }
      o.start(t);
      o.stop(t + 0.2);
    } catch {
      // ignore
    }
  }

  ambient(arena: string, enabled: boolean, muted: boolean, fxVol: number, battery: boolean): void {
    if (!enabled || muted || !fxVol || document.hidden || battery) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ac = this.ac || new AudioCtx();
      this.ac.resume().catch(() => {});
      const now = this.ac.currentTime;
      const o = this.ac.createOscillator();
      const g = this.ac.createGain();
      const hz =
        ({
          jungle: 780,
          lava: 48,
          ice: 210,
          ocean: 73,
          haunted: 115,
          neon: 330,
          jurassic: 62,
          desert: 160,
          swamp: 130,
          city: 96,
          alien: 245,
          temple: 88,
        } as Record<string, number>)[arena] || 100;
      o.type = ['lava', 'jurassic', 'haunted'].includes(arena) ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(hz, now);
      o.frequency.exponentialRampToValueAtTime(hz * (arena === 'jungle' ? 1.8 : 0.65), now + 0.65);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.025 * fxVol, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      o.connect(g);
      g.connect(this.ac.destination);
      o.start(now);
      o.stop(now + 0.72);
    } catch {
      // ignore
    }
  }
}

export const gameAudio = new GameAudioManager();
