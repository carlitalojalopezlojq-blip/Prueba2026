import { Domination, Game, Mutations } from './engine';
import { EvolutionFPS35 } from './performance35';
import type { Renderer3D } from './render3d';
import { lruGet, lruSet } from './stability88';
import type {
  Appearance25,
  ControlTheme,
  FruitTuple,
  GameEvent,
  PlayerEntity,
  QualityLevel,
  SimWorld,
} from './types';

// =========================================================================
// Color & Math Helpers
// =========================================================================

export function tint(hex: string, f: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const v = parseInt(hex.slice(1), 16);
  const channels = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((k) =>
    Math.round(f > 1 ? k + (255 - k) * Math.min(1, f - 1) : k * f),
  );
  return `rgb(${channels.join(',')})`;
}

export function stageColor(c: string, n: number): string {
  if (n === 0 || !/^#[0-9a-f]{6}$/i.test(c)) return c;
  const v = parseInt(c.slice(1), 16);
  const k = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  const target = n === 3 ? [220, 180, 87] : n === 2 ? [61, 38, 91] : [88, 155, 83];
  const a = n === 1 ? 0.18 : n === 2 ? 0.45 : 0.57;
  return (
    '#' +
    k
      .map((x, i) => Math.round(x * (1 - a) + target[i] * a).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function drawEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient | CanvasPattern,
  stroke?: string | null,
): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
}

// =========================================================================
// Procedural Fruit Sprites (64 Canvases)
// =========================================================================

let fruitSpritesCache: HTMLCanvasElement[] | null = null;

function createBaseFruitSprite(i: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d')!;
  g.translate(24, 24);
  const ellipse = (x: number, y: number, rx: number, ry: number, col: string, rot = 0) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  };
  const line = (x: number, y: number, X: number, Y: number, col: string, th = 3) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.strokeStyle = col;
    g.lineWidth = th;
    g.lineCap = 'round';
    g.stroke();
  };
  const leaf = (x: number, y: number, r = 0) => ellipse(x, y, 8, 4, '#68b83e', r);
  const shape = (col: string, fn: () => void) => {
    g.beginPath();
    fn();
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };

  switch (i) {
    case 0:
      ellipse(-6, 2, 11, 13, '#e44342', -0.3);
      ellipse(6, 2, 11, 13, '#fb5950', 0.3);
      line(0, -10, 2, -18, '#79482d');
      leaf(8, -14, -0.5);
      ellipse(-8, -3, 3, 6, '#ffac9f', 0.3);
      break;
    case 1:
      ellipse(0, 0, 16, 16, '#f59b2e');
      ellipse(-5, -5, 7, 6, '#ffbd55');
      leaf(7, -15, -0.45);
      break;
    case 2:
      shape('#e94758', () => {
        g.moveTo(-15, -8);
        g.bezierCurveTo(-22, 0, -8, 18, 0, 19);
        g.bezierCurveTo(9, 18, 22, 0, 15, -8);
        g.quadraticCurveTo(0, -16, -15, -8);
      });
      for (let j = 0; j < 8; j++) {
        ellipse(((j % 3) - 1) * 8 + (j % 2) * 2, Math.floor(j / 3) * 8 - 5, 1.3, 2, '#ffe7a6');
      }
      leaf(-5, -12, 0.4);
      leaf(5, -12, -0.4);
      break;
    case 3:
      shape('#f7d33f', () => {
        g.moveTo(-18, -13);
        g.quadraticCurveTo(-10, 13, 16, -4);
        g.lineTo(20, 2);
        g.quadraticCurveTo(-8, 28, -20, -6);
      });
      line(-18, -13, -16, -17, '#9a642c');
      break;
    case 4:
      for (let j = 0; j < 7; j++) {
        ellipse(((j % 3) - 1) * 9, (Math.floor(j / 3) - 1) * 9, 6, 6, j % 2 ? '#8252c9' : '#ad76f2');
      }
      leaf(0, -16, -0.4);
      break;
    case 5:
      shape('#55b46a', () => {
        g.moveTo(-19, -10);
        g.lineTo(19, -10);
        g.arc(0, -10, 19, 0, Math.PI);
      });
      shape('#f35c69', () => {
        g.moveTo(-15, -10);
        g.lineTo(15, -10);
        g.arc(0, -10, 15, 0, Math.PI);
      });
      for (let j = -1; j <= 1; j++) {
        ellipse(j * 7, -5 + 3 * (1 - Math.abs(j)), 1.5, 2.5, '#352132');
      }
      break;
    case 6:
      ellipse(0, 4, 11, 15, '#e5ad38');
      for (let j = 0; j < 3; j++) {
        line(-8, -3 + j * 7, 8, 4 + j * 7, '#a66a30', 1.4);
        line(8, -3 + j * 7, -8, 4 + j * 7, '#a66a30', 1.4);
      }
      leaf(-5, -14, -1.9);
      leaf(5, -14, -1.1);
      leaf(0, -17, -1.57);
      break;
    case 7:
      line(-8, -1, 0, -16, '#62a847');
      line(10, 1, 0, -16, '#62a847');
      ellipse(-9, 5, 8, 8, '#de304e');
      ellipse(10, 7, 8, 8, '#f54b5e');
      leaf(6, -16, -0.5);
      break;
    case 8:
      ellipse(0, 3, 11, 16, '#edb64c', 0.45);
      ellipse(-4, -1, 5, 9, '#ffce63', 0.45);
      leaf(7, -13, -0.4);
      break;
  }
  return c;
}

function createFruitArtSprite(f: (typeof Game.fruits)[number]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d')!;
  g.translate(24, 24);
  const C = f.color;
  const E = (x: number, y: number, rx: number, ry: number, col: string | CanvasGradient, rot = 0) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, 7);
    g.fillStyle = col;
    g.fill();
  };
  const L = (x: number, y: number, X: number, Y: number, col: string, th = 2) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.strokeStyle = col;
    g.lineWidth = th;
    g.lineCap = 'round';
    g.stroke();
  };
  const G = (x = 0, y = 0, r = 17) => {
    const z = g.createRadialGradient(x - 5, y - 7, 1, x, y, r);
    z.addColorStop(0, tint(C, 1.65));
    z.addColorStop(0.45, C);
    z.addColorStop(1, tint(C, 0.45));
    return z;
  };
  const polygon = (n: number, r: number, col: string | CanvasGradient, inner = r) => {
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n - Math.PI / 2;
      const rr = i % 2 ? inner : r;
      if (i) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };
  const leaf = (x = 5, y = -13) => {
    E(x, y, 8, 3, '#6aaf45', -0.65);
    L(0, -10, 1, -17, '#80603a');
  };

  if (f.effect) {
    E(0, 0, 21, 21, C + '33');
    polygon(12, 19, C, 15);
    polygon(6, 13, tint(C, 0.55));
    g.fillStyle = '#f8ffe9';
    g.font = 'bold 20px system-ui';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const symbolMap: Record<string, string> = {
      gold: '★',
      electric: 'ϟ',
      shield: '+',
      gem: '◆',
      poison: '!',
    };
    g.fillText(symbolMap[f.effect] || '✦', 0, 0);
    return c;
  }

  switch (f.shape) {
    case 'pear':
      E(0, 5, 13, 14, G());
      E(0, -5, 8, 11, G());
      leaf();
      break;
    case 'slice':
      E(0, 0, 17, 15, G());
      E(0, 0, 13, 12, f.name === 'Kiwi' ? '#8dc94a' : '#ffcd67');
      E(0, 0, 4, 4, '#f9e4b5');
      for (let i = 0; i < 13; i++) {
        const a = (i * 6.28) / 13;
        E(Math.cos(a) * 8, Math.sin(a) * 8, 1, 1.7, '#31252b', a);
      }
      break;
    case 'oval':
      E(0, 1, 11, 17, G(), 0.28);
      leaf();
      break;
    case 'coconut':
      E(0, 0, 17, 15, G(), 0.3);
      for (let i = 0; i < 3; i++) E(-7 + i * 5, -5 + (i % 2) * 5, 2.5, 2.5, '#34241a');
      break;
    case 'lemon':
      E(0, 0, 17, 10, G(), -0.55);
      E(-13, 7, 4, 3, C, -0.55);
      E(13, -7, 4, 3, C, -0.55);
      leaf(8, -10);
      break;
    case 'citrus':
      E(0, 1, 15, 14, G());
      for (let i = 0; i < 16; i++) E(Math.sin(i * 2.39) * 11, Math.cos(i * 2.39) * 10, 0.8, 0.8, '#ffffff30');
      leaf();
      break;
    case 'peach':
      E(-5, 1, 12, 15, G(-4, 0));
      E(5, 1, 12, 15, G(4, 0));
      L(0, -8, 0, 7, '#743f3233');
      leaf();
      break;
    case 'berry':
      E(0, 0, 15, 15, G());
      E(0, -10, 4, 3, tint(C, 0.48));
      E(-5, -6, 4, 2, '#ffffff55', -0.5);
      break;
    case 'cluster':
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4;
        const r = Math.sqrt(j) * 4;
        E(Math.cos(a) * r, Math.sin(a) * r, 6, 6, G(Math.cos(a) * r, Math.sin(a) * r, 7));
      }
      leaf();
      break;
    case 'crown':
      E(0, 2, 15, 15, G());
      for (let i = -1; i <= 1; i++) {
        E(i * 5, -13, 3, 6, f.name === 'Caqui' ? '#659b43' : tint(C, 0.58), i * 0.5);
      }
      break;
    case 'dragon':
      E(0, 1, 13, 17, G());
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) E(i * 10, j * 9, 3, 7, '#79ae50', i * 0.6 - 0.4);
      }
      break;
    case 'star':
      polygon(10, 19, G(), 8);
      polygon(10, 13, '#ffe9a0', 6);
      break;
    case 'hair':
      E(0, 0, 13, 13, G());
      for (let i = 0; i < 22; i++) {
        const a = (i * 6.28) / 22;
        L(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a + 0.1) * 19, Math.sin(a + 0.1) * 19, '#a7b64b', 1.5);
      }
      break;
    case 'rough':
    case 'spike':
      E(0, 1, 14, 17, G(), 0.15);
      for (let i = 0; i < 24; i++) {
        const a = i * 2.399;
        const r = Math.sqrt(i / 24);
        const x = Math.cos(a) * 11 * r;
        const y = Math.sin(a) * 14 * r;
        E(x, y, 2.4, 2.4, tint(C, 0.75));
        if (f.shape === 'spike') L(x, y, x + 2, y - 3, tint(C, 1.45), 1);
      }
      leaf();
      break;
    case 'pod':
      for (let i = 0; i < 5; i++) E(-13 + i * 6, -5 + Math.sin(i) * 6, 6, 8, G(-13 + i * 6, 0), -0.5);
      break;
    case 'avocado':
      E(0, 5, 14, 15, G());
      E(0, -6, 9, 12, G());
      E(0, 4, 10, 12, '#c5d76c');
      E(0, 7, 7, 8, '#875337');
      break;
    case 'husk':
      for (let i = 0; i < 5; i++) E(Math.cos(i * 1.26) * 7, Math.sin(i * 1.26) * 7, 6, 12, '#b79c60', i * 1.26);
      E(0, 0, 10, 10, G());
      break;
    default:
      E(0, 0, 16, 15, G());
      leaf();
  }
  return c;
}

export function getFruitSprites(): HTMLCanvasElement[] {
  if (!fruitSpritesCache) {
    fruitSpritesCache = [
      ...Array.from({ length: 9 }, (_, i) => createBaseFruitSprite(i)),
      ...Game.fruits.slice(9).map((f) => createFruitArtSprite(f)),
    ];
  }
  return fruitSpritesCache;
}

export function fruitDraw(
  ctx: CanvasRenderingContext2D,
  render30: Renderer3D,
  quality: QualityLevel | string,
  battery23: boolean,
  f: FruitTuple,
  x: number,
  y: number,
  t: number,
): void {
  if (
    render30.on &&
    EvolutionFPS35.richFruit(quality, render30.mobileTier37 || 0, battery23, f[3]) &&
    render30.fruit31(f, x, y, ctx, t, Game.fruits[f[3]] || Game.fruits[0])
  ) {
    return;
  }
  const sprites = getFruitSprites();
  const sp = sprites[(Number.isInteger(f[3]) ? f[3] : 0) % sprites.length] || sprites[0];
  const sz = 23 + Math.min(8, f[2]) * 2;
  ctx.drawImage(sp, x - sz / 2, y - sz / 2, sz, sz);
}

// =========================================================================
// Arena Tiles & Skin Scale Textures
// =========================================================================

let arenaTilesCache: Record<string, HTMLCanvasElement> | null = null;

export function getArenaTiles(): Record<string, HTMLCanvasElement> {
  if (arenaTilesCache) return arenaTilesCache;
  const tiles: Record<string, HTMLCanvasElement> = {};
  for (const type of ['neon', 'jungle', 'lava', 'ice', 'desert', 'swamp']) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    let seed = 12345;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const pal = (
      {
        neon: ['#091b27', '#143947', '#4de5d5'],
        jungle: ['#172b1b', '#32482a', '#6b8240'],
        lava: ['#251a1e', '#3b2929', '#ff7739'],
        ice: ['#18313f', '#284d60', '#8ed8ef'],
        desert: ['#614932', '#8d6b47', '#d0ad72'],
        swamp: ['#142820', '#283a26', '#a4b34b'],
      } as Record<string, [string, string, string]>
    )[type];
    g.fillStyle = pal[0];
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = i % 2 ? '#ffffff08' : '#00000019';
      g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 9, 1 + rnd() * 5);
    }
    if (type === 'neon') {
      g.strokeStyle = pal[1];
      g.lineWidth = 1;
      for (let x = 0; x <= 256; x += 32) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, 256);
        g.moveTo(0, x);
        g.lineTo(256, x);
        g.stroke();
      }
      for (let i = 0; i < 10; i++) {
        const x = 16 + Math.floor(rnd() * 7) * 32;
        const y = 16 + Math.floor(rnd() * 7) * 32;
        g.strokeStyle = pal[2] + '55';
        g.strokeRect(x - 7, y - 7, 14, 14);
        g.fillStyle = pal[2] + '66';
        g.fillRect(x - 1, y - 1, 2, 2);
      }
    } else {
      for (let i = 0; i < 65; i++) {
        const x = 9 + rnd() * 238;
        const y = 9 + rnd() * 238;
        const rr = 2 + rnd() * 8;
        g.save();
        g.translate(x, y);
        g.rotate(rnd() * 6.28);
        g.fillStyle = pal[1];
        g.beginPath();
        g.ellipse(0, 0, rr, rr * 0.55, 0, 0, 7);
        g.fill();
        g.strokeStyle = pal[2] + '55';
        g.beginPath();
        g.moveTo(-rr, 0);
        g.lineTo(rr, 0);
        g.stroke();
        g.restore();
      }
      for (let i = 0; i < 8; i++) {
        let x = 15 + rnd() * 220;
        let y = 15 + rnd() * 220;
        g.strokeStyle = pal[2] + (type === 'lava' ? 'aa' : '55');
        g.lineWidth = type === 'lava' ? 2 : 1;
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 0; j < 5; j++) {
          x += rnd() * 13 - 6;
          y += rnd() * 12 - 6;
          g.lineTo(x, y);
        }
        g.stroke();
        if (type === 'jungle') {
          g.fillStyle = '#62783c88';
          for (let j = 0; j < 5; j++) {
            g.beginPath();
            g.ellipse(x + Math.cos(j) * 5, y + Math.sin(j) * 5, 2, 7, j, 0, 7);
            g.fill();
          }
        }
      }
    }
    tiles[type] = c;
  }
  for (const [type, , base, mid, accent] of Mutations.maps) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    let seed = 314 + type.length * 53;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 600; i++) {
      g.fillStyle = i % 2 ? '#ffffff09' : '#00000018';
      g.fillRect(rand() * 256, rand() * 256, rand() * 8 + 1, rand() * 5 + 1);
    }
    for (let i = 0; i < 24; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 5 + rand() * 13;
      g.save();
      g.translate(x, y);
      g.rotate(rand() * 6.28);
      g.fillStyle = mid;
      g.strokeStyle = accent + '88';
      g.lineWidth = 1.5;
      if (type === 'city' || type === 'temple') {
        g.fillRect(-r, -r * 0.5, r * 2, r);
        g.strokeRect(-r, -r * 0.5, r * 2, r);
        g.beginPath();
        g.moveTo(-r, 0);
        g.lineTo(r, 0);
        g.stroke();
      } else if (type === 'ocean' || type === 'alien') {
        for (let j = 0; j < 5; j++) {
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(Math.cos(j) * r, Math.sin(j) * r, Math.cos(j * 1.26) * r, Math.sin(j * 1.26) * r);
          g.stroke();
          g.beginPath();
          g.arc(Math.cos(j * 1.26) * r, Math.sin(j * 1.26) * r, 2.5, 0, 7);
          g.fill();
        }
      } else {
        g.beginPath();
        g.ellipse(0, 0, r, r * 0.4, 0, 0, 7);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(-r, 0);
        g.lineTo(r, 0);
        g.stroke();
      }
      g.restore();
    }
    tiles[type] = c;
  }
  arenaTilesCache = tiles;
  return tiles;
}

const skinTextures = new Map<string, HTMLCanvasElement>();

export function skinTile(color: string, king: boolean): HTMLCanvasElement {
  const key = color + king;
  const cached = lruGet(skinTextures, key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = tint(color, 0.26);
  g.fillRect(0, 0, 192, 192);
  for (let row = -1; row <= 12; row++) {
    for (let col = -1; col <= 12; col++) {
      const x = col * 16 + (row % 2 ? 8 : 0);
      const y = row * 16;
      const tone = 0.68 + ((row * 17 + col * 31 + 1000) % 9) * 0.057;
      const grad = g.createRadialGradient(x - 3, y - 5, 0.5, x + 1, y + 1, 11);
      grad.addColorStop(0, tint(color, tone + 0.48));
      grad.addColorStop(0.34, tint(color, tone + 0.13));
      grad.addColorStop(0.74, tint(color, tone * 0.72));
      grad.addColorStop(1, tint(color, 0.24));
      g.beginPath();
      g.moveTo(x - 7.9, y - 5);
      g.quadraticCurveTo(x, y - 11, x + 7.9, y - 5);
      g.bezierCurveTo(x + 8, y + 1, x + 5, y + 7, x, y + 9);
      g.bezierCurveTo(x - 5, y + 7, x - 8, y + 1, x - 7.9, y - 5);
      g.closePath();
      g.fillStyle = grad;
      g.fill();
      g.strokeStyle = king ? '#160c0eaa' : '#101b14aa';
      g.lineWidth = 0.75;
      g.stroke();
      g.save();
      g.clip();
      for (let j = 0; j < 7; j++) {
        const xx = x + ((j * 13 + row * 7 + col * 11 + 900) % 13) - 6;
        const yy = y + ((j * 7 + row * 13 + col * 5 + 900) % 13) - 6;
        g.fillStyle = j % 2 ? '#ffffff26' : '#00000038';
        g.fillRect(xx, yy, 0.7, 1.3);
      }
      g.restore();
      g.beginPath();
      g.moveTo(x - 5, y - 4);
      g.quadraticCurveTo(x, y - 7.8, x + 4, y - 4);
      g.strokeStyle = '#ffffff43';
      g.lineWidth = 0.8;
      g.stroke();
    }
  }
  return lruSet(skinTextures, key, c, 32);
}

// =========================================================================
// Worm & Creature Drawing (2D + WebGL 3D Delegation)
// =========================================================================

export function drawFace(
  ctx: CanvasRenderingContext2D,
  render30: Renderer3D,
  x: number,
  y: number,
  angle: number,
  r: number,
  king: boolean,
  _scary: boolean,
  color: string,
  eating: boolean,
  t: number,
  cosmetic: Appearance25 | null = null,
): void {
  if (render30.on && render30.head(x, y, angle, r, king, color, eating, t, cosmetic, ctx)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  const black = tint(color, 0.15);
  const light = tint(color, 1.25);
  const dark = tint(color, 0.42);
  const bossEye = color === '#55c9ef' ? '#b9faff' : '#ffb247';
  const outline = () => {
    ctx.beginPath();
    ctx.moveTo(-1.16, 0);
    ctx.bezierCurveTo(-1.13, -0.82, -0.35, -1.13, 0.31, -0.83);
    ctx.bezierCurveTo(0.9, -0.67, 1.29, -0.43, 1.38, -0.17);
    ctx.quadraticCurveTo(1.49, 0, 1.38, 0.17);
    ctx.bezierCurveTo(1.29, 0.43, 0.9, 0.67, 0.31, 0.83);
    ctx.bezierCurveTo(-0.35, 1.13, -1.13, 0.82, -1.16, 0);
    ctx.closePath();
  };

  if (!king && cosmetic?.horn && cosmetic.horn !== 'none') {
    for (const side of [-1, 1]) {
      const g = ctx.createLinearGradient(-0.7, side * 0.5, -1.4, side * 1.45);
      g.addColorStop(0, cosmetic.horn === 'crystal' ? '#91d5ed' : light);
      g.addColorStop(1, cosmetic.horn === 'crystal' ? '#e8ffff' : '#d4c6a3');
      ctx.beginPath();
      ctx.moveTo(-0.6, side * 0.46);
      ctx.bezierCurveTo(-1.16, side * 0.56, -1.4, side * 1.2, -1.52, side * 1.45);
      ctx.quadraticCurveTo(-0.56, side * 1.25, -0.16, side * 0.68);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = black;
      ctx.lineWidth = 0.045;
      ctx.stroke();
    }
  }

  if (king) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const xx = -0.95 + i * 0.42;
        const yy = side * (0.67 + 0.12 * i);
        const g = ctx.createLinearGradient(xx, yy, xx - 0.3, yy + side * 0.65);
        g.addColorStop(0, light);
        g.addColorStop(0.55, dark);
        g.addColorStop(1, '#080a0b');
        ctx.beginPath();
        ctx.moveTo(xx - 0.26, yy * 0.8);
        ctx.quadraticCurveTo(xx - 0.76, yy + side * 0.46, xx - 0.67, yy + side * (0.7 + i * 0.08));
        ctx.quadraticCurveTo(xx - 0.28, yy + side * 0.44, xx + 0.28, yy * 0.85);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = black;
        ctx.lineWidth = 0.045;
        ctx.stroke();
      }
    }
  }

  const gr = ctx.createLinearGradient(-0.25, -1, 0.25, 1);
  gr.addColorStop(0, dark);
  gr.addColorStop(0.27, light);
  gr.addColorStop(0.52, color);
  gr.addColorStop(0.78, tint(color, 0.67));
  gr.addColorStop(1, black);
  outline();
  ctx.fillStyle = gr;
  ctx.fill();
  ctx.strokeStyle = black;
  ctx.lineWidth = 0.09;
  ctx.stroke();

  ctx.save();
  outline();
  ctx.clip();
  for (let i = 0; i < 8; i++) {
    const xx = -1 + i * 0.27;
    for (let j = -2; j <= 2; j++) {
      const yy = j * 0.27 + (i % 2) * 0.09;
      ctx.beginPath();
      ctx.moveTo(xx - 0.12, yy);
      ctx.quadraticCurveTo(xx, yy - 0.2, xx + 0.16, yy);
      ctx.quadraticCurveTo(xx, yy + 0.2, xx - 0.12, yy);
      ctx.fillStyle = i % 2 ? '#ffffff0c' : '#00000016';
      ctx.fill();
      ctx.strokeStyle = '#00000055';
      ctx.lineWidth = 0.023;
      ctx.stroke();
    }
  }
  ctx.restore();

  for (const side of [-1, 1]) {
    const ex = 0.37;
    const ey = side * 0.57;
    drawEllipse(ctx, ex, ey, 0.28, 0.2, black);
    const iris = ctx.createRadialGradient(ex - 0.05, ey - 0.05, 0.01, ex, ey, 0.22);
    iris.addColorStop(0, '#fff7c4');
    iris.addColorStop(0.5, king ? bossEye : cosmetic?.eye || '#d9b76a');
    iris.addColorStop(1, king ? '#c04519' : '#544727');
    drawEllipse(ctx, ex + 0.025, ey, 0.21, 0.15, iris);
    drawEllipse(ctx, ex + 0.08, ey, 0.052, 0.125, '#080b0b');
    drawEllipse(ctx, ex - 0.05, ey - 0.055, 0.047, 0.04, '#ffffffcc');
    if (!king && Math.sin(t / 730 + x * 0.016) > 0.993) {
      drawEllipse(ctx, ex, ey, 0.27, 0.2, dark);
      ctx.beginPath();
      ctx.moveTo(ex - 0.2, ey);
      ctx.lineTo(ex + 0.2, ey);
      ctx.strokeStyle = black;
      ctx.lineWidth = 0.04;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(ex - 0.31, ey - side * 0.18);
    ctx.quadraticCurveTo(ex - 0.04, ey - side * (king ? 0.3 : 0.23), ex + 0.31, ey - side * 0.05);
    ctx.strokeStyle = dark;
    ctx.lineWidth = king ? 0.13 : 0.08;
    ctx.stroke();
    drawEllipse(ctx, 1.03, side * 0.19, 0.085 * (1 + 0.12 * Math.sin(t / 310)), 0.047, black);
  }

  if (!king && !eating) {
    ctx.beginPath();
    ctx.moveTo(0.83, -0.38);
    ctx.quadraticCurveTo(1.38, -0.2, 1.39, 0);
    ctx.quadraticCurveTo(1.38, 0.2, 0.83, 0.38);
    ctx.strokeStyle = black;
    ctx.lineWidth = 0.035;
    ctx.stroke();
  } else {
    const jaw = king ? 0.25 + 0.14 * Math.sin(t / 170) : eating ? 0.22 : 0.045;
    ctx.beginPath();
    ctx.moveTo(0.65, -0.38);
    ctx.quadraticCurveTo(1.28, -0.5, 1.48, 0);
    ctx.quadraticCurveTo(1.28, 0.5, 0.65, 0.38);
    ctx.quadraticCurveTo(1.12, jaw, 1.15, 0);
    ctx.quadraticCurveTo(1.12, -jaw, 0.65, -0.38);
    ctx.fillStyle = king || eating ? '#210b10' : black;
    ctx.fill();
    if (king || eating) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < (king ? 3 : 1); i++) {
          const xx = 0.85 + i * 0.15;
          const yy = side * (0.29 - i * 0.045);
          ctx.beginPath();
          ctx.moveTo(xx - 0.08, yy);
          ctx.lineTo(xx + 0.09, yy);
          ctx.quadraticCurveTo(xx + 0.02, side * (0.07 - i * 0.01), xx - 0.08, yy);
          ctx.fillStyle = '#f6e6bd';
          ctx.fill();
        }
      }
    }
  }
  if (!king && !eating && t % 2200 < 210) {
    ctx.strokeStyle = '#e96b7d';
    ctx.lineWidth = 0.055;
    ctx.beginPath();
    ctx.moveTo(1.38, 0);
    ctx.lineTo(1.85, 0);
    ctx.lineTo(2, -0.12);
    ctx.moveTo(1.85, 0);
    ctx.lineTo(2, 0.12);
    ctx.stroke();
  }
  if (king) {
    const g = ctx.createLinearGradient(-0.8, -0.35, 0.15, 0.35);
    g.addColorStop(0, dark);
    g.addColorStop(0.5, color);
    g.addColorStop(1, light);
    ctx.beginPath();
    ctx.moveTo(-0.92, -0.46);
    ctx.lineTo(-1.4, -0.78);
    ctx.lineTo(-1.02, -0.18);
    ctx.lineTo(-1.48, 0);
    ctx.lineTo(-1.02, 0.18);
    ctx.lineTo(-1.4, 0.78);
    ctx.lineTo(-0.92, 0.46);
    ctx.lineTo(-0.35, 0);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = black;
    ctx.lineWidth = 0.06;
    ctx.stroke();
    drawEllipse(ctx, -0.72, 0, 0.13, 0.19, bossEye);
  }
  ctx.restore();
}

export function drawWorm(
  ctx: CanvasRenderingContext2D,
  render30: Renderer3D,
  opts: { active: boolean; quality: QualityLevel | string; battery23: boolean },
  points: number[][],
  angle: number,
  color: string,
  r: number,
  king = false,
  scary = false,
  eating = false,
  boost = false,
  offset = 0,
  total = points.length,
  cosmetic: Appearance25 | null = null,
): void {
  const now = performance.now();
  if (render30.on && render30.worm(points, angle, color, r, king, eating, boost, offset, total, cosmetic, ctx, now)) {
    return;
  }
  if (points.length < 2) return;
  const n = points.length;
  const L: [number, number][] = [];
  const R: [number, number][] = [];
  const norm: [number, number][] = [];
  const radii: number[] = [];

  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    const len = Math.hypot(dx, dy) || 1;
    const rr = r * (0.1 + 0.9 * Math.min(1, (total - 1 - i - offset) / Math.min(18, total)));
    norm.push([-dy / len, dx / len]);
    radii.push(rr);
    L.push([points[i][0] - (dy / len) * rr, points[i][1] + (dx / len) * rr]);
    R.push([points[i][0] + (dy / len) * rr, points[i][1] - (dx / len) * rr]);
  }

  const trace = (arr: [number, number][], move = true) => {
    if (move) ctx.moveTo(arr[0][0], arr[0][1]);
    else ctx.lineTo(arr[0][0], arr[0][1]);
    for (let i = 1; i < arr.length - 1; i++) {
      ctx.quadraticCurveTo(arr[i][0], arr[i][1], (arr[i][0] + arr[i + 1][0]) / 2, (arr[i][1] + arr[i + 1][1]) / 2);
    }
    ctx.lineTo(arr[arr.length - 1][0], arr[arr.length - 1][1]);
  };

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  trace(L);
  trace(R.slice().reverse(), false);
  ctx.closePath();
  ctx.strokeStyle = '#02070acc';
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.stroke();
  ctx.fillStyle = tint(color, 0.55);
  ctx.fill();
  ctx.clip();

  if (!opts.active || (opts.quality !== 'low' && !opts.battery23 && (render30.mobileTier37 || 0) < 3)) {
    const texture = skinTile(color, king);
    const pattern = EvolutionFPS35.pattern(ctx, texture);
    if (pattern) {
      if (pattern.setTransform && typeof DOMMatrix !== 'undefined') {
        const scale = Math.max(0.36, r / 43);
        pattern.setTransform(new DOMMatrix().scale(scale));
      }
      ctx.fillStyle = pattern;
      ctx.fill();
    }
  }

  const band = (a: number, b: number, fill: string) => {
    const one: [number, number][] = points.map((p, i) => [p[0] + norm[i][0] * radii[i] * a, p[1] + norm[i][1] * radii[i] * a]);
    const two: [number, number][] = points.map((p, i) => [p[0] + norm[i][0] * radii[i] * b, p[1] + norm[i][1] * radii[i] * b]);
    ctx.beginPath();
    trace(one);
    trace(two.reverse(), false);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };

  const richBands71 = !opts.active || (!opts.battery23 && opts.quality !== 'low' && (render30.mobileTier37 || 0) < 2);
  band(-1, -0.66, '#00000065');
  if (richBands71) band(-0.66, -0.36, '#0000002b');
  band(-0.3, 0.22, '#ffffff14');
  if (richBands71) {
    band(-0.19, 0.05, '#ffffff15');
    band(-0.13, -0.075, '#ffffff16');
    band(0.4, 0.75, '#00000024');
  }
  band(0.75, 1, '#00000077');
  ctx.restore();

  if (king) {
    ctx.save();
    ctx.fillStyle = tint(color, 0.45);
    ctx.strokeStyle = tint(color, 1.4);
    ctx.lineWidth = Math.max(0.6, r * 0.035);
    for (let i = 3; i < n - 2; i += Math.max(2, Math.round(r / 9))) {
      const p = points[i];
      const v = norm[i];
      const rr = radii[i];
      const dx = v[1];
      const dy = -v[0];
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(p[0] + v[0] * rr * 0.67 * side, p[1] + v[1] * rr * 0.67 * side);
        ctx.lineTo(p[0] + v[0] * rr * 1.32 * side - dx * rr * 0.8, p[1] + v[1] * rr * 1.32 * side - dy * rr * 0.8);
        ctx.lineTo(p[0] + v[0] * rr * 0.9 * side + dx * rr * 0.45, p[1] + v[1] * rr * 0.9 * side + dy * rr * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (boost) {
    ctx.fillStyle = '#ffda83';
    for (let i = 4; i < n; i += 7) {
      const p = points[i];
      const v = norm[i];
      const z = Math.sin(i + now / 85) * r * 1.7;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(p[0] + v[0] * z, p[1] + v[1] * z, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  if (offset === 0) {
    drawFace(ctx, render30, points[0][0], points[0][1], angle, r * 1.12, king, scary, color, eating, now, cosmetic);
  }
}

export function drawHydra25(
  ctx: CanvasRenderingContext2D,
  render30: Renderer3D,
  q: PlayerEntity,
  head: [number, number],
  angle: number,
  t: number,
): void {
  const arms = Domination.hydraHeads({ ...q, a: angle, body: [head] });
  const color = q.c || '#68964d';
  const r = Game.radius(q);
  for (const i of [0, 2]) {
    const a = arms[i];
    const att = q.heads?.[i]?.attack;
    const aa = att ? Math.atan2(att.y - a.y, att.x - a.x) : a.a + 0.15 * Math.sin(t / 350 + i);
    if (render30.on && render30.count < render30.max - 25000) {
      const end = [a.x, a.y];
      const start = [head[0] - Math.cos(angle) * r * 1.4, head[1] - Math.sin(angle) * r * 1.4];
      const mid = [a.x - Math.cos(angle) * r * 1.35, a.y - Math.sin(angle) * r * 1.35];
      const pts = Array.from({ length: 14 }, (_, j) => {
        const u = j / 13;
        const v = 1 - u;
        return [v * v * end[0] + 2 * u * v * mid[0] + u * u * start[0], v * v * end[1] + 2 * u * v * mid[1] + u * u * start[1]];
      });
      render30.tube(pts, r * 0.63, [0.35, 0.49, 0.23], render30.transform(ctx), 0, 100);
      drawFace(ctx, render30, a.x, a.y, aa, r * 0.78, true, true, color, !!att, t);
      continue;
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(head[0] - Math.cos(angle) * r * 1.4, head[1] - Math.sin(angle) * r * 1.4);
    ctx.quadraticCurveTo(a.x - Math.cos(angle) * r * 1.35, a.y - Math.sin(angle) * r * 1.35, a.x, a.y);
    ctx.strokeStyle = '#07110d';
    ctx.lineWidth = r * 1.5;
    ctx.stroke();
    ctx.strokeStyle = tint(color, 0.67);
    ctx.lineWidth = r * 1.27;
    ctx.stroke();
    ctx.strokeStyle = tint(color, 1.2);
    ctx.lineWidth = r * 0.24;
    ctx.stroke();
    ctx.restore();
    drawFace(ctx, render30, a.x, a.y, aa, r * 0.78, true, true, color, !!att, t);
  }
}

export function drawHydraWarnings25(ctx: CanvasRenderingContext2D, k: PlayerEntity, simTick: number, t: number): void {
  for (let i = 0; i < 3; i++) {
    const a = k.heads?.[i]?.attack;
    if (!a) continue;
    const col = ['#6bd9ee', '#e6b85d', '#c28df7'][i];
    ctx.save();
    ctx.globalAlpha = 0.32 + 0.12 * Math.sin(t / 90);
    drawEllipse(ctx, a.x, a.y, a.r, a.r, col + '40', col);
    ctx.globalAlpha = 1;
    ctx.fillStyle = col;
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(`HIDRA ${i + 1} · ${Math.max(0, Math.ceil((a.at - simTick) / 20))}s`, a.x, a.y);
    ctx.restore();
  }
}

// =========================================================================
// Feature Visual Overlays & Previews
// =========================================================================

export function drawCosmeticPreview(
  canvas: HTMLCanvasElement,
  skinColor: string,
  appearance: Appearance25,
): void {
  const g = canvas.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, 420, 180);
  g.save();
  g.translate(210, 88);
  const col = skinColor || '#527e42';
  const gr = g.createLinearGradient(0, -50, 0, 50);
  gr.addColorStop(0, tint(col, 0.5));
  gr.addColorStop(0.35, tint(col, 1.3));
  gr.addColorStop(0.7, col);
  gr.addColorStop(1, tint(col, 0.25));
  g.beginPath();
  g.ellipse(0, 0, 100, 55, 0, 0, Math.PI * 2);
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  const pat = g.createPattern(skinTile(col, false), 'repeat');
  if (pat) g.fillStyle = pat;
  g.globalAlpha = 0.7;
  g.fillRect(-110, -65, 220, 130);
  g.restore();
  for (const side of [-1, 1]) {
    if (appearance.horn !== 'none') {
      g.fillStyle = appearance.horn === 'crystal' ? '#a9eaff' : '#dfcf9b';
      g.beginPath();
      g.moveTo(-45, side * 37);
      g.quadraticCurveTo(-95, side * 48, -115, side * 76);
      g.quadraticCurveTo(-52, side * 73, -14, side * 44);
      g.fill();
    }
    g.beginPath();
    g.ellipse(39, side * 31, 16, 11, 0, 0, 7);
    g.fillStyle = appearance.eye;
    g.fill();
    g.beginPath();
    g.ellipse(45, side * 31, 4, 9, 0, 0, 7);
    g.fillStyle = '#0a0e0d';
    g.fill();
    g.fillStyle = '#ffffffbb';
    g.fillRect(34, side * 31 - 4, 4, 3);
  }
  g.restore();
}

export function drawSkinPreviewCanvas(
  c: HTMLCanvasElement,
  render30: Renderer3D,
  color: string,
  quality: QualityLevel | string,
  graphics30: string,
  battery23: boolean,
  appearance25: Appearance25,
  t: number,
): void {
  const g = c.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, c.width, c.height);
  if (graphics30 !== '2d' && !(graphics30 === 'auto' && battery23)) {
    render30.pixel = 1;
    if (render30.begin(c.width, c.height, 1, quality)) {
      const pts = Array.from({ length: 60 }, (_, i) => {
        const u = 1 - i / 59;
        return [22 + u * (c.width - 45), c.height * 0.5 + Math.sin(u * 8 + t * 0.003) * c.height * 0.19];
      });
      const a = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
      render30.boss31 = null;
      if (render30.worm(pts, a, color, Math.min(13, c.height * 0.12), false, false, false, 0, pts.length, appearance25, g, t)) {
        render30.flush(g);
        return;
      }
      render30.on = false;
    }
  }
  g.lineCap = 'round';
  for (let j = 0; j < 3; j++) {
    g.beginPath();
    for (let i = 0; i < 80; i++) {
      const x = 22 + i * 3.3;
      const y = 65 + Math.sin(i * 0.105 + t * 0.003) * 26 + (j === 2 ? -4 : 0);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = ['#030b10', color, '#ffffff44'][j];
    g.lineWidth = [24, 20, 5][j];
    g.stroke();
  }
  g.fillStyle = '#fff2bd';
  g.beginPath();
  g.arc(278, 65 + Math.sin(79 * 0.105 + t * 0.003) * 26 - 4, 4, 0, 7);
  g.fill();
}

export function drawSkinThumbnail(c: HTMLCanvasElement, value: string): void {
  const g = c.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, c.width, c.height);
  const color = value === 'auto' ? '#70ffd6' : value;
  g.lineWidth = 15;
  g.lineCap = 'round';
  g.strokeStyle = color;
  g.beginPath();
  g.moveTo(12, 51);
  g.bezierCurveTo(50, 0, 70, 65, 122, 23);
  g.stroke();
  g.fillStyle = '#f2f6bf';
  g.beginPath();
  g.arc(121, 20, 3, 0, 7);
  g.fill();
}

export function drawTrophy25(c: HTMLCanvasElement, counts: [number, number, number]): void {
  const g = c.getContext('2d');
  if (!g) return;
  const floor = g.createLinearGradient(0, 0, 0, 225);
  floor.addColorStop(0, '#091620');
  floor.addColorStop(0.6, '#263438');
  floor.addColorStop(1, '#0b1518');
  g.fillStyle = floor;
  g.fillRect(0, 0, 480, 225);
  g.strokeStyle = '#acb3b124';
  for (let i = -4; i <= 9; i++) {
    g.beginPath();
    g.moveTo(240 + i * 28, 98);
    g.lineTo(240 + i * 110, 225);
    g.stroke();
  }
  for (const y of [110, 125, 147, 177, 220]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(480, y);
    g.stroke();
  }
  const stats: [string, number, string][] = [
    ['REYES', counts[0], '#e1ba65'],
    ['FRUTAS', counts[1], '#80c591'],
    ['CAPÍTULOS', counts[2], '#8bb9ef'],
  ];
  stats.forEach(([name, count, color], i) => {
    const x = 85 + i * 155;
    const y = 158;
    g.fillStyle = '#111e22';
    g.fillRect(x - 45, y, 90, 26);
    g.fillStyle = '#3e5051';
    g.beginPath();
    g.moveTo(x - 45, y);
    g.lineTo(x, y - 21);
    g.lineTo(x + 45, y);
    g.lineTo(x, y + 17);
    g.closePath();
    g.fill();
    g.fillStyle = '#b9c9bc33';
    g.fillRect(x - 45, y + 25, 90, 2);
    g.fillStyle = count ? color : '#4c5557';
    g.beginPath();
    g.moveTo(x - 20, y - 76);
    g.lineTo(x + 20, y - 76);
    g.quadraticCurveTo(x + 17, y - 44, x, y - 40);
    g.quadraticCurveTo(x - 17, y - 44, x - 20, y - 76);
    g.fill();
    g.fillRect(x - 3, y - 41, 6, 22);
    g.fillRect(x - 16, y - 22, 32, 6);
    g.strokeStyle = count ? color : '#4c5557';
    g.lineWidth = 4;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + side * 19, y - 70);
      g.quadraticCurveTo(x + side * 35, y - 69, x + side * 23, y - 54);
      g.stroke();
    }
    g.fillStyle = '#ecf1e8';
    g.textAlign = 'center';
    g.font = 'bold 12px sans-serif';
    g.fillText(name, x, 203);
    g.fillText(String(count), x, y - 87);
  });
  g.fillStyle = '#e8d5a1';
  g.font = 'bold 16px sans-serif';
  g.textAlign = 'center';
  g.fillText('EVOLUTION · TROPHY HALL', 240, 24);
}

const stageNames60 = ['Criatura inicial', 'Mutante', 'Depredador', 'Bestia legendaria', 'Monstruo ancestral'];
export { stageNames60 };

export const stage60 = (m: number): number =>
  m >= 10000 ? 4 : m >= 5000 ? 3 : m >= 1500 ? 2 : m >= 500 ? 1 : 0;

export function drawOrnament60(
  g: CanvasRenderingContext2D,
  q: PlayerEntity,
  x: number,
  y: number,
  a: number,
  t: number,
): void {
  if (Game.isKing(q)) return;
  const n = stage60(q.m);
  const special = q.founder53 === true;
  const skin = q.c;
  const glow = special
    ? '#eac1ff'
    : skin === '#ef4c19'
      ? '#ffb04b'
      : skin === '#19d4fa'
        ? '#91ffff'
        : skin === '#8b45ef'
          ? '#d4b0ff'
          : null;
  if (!n && !glow) return;
  const r = Game.radius(q);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = glow || ['', '#99f97a', '#b395ff', '#ffd06a', '#fff3b5'][n];
  g.fillStyle = g.strokeStyle;
  g.lineWidth = 1.5;
  for (let i = 0; i < Math.min(n + Number(special), 5); i++) {
    for (const sign of [-1, 1]) {
      const px = -i * r * 0.45;
      g.beginPath();
      g.moveTo(px, sign * r * 0.75);
      g.lineTo(px - r * 0.6, sign * r * (1.28 + i * 0.1));
      g.lineTo(px - r * 0.8, sign * r * 0.65);
      g.closePath();
      g.fill();
    }
  }
  if (glow || n >= 3) {
    g.globalAlpha = 0.45 + 0.2 * Math.sin(t / 250);
    g.beginPath();
    g.ellipse(0, 0, r * 1.3, r * 1.3, 0, 0, Math.PI * 2);
    g.stroke();
  }
  if (special) {
    g.fillStyle = '#ffdb74';
    g.beginPath();
    g.moveTo(-r * 0.7, -r * 0.5);
    g.lineTo(-r * 0.7, r * 0.5);
    g.lineTo(r * 0.25, r * 0.25);
    g.lineTo(0, 0);
    g.lineTo(r * 0.25, -r * 0.25);
    g.closePath();
    g.fill();
  }
  g.restore();
}

export function drawUniversePaint70(
  g: CanvasRenderingContext2D,
  q: PlayerEntity,
  x: number,
  y: number,
  a: number,
  t: number,
): void {
  const cos = q.cosmetics70;
  if (!cos) return;
  const colors: Record<string, string> = {
    dragon: '#e9b65c',
    specter: '#bca1ff',
    cyberbot: '#55e4ff',
    phoenix: '#ff823d',
    hydra: '#80e87e',
    origin: '#d5aaff',
    trailOrigin: '#edb85c',
    trailIce: '#a3faff',
    skinOrigin1: '#a66bf5',
    skinOrigin2: '#edb85c',
    skinOrigin3: '#6ce8ff',
  };
  const r = Game.radius(q);
  g.save();
  if (cos.pet && colors[cos.pet]) {
    const px = x - Math.cos(a) * r * 0.3 + Math.sin(a) * r * 2.1;
    const py = y - Math.sin(a) * r * 0.3 - Math.cos(a) * r * 2.1 + Math.sin(t / 250) * 2;
    g.translate(px, py);
    g.fillStyle = colors[cos.pet];
    g.strokeStyle = '#20202a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-8, 1);
    g.lineTo(-12, -6);
    g.lineTo(-2, -3);
    g.lineTo(0, -8);
    g.lineTo(3, -3);
    g.lineTo(12, -6);
    g.lineTo(8, 2);
    g.lineTo(0, 8);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#fff';
    g.fillRect(-3, -1, 2, 2);
    g.fillRect(2, -1, 2, 2);
    g.translate(-px, -py);
  }
  if (cos.trail && colors[cos.trail]) {
    g.fillStyle = colors[cos.trail];
    g.globalAlpha = 0.6;
    for (let i = 1; i <= 3; i++) {
      g.beginPath();
      g.arc(x - Math.cos(a) * (r + i * 7), y - Math.sin(a) * (r + i * 7), Math.max(1, 4 - i), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

export function drawExpeditionDoor74(
  g: CanvasRenderingContext2D,
  k: NonNullable<GameEvent['kings73']>,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
): void {
  const p = k.portal74;
  if (!p || p.x < x - 150 || p.x > x + w + 150 || p.y < y - 150 || p.y > y + h + 150) return;
  g.save();
  g.translate(p.x, p.y);
  const c = g.createRadialGradient(0, 0, 8, 0, 0, 64);
  c.addColorStop(0, '#f9e6ff');
  c.addColorStop(0.4, '#914fd5');
  c.addColorStop(1, '#21113400');
  g.fillStyle = c;
  g.fillRect(-65, -65, 130, 130);
  g.fillStyle = '#170b36';
  g.strokeStyle = '#f4d57c';
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(0, 0, 41, 58, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = '#b77cff';
  g.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(0, 0, 31 - i * 6, 46 - i * 8, t / 1300 + i, 0, Math.PI * 1.6);
    g.stroke();
  }
  g.fillStyle = '#fff0c2';
  g.textAlign = 'center';
  g.font = 'bold 13px sans-serif';
  g.fillText(`PUERTA · MUNDO ${(k.world74 || 0) + 1}`, 0, -71);
  g.fillText(k.party74 === 1 ? 'Cruza para avanzar' : `${k.entered74}/${k.party74} del equipo`, 0, 78);
  g.restore();
}

export function drawExpeditionBoss74(
  g: CanvasRenderingContext2D,
  q: PlayerEntity,
  x: number,
  y: number,
  a: number,
  t: number,
): void {
  const n = q.worldBoss74;
  if (!n) return;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const edge = q.phase80 === 3 ? '#ff495d' : q.phase80 === 2 ? '#ffb15a' : n >= 7 ? '#d8c4ff' : q.c;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = '#0c0811';
  g.lineWidth = 2;
  for (const sign of [-1, 1]) {
    for (let j = 0; j < Math.min(6, 2 + Math.floor(n / 2)); j++) {
      const xx = -12 - j * 10;
      const hh = 16 + Math.min(23, n * 2.3) - j * 0.7;
      g.fillStyle = j % 2 ? edge : q.c;
      g.beginPath();
      g.moveTo(xx + 9, sign * 12);
      g.lineTo(xx - 9, sign * hh);
      g.lineTo(xx - 15, sign * 12);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.fillStyle = '#bcb49d';
    g.beginPath();
    g.moveTo(-7, sign * 15);
    g.quadraticCurveTo(-11, sign * (32 + n * 1.3), -30, sign * (27 + n * 1.9));
    g.lineTo(-22, sign * 13);
    g.closePath();
    g.fill();
    g.stroke();
  }
  const jaw = g.createLinearGradient(-20, -22, 24, 22);
  jaw.addColorStop(0, '#19141e');
  jaw.addColorStop(0.43, q.c || '#8b729d');
  jaw.addColorStop(1, '#1f1823');
  g.fillStyle = jaw;
  g.beginPath();
  g.moveTo(-20, -17);
  g.quadraticCurveTo(2, -28, 20, -16);
  g.lineTo(29, -8);
  g.lineTo(30, 8);
  g.lineTo(20, 16);
  g.quadraticCurveTo(2, 28, -20, 17);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#0b0710';
  g.beginPath();
  g.ellipse(20, 0, 11, 10 + Math.sin(t / 200) * 2, 0, 0, Math.PI * 2);
  g.fill();
  for (const sign of [-1, 1]) {
    g.fillStyle = '#fff1d0';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(12 + i * 4, sign * 8);
      g.lineTo(14 + i * 4, sign * 2);
      g.lineTo(16 + i * 4, sign * 8);
      g.fill();
    }
    g.fillStyle = '#10090f';
    g.beginPath();
    g.moveTo(-2, sign * 11);
    g.lineTo(13, sign * 15);
    g.lineTo(8, sign * 6);
    g.closePath();
    g.fill();
    g.fillStyle = n >= 7 ? '#ff515d' : '#ffdc73';
    g.beginPath();
    g.ellipse(6, sign * 11, 4, 2.4, sign * 0.2, 0, Math.PI * 2);
    g.fill();
  }
  if (n >= 5) {
    g.strokeStyle = n >= 9 ? '#ed81ff' : '#ff9c6a';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-19, 0);
    g.lineTo(-12, -5);
    g.lineTo(-3, 1);
    g.lineTo(5, -2);
    g.stroke();
  }
  g.restore();
}

export function drawKings73World(
  g: CanvasRenderingContext2D,
  ev: GameEvent | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  quality: QualityLevel | string,
  battery23: boolean,
): void {
  const k = ev?.kings73;
  if (!k) return;
  const colors: Record<string, string> = {
    fire: '#ff8044',
    ice: '#80e6ff',
    electric: '#f0e77b',
    nature: '#87f7a1',
    dark: '#d193ff',
    crystal: '#b5f5ff',
  };
  const vis = (a: number, b: number) => a > x - 150 && a < x + w + 150 && b > y - 150 && b < y + h + 150;
  g.save();
  for (const a of k.attacks) {
    if (!vis(a.x, a.y)) continue;
    g.fillStyle = '#ff4a3933';
    g.strokeStyle = '#ff9a66';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(a.x, a.y, a.radius || 105, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  for (const a of k.shots) {
    if (!vis(a.from[0], a.from[1]) && !vis(a.to[0], a.to[1])) continue;
    g.strokeStyle = colors[a.element] || '#fff';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(a.from[0], a.from[1]);
    g.lineTo(a.to[0], a.to[1]);
    g.stroke();
    g.fillStyle = g.strokeStyle;
    g.font = 'bold 14px sans-serif';
    g.textAlign = 'center';
    g.fillText('-' + a.damage, a.to[0], a.to[1] - 40);
  }
  for (const a of k.eggs) {
    if (!vis(a.x, a.y)) continue;
    const yy = a.y + Math.sin(t / 230) * 3;
    g.fillStyle = '#ffd45a33';
    g.beginPath();
    g.arc(a.x, yy, 25, 0, Math.PI * 2);
    g.fill();
    const grad = g.createLinearGradient(a.x - 12, yy - 17, a.x + 12, yy + 17);
    grad.addColorStop(0, '#fff1a0');
    grad.addColorStop(0.45, ['#f5b536', '#62dfff', '#c65af5', '#ffed9b', '#ff485c', '#8970ff'][a.tier80 || 0]);
    grad.addColorStop(1, '#8e5816');
    g.fillStyle = grad;
    g.strokeStyle = '#ffeab1';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(a.x, yy, 12, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff0aa';
    g.font = 'bold 11px sans-serif';
    g.textAlign = 'center';
    g.fillText('HUEVO ' + ['DORADO', 'DIAMANTE', 'MÍTICO', 'DIVINO', 'APOCALÍPTICO', 'DESCONOCIDO'][a.tier80 || 0], a.x, yy - 25);
  }
  if (k.chest80 && vis(k.chest80.x, k.chest80.y)) {
    const c = k.chest80;
    g.fillStyle = '#754b23';
    g.strokeStyle = '#f7d27b';
    g.lineWidth = 2;
    g.fillRect(c.x - 12, c.y - 9, 24, 18);
    g.strokeRect(c.x - 12, c.y - 9, 24, 18);
    g.fillStyle = '#ffe1a0';
    g.fillRect(c.x - 3, c.y - 2, 6, 6);
  }
  for (const d of k.fallen80 || []) {
    if (!vis(d.x, d.y)) continue;
    g.strokeStyle = '#8ff0c3';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(d.x, d.y, 20, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#8ff0c3';
    g.fillRect(d.x - 3, d.y - 11, 6, 22);
    g.fillRect(d.x - 11, d.y - 3, 22, 6);
  }
  drawExpeditionDoor74(g, k, x, y, w, h, t);
  if (k.weather80 && quality !== 'low' && !battery23) {
    g.globalAlpha = 0.23;
    const wColors: Record<string, string> = {
      lluvia: '#b4dfff',
      arena: '#e8c797',
      niebla: '#cccde5',
      nieve: '#d9f5ff',
      ceniza: '#ffc58a',
      tormenta: '#b1b8ff',
      estrellas: '#d7b8ff',
    };
    g.strokeStyle = wColors[k.weather80] || '#eee';
    g.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      const xx = x + ((i * 137 + t * 0.035) % w);
      const yy = y + ((i * 97 + t * 0.07) % h);
      g.beginPath();
      g.moveTo(xx, yy);
      g.lineTo(xx - 5, yy + (k.weather80 === 'lluvia' || k.weather80 === 'tormenta' ? 16 : 3));
      g.stroke();
    }
  }
  g.restore();
}

export function drawKings73Form(
  g: CanvasRenderingContext2D,
  q: PlayerEntity,
  x: number,
  y: number,
  a: number,
  t: number,
): void {
  if (Game.isKing(q)) {
    drawExpeditionBoss74(g, q, x, y, a, t);
    return;
  }
  if (!q.form73) return;
  const r = Game.radius(q);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = q.c;
  g.strokeStyle = '#fff1bc';
  g.lineWidth = 1.4;
  for (const sign of [-1, 1]) {
    g.beginPath();
    g.moveTo(r * 0.2, sign * r * 0.65);
    g.lineTo(-r * 0.8, sign * r * 2.1);
    g.lineTo(-r * 1.4, sign * r * 0.65);
    g.closePath();
    g.fill();
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(-r * (1 + i * 0.6), sign * r * 0.6);
      g.lineTo(-r * (1.5 + i * 0.6), sign * r * 1.5);
      g.lineTo(-r * (1.8 + i * 0.6), sign * r * 0.6);
      g.closePath();
      g.fill();
    }
  }
  g.globalAlpha = 0.6;
  g.strokeStyle = q.c;
  g.beginPath();
  g.arc(0, 0, r * 1.8, t / 500, t / 500 + 4.8);
  g.stroke();
  g.restore();
}

export function drawEvolution86(
  g: CanvasRenderingContext2D,
  q: PlayerEntity,
  x: number,
  y: number,
  t: number,
): void {
  if (!q.form86 && !q.emote86) return;
  g.save();
  if (q.form86) {
    const fColors: Record<string, string> = {
      guardian: '#77e6ff',
      storm: '#ffe26e',
      hunter: '#ff7878',
      giant: '#c3a1ff',
    };
    g.strokeStyle = fColors[q.form86] || '#fff';
    g.globalAlpha = 0.7;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, Game.radius(q) + 5 + Math.sin(t / 200) * 2, 0, Math.PI * 2);
    g.stroke();
  }
  if (q.emote86) {
    g.globalAlpha = 1;
    g.font = '20px sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#fff';
    const eMap: Record<string, string> = { wave: '👋', heart: '♥', cheer: '🎉', help: '🆘' };
    g.fillText(eMap[q.emote86] || '', x, y - 35 - Math.sin(t / 250) * 4);
  }
  g.restore();
}

let emblem57Img: HTMLImageElement | null = null;
function getEmblem57Img(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!emblem57Img) {
    emblem57Img = new Image();
    emblem57Img.src = '/founder-f57.svg';
  }
  return emblem57Img;
}

export function drawFounderName54(
  g: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  t: number,
  role: 'F' | 'V' = 'F',
): void {
  const emblem = getEmblem57Img();
  const reduce57 = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  g.save();
  g.font = 'bold 13px sans-serif';
  g.textAlign = 'left';
  const width = g.measureText(name).width;
  const xx = x - (width + 23) / 2;
  const bx = xx + width + 12;
  const by = y - 5;
  g.fillStyle = role === 'F' ? '#ffe27c' : '#ecfff9';
  g.shadowColor = '#000';
  g.shadowBlur = 3;
  g.fillText(name, xx, y);
  g.shadowBlur = 0;
  if (role === 'F' && emblem && emblem.complete && emblem.naturalWidth) {
    g.shadowColor = '#b579ff';
    g.shadowBlur = reduce57 ? 2 : 2 + (3 * (1 + Math.sin(t / 380))) / 2;
    g.drawImage(emblem, bx - 11, by - 11, 22, 22);
    g.shadowBlur = 0;
    if (!reduce57) {
      g.strokeStyle = '#c794ff';
      g.globalAlpha = 0.7;
      g.beginPath();
      g.arc(bx, by, 11, t / 1100, t / 1100 + 1.3);
      g.stroke();
    }
  } else {
    const grad = g.createLinearGradient(bx - 7, by - 7, bx + 7, by + 7);
    grad.addColorStop(0, role === 'F' ? '#d6b4ff' : '#fff8bc');
    grad.addColorStop(1, role === 'F' ? '#482077' : '#ad660b');
    g.fillStyle = grad;
    g.strokeStyle = '#fff0a1';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 8;
      const r = i % 2 ? 6 : 8;
      const px = bx + Math.cos(angle) * r;
      const py = by + Math.sin(angle) * r;
      if (!i) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = role === 'F' ? '#ffe7a4' : '#522900';
    g.font = '900 11px sans-serif';
    g.textAlign = 'center';
    g.fillText(role, bx, by + 4);
  }
  g.restore();
}

export function drawRareMutation51(
  ctx: CanvasRenderingContext2D,
  list: { x: number; y: number; k: string; until: number }[] | undefined,
  x: number,
  y: number,
  vw: number,
  vh: number,
  t: number,
): void {
  for (const v of list || []) {
    if (v.x < x - 25 || v.x > x + vw + 25 || v.y < y - 25 || v.y > y + vh + 25) continue;
    const color = Mutations.mutations.find((m) => m[0] === v.k)?.[2] || '#e6cc88';
    ctx.save();
    ctx.translate(v.x, v.y + Math.sin(t / 300) * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.fillStyle = color + '44';
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, -4);
    ctx.lineTo(6, 9);
    ctx.lineTo(0, 15);
    ctx.lineTo(-7, 8);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(0, 15);
    ctx.moveTo(-10, -4);
    ctx.lineTo(9, -4);
    ctx.stroke();
    ctx.restore();
  }
}

export function draw23World(
  ctx: CanvasRenderingContext2D,
  render30: Renderer3D,
  sim: SimWorld,
  t: number,
  x: number,
  y: number,
  vw: number,
  vh: number,
): void {
  const inside = (a: number, b: number) => a > x - 150 && a < x + vw + 150 && b > y - 150 && b < y + vh + 150;
  for (const [i, p] of sim.portals.entries()) {
    if (!inside(p[0], p[1])) continue;
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.rotate(t * 0.001 * (i % 2 ? 1 : -1));
    ctx.strokeStyle = '#9f8aff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 25, 19, 0, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = '#78e5ef';
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
  for (const z of sim.traps) {
    if (!inside(z.x, z.y)) continue;
    drawEllipse(
      ctx,
      z.x,
      z.y,
      43,
      43,
      z.kind === 'lava' ? '#ff70373c' : z.kind === 'ice' ? '#92def344' : '#62a94455',
      z.kind === 'lava' ? '#ff9966' : z.kind === 'ice' ? '#b5eeff' : '#afd278',
    );
    ctx.fillStyle = '#fff8';
    ctx.font = '10px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(z.kind === 'lava' ? 'LAVA' : z.kind === 'ice' ? 'HIELO' : 'PLANTA', z.x, z.y + 3);
  }
  for (const key of ['eggs', 'chests'] as const) {
    for (const v of sim[key]) {
      if (!inside(v.x, v.y)) continue;
      const color = ['#8acb96', '#be91f8', '#f9d47a'][v.rarity];
      if (render30.on && render30.prop31(key === 'eggs' ? 'egg' : 'chest', v.x, v.y, ctx, t, color)) continue;
      ctx.save();
      ctx.translate(v.x, v.y + Math.sin(t * 0.004) * 2);
      if (key === 'eggs') {
        drawEllipse(ctx, 0, 0, 10, 14, color, color);
        drawEllipse(ctx, -3, -5, 3, 5, '#ffffff66');
      } else {
        ctx.fillStyle = '#70492f';
        ctx.fillRect(-12, -8, 24, 16);
        ctx.strokeStyle = color;
        ctx.strokeRect(-12, -8, 24, 16);
        ctx.fillStyle = color;
        ctx.fillRect(-3, -3, 6, 6);
      }
      ctx.restore();
    }
  }
  const k = sim.p[Mutations.APO];
  if (k?.attack && inside(k.attack.x, k.attack.y)) {
    drawEllipse(ctx, k.attack.x, k.attack.y, 130, 130, '#ef333322', '#ff8468');
    ctx.fillStyle = '#ffd4c4';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('IMPACTO ' + Math.ceil((k.attack.at - sim.tick) / 20) + 's', k.attack.x, k.attack.y);
  }
}

export function drawDomWorld(
  ctx: CanvasRenderingContext2D,
  render30: Renderer3D,
  sim: SimWorld,
  t: number,
  x: number,
  y: number,
  vw: number,
  vh: number,
): void {
  const d = sim.domination;
  if (!d) return;
  for (const c of d.creatures) {
    if (c.x < x - 40 || c.x > x + vw + 40 || c.y < y - 40 || c.y > y + vh + 40) continue;
    const col = ({ firefly: '#edffa3', plant: '#477c37', fish: '#62a9b1' } as Record<string, string>)[c.kind] || '#9d7445';
    if (render30.on && render30.prop31(c.kind, c.x, c.y, ctx, t, col, c.a)) continue;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.a);
    if (c.kind === 'firefly') {
      drawEllipse(ctx, 0, 0, 8, 8, '#eaff8033');
      drawEllipse(ctx, 0, 0, 3, 3, '#edffa3');
    } else if (c.kind === 'plant') {
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        drawEllipse(ctx, 9, 0, 10, 4, '#477c37', '#88ad48');
      }
      drawEllipse(ctx, 0, 0, 8, 6, '#9c424c');
    } else if (c.kind === 'fish') {
      drawEllipse(ctx, 0, 0, 12, 5, '#62a9b1', '#b1e8e4');
      ctx.fillStyle = '#427985';
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-17, 6);
      ctx.lineTo(-17, -6);
      ctx.fill();
    } else {
      drawEllipse(ctx, 0, 0, 10, 6, '#9d7445');
      for (let i = -1; i <= 1; i++) {
        ctx.strokeStyle = '#cc9b61';
        ctx.beginPath();
        ctx.moveTo(i * 5, -4);
        ctx.lineTo(i * 5 - 4, -10);
        ctx.moveTo(i * 5, 4);
        ctx.lineTo(i * 5 - 4, 10);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  const k = sim.p[Game.KING + '-titan'];
  if (k?.type === 'hydra') drawHydraWarnings25(ctx, k, sim.tick, t);
  if (k?.attack) {
    drawEllipse(ctx, k.attack.x, k.attack.y, 140, 140, '#e83e3822', '#ff9d77');
    ctx.fillStyle = '#ffcf9a';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('IMPACTO ' + Math.max(0, Math.ceil((k.attack.at - sim.tick) / 20)) + 's', k.attack.x, k.attack.y);
  }
}

export function drawArenaHUD(
  ctx: CanvasRenderingContext2D,
  opts: {
    w: number;
    h: number;
    arena: string;
    controlOpacity: number;
    controlTheme: ControlTheme;
    leftHand: boolean;
    boostActive: boolean;
    stickOffset: [number, number];
    stickEl: HTMLElement | null;
    boostEl: HTMLElement | null;
    attackVisible: boolean;
    local: boolean;
    markers41: [string, number, number, boolean][] | null;
    state: { p: Record<string, PlayerEntity>; f: FruitTuple[] };
    sim: SimWorld | null;
    event: GameEvent;
    id: string;
    controlRects39: Map<HTMLElement, { at: number; v: [number, number, number] }>;
  },
  p: PlayerEntity,
  t: number,
): void {
  const pal: Record<string, string> = {
    neon: '#70ffd6',
    jungle: '#a8dc71',
    lava: '#ffb16b',
    ice: '#a6e6ff',
    desert: '#e8c18a',
    swamp: '#b2dc6a',
  };
  const color = pal[opts.arena] || Mutations.maps.find((m) => m[0] === opts.arena)?.[4] || pal.neon;

  const circle = (
    x: number,
    y: number,
    r: number,
    fill: string | CanvasGradient | null,
    stroke?: string | null,
    lw = 1,
  ) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };

  const pos = (el: HTMLElement | null, fallback: [number, number, number]): [number, number, number] => {
    if (!el) return fallback;
    let c = opts.controlRects39.get(el);
    if (!c || t - c.at > 250) {
      const r = el.getBoundingClientRect();
      c = { at: t, v: [r.left + r.width / 2, r.top + r.height / 2, r.width / 2] };
      opts.controlRects39.set(el, c);
    }
    return c.v;
  };

  const [sx, sy, sr] = pos(opts.stickEl, [69, opts.h - 65, 49]);
  ctx.save();
  ctx.globalAlpha = opts.controlOpacity;
  circle(sx, sy, sr * 0.93, '#08141d88', color + '88', 1.5);
  circle(sx, sy, sr * 0.72, null, color + '44');
  if (opts.controlTheme === 'bio') {
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      ctx.save();
      ctx.translate(sx + Math.cos(a) * sr * 0.83, sy + Math.sin(a) * sr * 0.83);
      ctx.rotate(a + Math.PI / 2);
      drawEllipse(ctx, 0, 0, sr * 0.105, sr * 0.055, color + '66', color + '99');
      ctx.restore();
    }
  } else if (opts.controlTheme === 'tech') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.strokeStyle = color + '99';
      ctx.lineWidth = i % 2 ? 1 : 2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * sr * 0.76, sy + Math.sin(a) * sr * 0.76);
      ctx.lineTo(sx + Math.cos(a) * sr * 0.89, sy + Math.sin(a) * sr * 0.89);
      ctx.stroke();
    }
  }
  const kx = sx + opts.stickOffset[0];
  const ky = sy + opts.stickOffset[1];
  const gr = ctx.createRadialGradient(kx - 5, ky - 7, 1, kx, ky, sr * 0.35);
  gr.addColorStop(0, color);
  gr.addColorStop(1, '#102c32');
  circle(kx, ky, sr * 0.35, gr, color, 1.5);
  circle(kx, ky, sr * 0.2, null, '#ffffff66');

  const [bx, by, br] = pos(opts.boostEl, [opts.w - 61, opts.h - 57, 41]);
  circle(bx, by, br * 0.94, opts.boostActive ? '#805322bb' : '#111e27bb', color + '88', 1.5);
  const energy = Math.max(0, Math.min(1, (p.energy ?? 100) / 100));
  ctx.strokeStyle = '#ffcc72';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(bx, by, br * 0.83, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * energy);
  ctx.stroke();
  ctx.fillStyle = opts.boostActive ? '#fff2bc' : '#eac477';
  ctx.beginPath();
  ctx.moveTo(bx + 4, by - 24);
  ctx.lineTo(bx - 12, by - 1);
  ctx.lineTo(bx - 2, by - 1);
  ctx.lineTo(bx - 5, by + 11);
  ctx.lineTo(bx + 13, by - 9);
  ctx.lineTo(bx + 3, by - 9);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = 'bold 10px system-ui';
  ctx.fillText('TURBO', bx, by + 24);
  ctx.globalAlpha = 1;

  const size = Math.min(88, opts.h * 0.22);
  const mx = opts.leftHand ? 14 : opts.w - size - 14;
  const my = opts.h - size - (opts.attackVisible ? 156 : 112);
  ctx.fillStyle = '#07141cbb';
  ctx.fillRect(mx, my, size, size);
  ctx.strokeStyle = color + '77';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx, my, size, size);

  if (!opts.local && opts.markers41) {
    for (const [key, x, y, king] of opts.markers41) {
      circle(mx + (x / Game.W) * size, my + (y / Game.W) * size, key === opts.id ? 3 : king ? 4 : 1.4, key === opts.id ? color : king ? '#ffbd4b' : '#ffffff66');
    }
  } else {
    for (const q of Object.values(opts.state.p)) {
      const v = q.body[0];
      if (!v) continue;
      circle(mx + (v[0] / Game.W) * size, my + (v[1] / Game.W) * size, q.id === opts.id ? 3 : Game.isKing(q) ? 4 : 1.4, q.id === opts.id ? color : Game.isKing(q) ? '#ffbd4b' : '#ffffff66');
    }
  }
  if (opts.local && opts.sim?.legends) {
    for (const f of opts.state.f) {
      if (f[3] === 52) circle(mx + (f[0] / Game.W) * size, my + (f[1] / Game.W) * size, 1.5, '#dfadff');
    }
    for (const z of opts.sim.hazards) {
      circle(mx + (z.x / Game.W) * size, my + (z.y / Game.W) * size, 2, '#95d448');
    }
  }
  if (opts.event.kings73?.portal74) {
    const door = opts.event.kings73.portal74;
    circle(mx + (door.x / Game.W) * size, my + (door.y / Game.W) * size, 5, '#e1cbff');
  }
  if (opts.event.position && !opts.state.p[Game.KING]) {
    circle(mx + (opts.event.position[0] / Game.W) * size, my + (opts.event.position[1] / Game.W) * size, 4, '#ffbd4b');
  }
  ctx.restore();
}
