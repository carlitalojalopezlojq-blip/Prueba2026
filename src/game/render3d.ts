import { map33 } from './material';
import type { Appearance25, FruitSpec, FruitTuple, QualityLevel } from './types';

const TAU = Math.PI * 2;
const clamp = (v: number, l: number, h: number) => Math.max(l, Math.min(h, v));
const norm = (v: number[]) => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const rgb = (c?: string | null): [number, number, number] => {
  if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return [0.38, 0.65, 0.29];
  return [
    parseInt(c.slice(1, 3), 16) / 255,
    parseInt(c.slice(3, 5), 16) / 255,
    parseInt(c.slice(5, 7), 16) / 255,
  ];
};
const shade = (c: number[], n: number): [number, number, number] => [
  clamp(c[0] * n, 0, 1),
  clamp(c[1] * n, 0, 1),
  clamp(c[2] * n, 0, 1),
];
const mul = (c: number[], k: number): [number, number, number] => [
  clamp(c[0] * k, 0, 1),
  clamp(c[1] * k, 0, 1),
  clamp(c[2] * k, 0, 1),
];
const hash = (x: number, y: number, k = 0) => {
  let v =
    Math.imul(x + 1031, 374761393) ^
    Math.imul(y + 781, 668265263) ^
    Math.imul(k + 1, 1274126177);
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
};

export const palettes3d: Record<string, [string, string, string]> = {
  neon: ['#102832', '#24606a', '#62e7db'],
  jungle: ['#263b23', '#526739', '#9fa960'],
  lava: ['#302326', '#564044', '#ef6a31'],
  ice: ['#294c60', '#608fa6', '#b7e8f7'],
  desert: ['#755737', '#ac8658', '#e0ba80'],
  swamp: ['#253b28', '#526538', '#a3b456'],
  ocean: ['#164757', '#32768a', '#8ad3bf'],
  temple: ['#49392b', '#806346', '#d2af73'],
  alien: ['#312747', '#65518b', '#b7e17a'],
  haunted: ['#352d37', '#62505a', '#c65a71'],
  city: ['#354149', '#67767b', '#b9c6c8'],
  jurassic: ['#39472a', '#6c7943', '#d3c48b'],
};

interface MatrixInfo {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
  s: number;
  alpha: number;
}

interface VertexInput {
  p: number[];
  n: number[];
  uv: number[];
}

const fruitMesh37 = new Map<string, Float32Array>();
let fruitBuilder37: Renderer3D | null = null;
let fruitBytes71 = 0;
const fruitBudget71 = 8 * 1024 * 1024;
const identity37 = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const ctx37 = {
  getTransform: () => identity37,
  globalAlpha: 1,
} as unknown as CanvasRenderingContext2D;

export class Renderer3D {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | null = null;
  dead = false;
  ready = false;
  on = false;
  count = 0;
  buf = new Float32Array(13 * 65536);
  max = 330000;
  pixel = 1;
  w = 0;
  h = 0;
  quality: QualityLevel | string = 'medium';
  detail = 12;
  mobileArena37 = false;
  mobileTier37 = 0;
  performanceScale35 = 1;
  terrainCache35 = false;
  boss31: string | null = null;
  statusShown = false;
  retry41 = false;
  frames = 0;
  labels: (() => void)[] = [];
  perf35: { at: number; n: number; sum: number; slow: number; good: number; lastBoss: boolean } | null =
    null;
  perfStats37: { fps: number; slow: number; tier: number; scale: number; boss: boolean } | null = null;

  private program: WebGLProgram | null = null;
  private buffer: WebGLBuffer | null = null;
  private loc: number[] = [];
  private viewport: WebGLUniformLocation | null = null;
  private shadowPass: WebGLUniformLocation | null = null;
  private micro: WebGLTexture | null = null;
  private microReady = false;
  private microLoc: WebGLUniformLocation | null = null;
  private microFlag: WebGLUniformLocation | null = null;
  private mobileTierLoc: WebGLUniformLocation | null = null;
  private ringsBuffer35: Float64Array | null = null;
  private trigCache35 = new Map<number, [number, number][]>();

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.ready = false;
      this.dead = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.dead = false;
      this.gl = null;
    });
  }

  init(): boolean {
    if (this.dead) return false;
    if (this.gl) return this.ready;
    try {
      const g = (this.gl = this.canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
        depth: true,
      }));
      if (!g) throw Error('WebGL no disponible');
      const vs = `attribute vec3 p,n;attribute vec4 color;attribute vec3 tex;uniform vec2 viewport;uniform mediump float shadowPass;varying mediump vec3 N,T;varying mediump vec4 C;void main(){vec3 pos=p;if(shadowPass>.5){pos.xy+=max(pos.z,0.)*vec2(.55,.65);pos.z=0.;}gl_Position=vec4(pos.x/viewport.x*2.-1.,1.-pos.y/viewport.y*2.,clamp(.5-pos.z/300.,-.99,.99),1.);N=n;T=tex;C=color;}`;
      const fs = `precision mediump float;
uniform mediump float shadowPass;uniform sampler2D microMap;uniform float microReady;uniform float mobileTier;
varying mediump vec3 N,T;varying mediump vec4 C;
vec3 tone(vec3 x){return clamp(x*(1.18+.18*x)/(1.+.34*x),0.,1.);}
float noise(vec2 uv){return texture2D(microMap,uv).g;}
void main(){if(shadowPass>.5){gl_FragColor=vec4(.012,.019,.025,.31*C.a);return;}
vec3 n=normalize(N);vec2 uv=mod(T.xy,128.)*.17;vec3 texel=texture2D(microMap,uv).rgb;vec3 micro=mix(vec3(.58,.5,.5),texel,microReady);vec3 L=normalize(vec3(-.55,-.65,1.));vec3 H=normalize(L+vec3(0.,0.,1.));float rough=.55;vec3 albedo=C.rgb;float seam=1.;float emissive=0.;
if(T.z>.5&&T.z<1.5){float row=floor(T.x);vec2 cell=fract(vec2(T.x,T.y+mod(row,2.)*.5))-.5;float edge=pow(abs(cell.x)*1.85,1.55)+pow(abs(cell.y)*1.85,1.55);seam=1.-smoothstep(.76,1.06,edge);float dome=max(0.,1.-edge);vec2 q=uv*2.;float gx=0.;float gy=0.;if(mobileTier<1.5){gx=noise(q+vec2(.0039,0.))-noise(q-vec2(.0039,0.));gy=noise(q+vec2(0.,.0039))-noise(q-vec2(0.,.0039));}n=normalize(n+vec3(cell*.29*seam+vec2(gx,gy)*microReady*.42,0.));float pattern=.88+.14*sin(row*2.1+floor(T.y)*1.3);albedo*=mix(.32,1.04,seam)*(.82+.24*dome)*pattern*(.76+.49*micro.r);rough=clamp(.28+.40*micro.b+.22*(1.-seam),.24,.80);
}else if(T.z>1.5&&T.z<2.5){rough=.24;emissive=.30;}
else if(T.z>2.5){float m=floor(T.z+.1);float pat=1.;float speck=texture2D(microMap,uv*3.1).r;vec2 delta=vec2(noise(uv+vec2(.004,0.))-noise(uv-vec2(.004,0.)),noise(uv+vec2(0.,.004))-noise(uv-vec2(0.,.004)));n=normalize(n+vec3(delta*.7*microReady,0.));if(m<3.5||m>12.5&&m<13.5){vec2 g=abs(fract(T.xy*.25)-.5);pat=.80+.29*smoothstep(.44,.50,max(g.x,g.y));}else if(m>4.5&&m<5.5){float crack=1.-smoothstep(.025,.105,abs(sin(T.x*.46+sin(T.y*.31)*2.+micro.g*2.)));pat=.82+.16*micro.r;albedo+=vec3(.65,.13,.015)*crack;emissive=crack*.40;}else if(m>5.5&&m<6.5){pat=.86+.19*micro.g;rough=.32;}else if(m>6.5&&m<7.5){pat=.9+.17*sin(T.x*.7+sin(T.y*.17)*1.6);}else if(m>8.5&&m<9.5){pat=.86+.18*sin(T.x*.8+T.y*.6+micro.g*5.)*sin(T.y*.62);rough=.28;}else{pat=.80+.28*micro.g+.10*speck;}albedo*=pat*(.73+.48*micro.r+.13*speck);}
float dif=max(0.,dot(n,L));float spec=pow(max(0.,dot(n,H)),mix(64.,8.,rough));float rim=pow(1.-max(0.,n.z),2.5);vec3 ambient=vec3(.30,.34,.40);vec3 key=vec3(.98,.91,.79);vec3 base=albedo*(ambient+key*dif*.84)+vec3(.85,.94,1.)*spec*(1.-rough)*.36+albedo*rim*.16+albedo*emissive;gl_FragColor=vec4(tone(base),C.a);}`;

      const shader = (type: number, src: string) => {
        const s = g.createShader(type);
        if (!s) throw Error('Shader error');
        g.shaderSource(s, src);
        g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s) || 'Compile failed');
        return s;
      };
      const program = (this.program = g.createProgram()!);
      g.attachShader(program, shader(g.VERTEX_SHADER, vs));
      g.attachShader(program, shader(g.FRAGMENT_SHADER, fs));
      g.linkProgram(program);
      if (!g.getProgramParameter(program, g.LINK_STATUS)) {
        throw Error(g.getProgramInfoLog(program) || 'Link failed');
      }
      this.buffer = g.createBuffer();
      this.loc = ['p', 'n', 'color', 'tex'].map((a) => g.getAttribLocation(program, a));
      this.viewport = g.getUniformLocation(program, 'viewport');
      this.shadowPass = g.getUniformLocation(program, 'shadowPass');
      this.micro = g.createTexture();
      g.bindTexture(g.TEXTURE_2D, this.micro);
      const size = 512;
      const pixels = map33(size);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, size, size, 0, g.RGBA, g.UNSIGNED_BYTE, pixels);
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      this.microReady = true;
      this.microLoc = g.getUniformLocation(program, 'microMap');
      this.microFlag = g.getUniformLocation(program, 'microReady');
      this.mobileTierLoc = g.getUniformLocation(program, 'mobileTier');
      this.ready = true;
      return true;
    } catch {
      this.dead = true;
      this.ready = false;
      return false;
    }
  }

  begin(w: number, h: number, ratio: number, quality: QualityLevel | string): boolean {
    this.count = 0;
    this.labels = [];
    this.on = false;
    if (!this.init()) return false;
    const g = this.gl!;
    if (g.isContextLost()) return false;
    this.w = w;
    this.h = h;
    this.quality = quality;
    this.detail = quality === 'low' ? 8 : quality === 'high' ? 16 : 12;
    if (this.mobileArena37) {
      this.detail = Math.min(this.detail, [16, 12, 10, 8][this.mobileTier37 || 0]);
    }
    const factor =
      (this.performanceScale35 || 1) *
      Math.min(
        ratio || 1,
        quality === 'low' ? 1 : quality === 'high' ? 1.5 : 1.25,
        Math.sqrt((this.terrainCache35 ? 2400000 : 1100000) / Math.max(1, w * h)),
      );
    const W = Math.max(1, Math.round(w * factor));
    const H = Math.max(1, Math.round(h * factor));
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
    g.viewport(0, 0, W, H);
    this.on = true;
    return true;
  }

  transform(ctx: CanvasRenderingContext2D): MatrixInfo {
    const m = ctx.getTransform();
    return {
      a: m.a,
      b: m.b,
      c: m.c,
      d: m.d,
      e: m.e,
      f: m.f,
      s: Math.hypot(m.a, m.b),
      alpha: ctx.globalAlpha,
    };
  }

  vertex(v: VertexInput, col: number[], uv: number[], m: MatrixInfo): void {
    const i = this.count * 13;
    if (this.count >= this.max) return;
    if (i + 13 > this.buf.length) {
      const next = new Float32Array(Math.min(this.max * 13, this.buf.length * 2));
      next.set(this.buf);
      this.buf = next;
    }
    const { p, n } = v;
    const s = this.pixel || 1;
    const a = this.buf;
    a[i] = (p[0] * m.a + p[1] * m.c + m.e) / s;
    a[i + 1] = (p[0] * m.b + p[1] * m.d + m.f) / s;
    a[i + 2] = (p[2] * m.s) / s;
    a[i + 3] = n[0];
    a[i + 4] = n[1];
    a[i + 5] = n[2];
    a[i + 6] = col[0];
    a[i + 7] = col[1];
    a[i + 8] = col[2];
    a[i + 9] = m.alpha;
    a[i + 10] = uv[0];
    a[i + 11] = uv[1];
    a[i + 12] = uv[2];
    this.count++;
  }

  private rings35(n: number): Float64Array {
    if (!this.ringsBuffer35 || this.ringsBuffer35.length < n * 13) {
      this.ringsBuffer35 = new Float64Array(
        Math.max(n * 13, (this.ringsBuffer35?.length || 0) * 2, 4096),
      );
    }
    return this.ringsBuffer35;
  }

  reserve35(n: number): boolean {
    if (n > this.max - this.count) return false;
    const need = (this.count + n) * 13;
    if (need > this.buf.length) {
      const next = new Float32Array(Math.min(this.max * 13, Math.max(need, this.buf.length * 2)));
      next.set(this.buf);
      this.buf = next;
    }
    return true;
  }

  private ringVertex35(
    a: Float64Array,
    i: number,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    col: number[],
    u: number,
    v: number,
    mat: number,
    m: MatrixInfo,
  ) {
    const k = i * 13;
    const s = this.pixel || 1;
    a[k] = (x * m.a + y * m.c + m.e) / s;
    a[k + 1] = (x * m.b + y * m.d + m.f) / s;
    a[k + 2] = (z * m.s) / s;
    a[k + 3] = nx;
    a[k + 4] = ny;
    a[k + 5] = nz;
    a[k + 6] = col[0];
    a[k + 7] = col[1];
    a[k + 8] = col[2];
    a[k + 9] = m.alpha;
    a[k + 10] = u;
    a[k + 11] = v;
    a[k + 12] = mat;
  }

  private emitRings35(a: Float64Array, rows: number, sides: number) {
    const stride = sides + 1;
    const n = (rows - 1) * sides * 6;
    this.reserve35(Math.min(n, this.max - this.count));
    const dst = this.buf;
    let k = this.count * 13;
    const limit = this.max * 13;
    const put = (i: number) => {
      if (k >= limit) return;
      const j = i * 13;
      for (let q = 0; q < 13; q++) dst[k + q] = a[j + q];
      k += 13;
    };
    for (let i = 1; i < rows; i++) {
      for (let j = 0; j < sides; j++) {
        const v = (i - 1) * stride + j;
        const w = i * stride + j;
        put(v);
        put(w);
        put(w + 1);
        put(v);
        put(w + 1);
        put(v + 1);
      }
    }
    this.count = k / 13;
  }

  private trig35(sides: number): [number, number][] {
    let a = this.trigCache35.get(sides);
    if (!a) {
      a = Array.from({ length: sides + 1 }, (_, j) => {
        const t = (j / sides) * TAU;
        return [Math.cos(t), Math.sin(t)];
      });
      this.trigCache35.set(sides, a);
    }
    return a;
  }

  tube(
    pts: number[][],
    r: number,
    col: number[],
    m: MatrixInfo,
    offset: number,
    total: number,
  ): void {
    const sides = this.detail;
    const stride = sides + 1;
    const a = this.rings35(pts.length * stride);
    const trig = this.trig35(sides);
    const den = Math.max(3, r * 0.44);
    let dist = offset * 7;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy);
      if (i) dist += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      const nx = len ? -dy / len : 0;
      const ny = len ? dx / len : 1;
      const rr = r * (0.08 + 0.92 * clamp((total - 1 - i - offset) / Math.min(18, total), 0, 1));
      for (let j = 0; j <= sides; j++) {
        const cs = trig[j][0];
        const sn = trig[j][1];
        this.ringVertex35(
          a,
          i * stride + j,
          p[0] + nx * rr * cs,
          p[1] + ny * rr * cs,
          rr * (1 + sn),
          nx * cs,
          ny * cs,
          sn,
          col,
          dist / den,
          (j / sides) * 12,
          1,
          m,
        );
      }
    }
    this.emitRings35(a, pts.length, sides);
  }

  ell(
    center: number[],
    rx: number,
    ry: number,
    rz: number,
    angle: number,
    col: number[],
    mat: number,
    m: MatrixInfo,
    detail = 12,
  ): void {
    if (this.mobileArena37 && (this.mobileTier37 || 0) >= 2) detail = Math.min(detail, 8);
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const vertical = Math.max(5, Math.floor(detail / 2));
    const stride = detail + 1;
    const a = this.rings35((vertical + 1) * stride);
    const trig = this.trig35(detail);
    for (let i = 0; i <= vertical; i++) {
      const phi = -Math.PI / 2 + (i / vertical) * Math.PI;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      for (let j = 0; j <= detail; j++) {
        const xx = cp * trig[j][0];
        const yy = cp * trig[j][1];
        const zz = sp;
        let nx = xx / rx;
        let ny = yy / ry;
        let nz = zz / rz;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        this.ringVertex35(
          a,
          i * stride + j,
          center[0] + xx * rx * ca - yy * ry * sa,
          center[1] + xx * rx * sa + yy * ry * ca,
          center[2] + zz * rz,
          nx * ca - ny * sa,
          nx * sa + ny * ca,
          nz,
          col,
          (j / detail) * 12,
          (i / vertical) * 6,
          mat,
          m,
        );
      }
    }
    this.emitRings35(a, vertical + 1, detail);
  }

  cone(base: number[], tip: number[], r: number, col: number[], m: MatrixInfo): void {
    const axis = norm(tip.map((v, i) => v - base[i]));
    const u = norm(cross(axis, Math.abs(axis[2]) > 0.85 ? [0, 1, 0] : [0, 0, 1]));
    const v = cross(axis, u);
    const uv = [0, 0, 0];
    const trig = this.trig35(8);
    const rings = trig.map(([cs, sn]) => {
      const n = u.map((x, i) => x * cs + v[i] * sn);
      return {
        p: base.map((x, i) => x + n[i] * r),
        n: norm(n.map((x, i) => x + axis[i] * 0.25)),
        uv,
      };
    });
    for (let j = 0; j < 8; j++) {
      const a = rings[j];
      const b = rings[j + 1];
      const c = { p: tip, n: norm(a.n.map((x, i) => x + b.n[i] + axis[i] * 0.4)), uv };
      this.vertex(a, col, uv, m);
      this.vertex(b, col, uv, m);
      this.vertex(c, col, uv, m);
    }
  }

  tri31(a: number[], b: number[], c: number[], col: number[], m: MatrixInfo, mat = 0): void {
    const u = b.map((v, i) => v - a[i]);
    const v = c.map((w, i) => w - a[i]);
    const n = norm([
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]);
    for (const p of [a, b, c]) {
      const uv = [p[0] / 16, p[1] / 16, mat];
      this.vertex({ p, n, uv }, col, uv, m);
    }
  }

  prism31(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    col: number[],
    m: MatrixInfo,
    sides = 6,
    rot = 0,
    aspect = 1,
    top = 0.65,
    mat = 0,
  ): void {
    const A: number[][] = [];
    const B: number[][] = [];
    for (let i = 0; i < sides; i++) {
      const a = rot + (i * TAU) / sides;
      A.push([x + Math.cos(a) * r, y + Math.sin(a) * r * aspect, z]);
      B.push([x + Math.cos(a) * r * top, y + Math.sin(a) * r * aspect * top, z + h]);
    }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      this.tri31(A[i], A[j], B[j], col, m, mat);
      this.tri31(A[i], B[j], B[i], col, m, mat);
      this.tri31([x, y, z + h], B[i], B[j], mul(col, 1.12), m, mat);
    }
  }

  terrain31(
    type: string,
    x: number,
    y: number,
    w: number,
    h: number,
    ctx: CanvasRenderingContext2D,
    _t: number,
  ): boolean {
    if (!this.on) return false;
    const pal = palettes3d[type] || palettes3d.neon;
    const [base, mid, accent] = pal.map(rgb);
    const m = this.transform(ctx);
    const step = this.quality === 'low' ? 96 : 64;
    const ht = (i: number, j: number) => -8 + hash(i, j, 3) * 3;
    const sx = Math.floor(x / step);
    const sy = Math.floor(y / step);
    const ex = Math.ceil((x + w) / step);
    const ey = Math.ceil((y + h) / step);
    for (let i = sx; i < ex; i++) {
      for (let j = sy; j < ey; j++) {
        const a = [i * step, j * step, ht(i, j)];
        const b = [(i + 1) * step, j * step, ht(i + 1, j)];
        const c = [(i + 1) * step, (j + 1) * step, ht(i + 1, j + 1)];
        const d = [i * step, (j + 1) * step, ht(i, j + 1)];
        const col = mul(base, 0.84 + hash(i, j, 6) * 0.29);
        const mat = 3 + Math.max(0, Object.keys(palettes3d).indexOf(type));
        this.tri31(a, b, c, col, m, mat);
        this.tri31(a, c, d, col, m, mat);
      }
    }
    const spacing = this.quality === 'low' ? 155 : 105;
    for (let i = Math.floor(x / spacing) - 1; i <= Math.ceil((x + w) / spacing); i++) {
      for (let j = Math.floor(y / spacing) - 1; j <= Math.ceil((y + h) / spacing); j++) {
        if (this.count > (this.terrainCache35 ? 160000 : 45000)) return true;
        const k = hash(i, j, 17);
        const px = (i + 0.15 + 0.7 * hash(i, j, 4)) * spacing;
        const py = (j + 0.15 + 0.7 * hash(i, j, 5)) * spacing;
        const r = 7 + hash(i, j, 8) * 10;
        const a = k * TAU;
        if (px < 0 || py < 0 || px > 4000 || py > 4000 || px < x - 50 || px > x + w + 50 || py < y - 50 || py > y + h + 50) {
          continue;
        }
        if (type === 'neon') {
          this.prism31(px, py, -6, r, 2, mid, m, 6, a, 0.8, 0.95);
          this.prism31(px, py, -4, r * 0.37, 1.5, accent, m, 6, a, 1, 1, 2);
        } else if (type === 'lava') {
          this.prism31(px, py, -6, r, 2, mid, m, 6, a, 1, 0.9);
          this.prism31(px, py, -4, r * 0.48, 1.1, accent, m, 5, a, 0.45, 0.8, 2);
        } else if (type === 'ice' || type === 'alien') {
          for (let q = 0; q < 3; q++) {
            this.prism31(
              px + Math.cos(a + q * 2) * r * 0.5,
              py + Math.sin(a + q * 2) * r * 0.5,
              -6,
              r * 0.34,
              4 + q * 2,
              q === 1 ? accent : mid,
              m,
              5,
              a,
              1,
              0.08,
              0,
            );
          }
        } else if (type === 'temple' || type === 'city') {
          this.prism31(px, py, -6, r, 5, mid, m, 4, Math.PI / 4, 0.75, 0.88);
          this.prism31(px, py, -1, r * 0.7, 2, accent, m, 4, Math.PI / 4, 0.75, 0.9);
        } else if (type === 'desert') {
          this.ell([px, py, -4], r, r * 0.55, 3, a, mid, 0, m, 6);
          if (k > 0.55) this.prism31(px, py, -5, r * 0.2, 9, accent, m, 5, a, 1, 0.85);
        } else {
          this.ell([px, py, -4], r * 0.8, r * 0.56, 3, a, mid, 0, m, 6);
          for (let q = 0; q < 4; q++) {
            const ang = a + (q * TAU) / 4;
            this.ell(
              [px + Math.cos(ang) * r * 0.52, py + Math.sin(ang) * r * 0.52, -2],
              r * 0.65,
              r * 0.19,
              2.8,
              ang,
              mul(accent, 0.62 + q * 0.07),
              0,
              m,
              6,
            );
          }
          if (type === 'jurassic' || type === 'ocean') {
            this.cone([px, py, -4], [px + r * 0.2, py + r * 0.1, 7], r * 0.2, accent, m);
          }
        }
      }
    }
    return true;
  }

  private fruitBase31(
    f: FruitTuple,
    x: number,
    y: number,
    ctx: CanvasRenderingContext2D,
    t: number,
    spec: FruitSpec,
  ): boolean {
    if (!this.on || this.count > 65000) return false;
    const m = this.transform(ctx);
    const col = rgb(spec.color);
    const shape = spec.shape;
    const r = 7 + Math.min(8, Math.max(0, f[2])) * 0.48;
    const angle = (f[3] || 0) * 0.87;
    const z = r * 0.65 + Math.sin(t * 0.003 + x * 0.012) * 0.7;
    const detail = this.quality === 'low' ? 6 : 8;
    const E = (u: number, v: number, h: number, rx: number, ry: number, rz: number, c: number[] = col, a = angle, mat = 0) =>
      this.ell([x + u * r, y + v * r, z + h * r], r * rx, r * ry, r * rz, a, c, mat, m, detail);
    const leaf = (u: number, v: number) =>
      this.ell([x + u * r, y + v * r, z + r * 0.65], r * 0.55, r * 0.18, r * 0.1, angle + 0.6, [0.24, 0.62, 0.17], 0, m, 6);

    if (['gem', 'gold', 'electric', 'shield', 'poison'].includes(shape)) {
      this.prism31(x, y, z - r * 0.55, r * 0.9, r * 1.15, col, m, shape === 'shield' ? 6 : shape === 'electric' ? 4 : 5, angle + t * 0.0005, 1, 0.18, 2);
      this.prism31(x, y, z - r * 0.78, r * 0.56, r * 0.25, mul(col, 0.65), m, 6, angle, 1, 1);
      if (f[3] >= 54) this.prism31(x, y, z + r * 0.65, r * 0.29, r * 0.34, [0.94, 0.93, 0.72], m, 4, angle, 1, 0.05, 2);
    } else if (shape === 'cluster') {
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 5;
        E(i === 5 ? 0 : Math.cos(a) * 0.5, i === 5 ? 0 : Math.sin(a) * 0.5, i === 5 ? 0.45 : 0, 0.48, 0.48, 0.43, mul(col, 0.82 + i * 0.05));
      }
      leaf(0, -0.35);
    } else if (shape === 'pod') {
      for (let i = 0; i < 4; i++) E((i - 1.5) * 0.37, Math.sin(i * 0.9) * 0.35 - 0.1, 0, 0.48, 0.34, 0.38, col, angle + 0.4);
      leaf(0.45, -0.25);
    } else if (shape === 'slice') {
      this.prism31(x, y, z - r * 0.5, r, r * 0.65, mul(col, 0.75), m, 8, angle, 0.82, 0.95);
      this.prism31(x, y, z + r * 0.15, r * 0.81, r * 0.17, f[3] === 5 ? [0.94, 0.28, 0.38] : mul(col, 1.35), m, 8, angle, 0.82, 0.95);
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4;
        E(Math.cos(a) * 0.42, Math.sin(a) * 0.35, 0.35, 0.09, 0.055, 0.035, [0.16, 0.12, 0.08], a);
      }
    } else if (shape === 'star') {
      this.prism31(x, y, z - r * 0.4, r, r * 0.8, col, m, 5, angle, 1, 0.7);
      for (let i = 0; i < 5; i++) {
        const a = angle + (i * TAU) / 5;
        this.cone([x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48, z], [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, z], r * 0.29, col, m);
      }
    } else {
      const long = ['oval', 'lemon', 'pear', 'avocado', 'spike', 'dragon', 'hair'].includes(shape);
      E(0, 0, 0, long ? 1.1 : 0.84, long ? 0.65 : 0.82, 0.69, col, angle, ['rough', 'hair', 'spike', 'dragon'].includes(shape) ? 1 : 0);
      if (shape === 'pear' || shape === 'avocado') E(0.4, -0.12, 0.22, 0.6, 0.53, 0.48, col, angle);
      if (['rough', 'spike', 'hair', 'dragon', 'husk'].includes(shape)) {
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5;
          this.cone([x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, z + r * 0.35], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, z + r * 0.8], r * 0.12, shape === 'dragon' ? [0.38, 0.72, 0.25] : mul(col, 1.25), m);
        }
      }
      if (shape === 'crown') {
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5;
          this.cone([x + Math.cos(a) * r * 0.28, y + Math.sin(a) * r * 0.28, z + r * 0.6], [x + Math.cos(a) * r * 0.49, y + Math.sin(a) * r * 0.49, z + r * 0.98], r * 0.13, [0.35, 0.48, 0.13], m);
        }
      } else leaf(0.32, -0.32);
      if (f[3] === 6) {
        for (let i = 0; i < 4; i++) {
          this.cone([x, y, z + r * 0.55], [x + Math.cos(i * 1.6) * r * 0.8, y + Math.sin(i * 1.6) * r * 0.8, z + r * 1.35], r * 0.15, [0.28, 0.59, 0.17], m);
        }
      }
    }
    return true;
  }

  fruit31(
    f: FruitTuple,
    x: number,
    y: number,
    ctx: CanvasRenderingContext2D,
    t: number,
    spec: FruitSpec,
  ): boolean {
    if (
      !this.mobileArena37 ||
      !this.on ||
      this.count > 65000 ||
      !spec ||
      ['gem', 'gold', 'electric', 'shield', 'poison', 'slice', 'star'].includes(spec.shape)
    ) {
      return this.fruitBase31(f, x, y, ctx, t, spec);
    }
    const key = [f[3], spec.shape, spec.color, this.quality].join('|');
    let mesh = fruitMesh37.get(key);
    if (!mesh) {
      const r = fruitBuilder37 || (fruitBuilder37 = new Renderer3D());
      r.count = 0;
      r.on = true;
      r.pixel = 1;
      r.quality = this.quality;
      r.fruitBase31([0, 0, 0, f[3]], 0, 0, ctx37, 0, spec);
      mesh = r.buf.slice(0, r.count * 13);
      while (fruitMesh37.size && (fruitBytes71 + mesh.byteLength > fruitBudget71 || fruitMesh37.size >= 192)) {
        const oldest = fruitMesh37.keys().next().value;
        if (oldest === undefined) break;
        fruitBytes71 -= fruitMesh37.get(oldest)!.byteLength;
        fruitMesh37.delete(oldest);
      }
      if (mesh.byteLength <= fruitBudget71) {
        fruitMesh37.set(key, mesh);
        fruitBytes71 += mesh.byteLength;
      }
    }
    const n = mesh.length / 13;
    if (!this.reserve35(n)) return false;
    const m = this.transform(ctx);
    const s = this.pixel || 1;
    const scale = (7 + Math.min(8, Math.max(0, f[2])) * 0.48) / 7;
    const bob = Math.sin(t * 0.003 + x * 0.012) * 0.7;
    const dst = this.buf;
    let k = this.count * 13;
    const a = m.a / s;
    const b = m.b / s;
    const c = m.c / s;
    const d = m.d / s;
    const e = (x * m.a + y * m.c + m.e) / s;
    const f0 = (x * m.b + y * m.d + m.f) / s;
    const z = m.s / s;
    for (let j = 0; j < mesh.length; j += 13, k += 13) {
      const px = mesh[j] * scale;
      const py = mesh[j + 1] * scale;
      dst[k] = px * a + py * c + e;
      dst[k + 1] = px * b + py * d + f0;
      dst[k + 2] = (mesh[j + 2] * scale + bob) * z;
      dst[k + 3] = mesh[j + 3];
      dst[k + 4] = mesh[j + 4];
      dst[k + 5] = mesh[j + 5];
      dst[k + 6] = mesh[j + 6];
      dst[k + 7] = mesh[j + 7];
      dst[k + 8] = mesh[j + 8];
      dst[k + 9] = m.alpha;
      dst[k + 10] = mesh[j + 10];
      dst[k + 11] = mesh[j + 11];
      dst[k + 12] = mesh[j + 12];
    }
    this.count += n;
    return true;
  }

  prop31(
    kind: string,
    x: number,
    y: number,
    ctx: CanvasRenderingContext2D,
    t: number,
    color?: string,
    angle = 0,
  ): boolean {
    if (!this.on || this.count > 75000) return false;
    const m = this.transform(ctx);
    const c = rgb(color || '#90c96b');
    const P = (u: number, v: number, z: number) => [
      x + u * Math.cos(angle) - v * Math.sin(angle),
      y + u * Math.sin(angle) + v * Math.cos(angle),
      z,
    ];
    const E = (u: number, v: number, z: number, rx: number, ry: number, rz: number, col: number[] = c, mat = 0) =>
      this.ell(P(u, v, z), rx, ry, rz, angle, col, mat, m, 8);
    const C = (a: number[], b: number[], r: number, col: number[] = c) => this.cone(P(a[0], a[1], a[2]), P(b[0], b[1], b[2]), r, col, m);
    if (kind === 'egg') E(0, 0, 10 + Math.sin(t * 0.004) * 2, 10, 13, 12, c, 1);
    else if (kind === 'chest') {
      this.prism31(x, y, 0, 15, 8, [0.39, 0.23, 0.13], m, 4, Math.PI / 4, 0.72, 1);
      E(0, 0, 8, 12, 8, 5, [0.52, 0.34, 0.15]);
      this.prism31(x, y, 12, 5, 1.4, c, m, 4, Math.PI / 4, 1, 1, 2);
    } else if (kind === 'power') this.prism31(x, y, 3, 12, 11, c, m, 6, t * 0.001, 1, 0.45, 2);
    else if (kind === 'firefly') {
      E(0, 0, 8 + Math.sin(t * 0.01) * 2, 3, 3, 3, c, 2);
      E(0, 4, 8, 4, 2, 1, [0.66, 0.72, 0.45]);
      E(0, -4, 8, 4, 2, 1, [0.66, 0.72, 0.45]);
    } else if (kind === 'plant') {
      for (let i = 0; i < 6; i++) {
        const a = angle + (i * TAU) / 6;
        this.ell([x + Math.cos(a) * 9, y + Math.sin(a) * 9, 3], 10, 4, 3, a, c, 1, m, 8);
      }
      E(0, 0, 6, 8, 6, 5, [0.55, 0.18, 0.23]);
    } else if (kind === 'fish') {
      E(0, 0, 6, 12, 5, 5, c, 1);
      C([-7, 0, 6], [-18, -6, 6], 2, c);
      C([-7, 0, 6], [-18, 6, 6], 2, c);
      E(7, -2, 10, 1.5, 1.5, 1, [0.08, 0.1, 0.12]);
    } else if (kind === 'scorpion') {
      E(0, 0, 5, 9, 6, 5, c, 1);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) C([-5 + j * 5, side * 4, 4], [-7 + j * 5, side * 11, 1], 1.2, c);
      }
      C([-7, 0, 6], [-13, 0, 11], 3, c);
      C([-13, 0, 11], [-10, 0, 16], 2, c);
      for (const side of [-1, 1]) C([6, side * 3, 4], [12, side * 8, 5], 2, c);
    } else return false;
    return true;
  }

  head(
    x: number,
    y: number,
    a: number,
    r: number,
    king: boolean,
    color: string,
    eat: boolean,
    t: number,
    cosmetic: Appearance25 | null,
    ctx: CanvasRenderingContext2D,
  ): boolean {
    if (!this.on || this.count > this.max - 20000) return false;
    const m = this.transform(ctx);
    const c = rgb(color);
    const P = (u: number, v: number, z: number) => [
      x + r * (u * Math.cos(a) - v * Math.sin(a)),
      y + r * (u * Math.sin(a) + v * Math.cos(a)),
      r * z,
    ];
    const E = (u: number, v: number, z: number, rx: number, ry: number, rz: number, col: number[], mat = 0, ang = a, detail = 12) =>
      this.ell(P(u, v, z), r * rx, r * ry, r * rz, ang, col, mat, m, detail);
    const detail = this.detail;
    E(-0.12, 0, 1.1, 1.16, 0.97, 0.87, c, 1, a, detail);
    E(0.65, 0, 0.95, 0.87, 0.66, 0.63, shade(c, 0.86), 1, a, detail);
    const mouth = king || eat;
    const jaw = mouth ? 0.15 + 0.1 * Math.sin(t / 130) : 0.05;
    E(1.05, 0, 0.78 - jaw, 0.47, 0.54, 0.16 + jaw, [0.09, 0.023, 0.035], 0, a, 10);
    E(0.96, 0, 0.48 - jaw, 0.57, 0.55, 0.19, shade(c, 0.64), 1, a, 10);
    for (const side of [-1, 1]) {
      const ey = side * 0.6;
      E(0.24, ey, 1.51, 0.35, 0.31, 0.25, shade(c, 0.48), 1, a, 10);
      const blink = !king && Math.sin(t / 730 + x * 0.016) > 0.993;
      E(
        0.32,
        ey,
        1.68,
        0.23,
        0.21,
        blink ? 0.025 : 0.16,
        king ? [1, 0.31, 0.07] : rgb(cosmetic?.eye || '#d9b76a'),
        2,
        a,
        10,
      );
      if (!blink) {
        E(0.35, ey, 1.8, 0.055, 0.145, 0.043, [0.018, 0.012, 0.01], 0, a, 8);
        E(0.25, ey - 0.045, 1.83, 0.048, 0.044, 0.025, [1, 0.96, 0.82], 2, a, 6);
      }
      E(1.2, side * 0.24, 1.35, 0.08, 0.05, 0.022, [0.07, 0.09, 0.06], 0, a, 6);
      if (king || (cosmetic?.horn && cosmetic.horn !== 'none')) {
        const horn = king
          ? shade(c, 0.65)
          : cosmetic?.horn === 'crystal'
            ? [0.55, 0.85, 1]
            : [0.85, 0.77, 0.57];
        for (let k = 0; k < (king ? 3 : 1); k++) {
          const u = -0.68 + k * 0.36;
          this.cone(
            P(u, side * 0.76, 1.27),
            P(u - 0.63, side * (1.36 + k * 0.11), 1.75 + k * 0.1),
            r * 0.22,
            horn,
            m,
          );
        }
      }
      if (mouth) {
        for (let k = 0; k < (king ? 3 : 1); k++) {
          const u = 0.81 + k * 0.17;
          this.cone(P(u, side * 0.4, 1.02), P(u + 0.1, side * 0.26, 0.68 - jaw), r * 0.09, [0.98, 0.87, 0.66], m);
        }
      }
    }
    if (king) {
      for (let k = 0; k < 3; k++) {
        this.cone(P(-0.9 + k * 0.34, 0, 1.75), P(-1.2 + k * 0.36, 0, 2.4 + 0.2 * (k % 2)), r * 0.24, shade(c, 0.8), m);
      }
    } else if (!eat && t % 2200 < 210) {
      this.cone(P(1.28, 0, 0.8), P(1.93, 0, 0.73), r * 0.065, [0.84, 0.2, 0.35], m);
    }

    if (king && this.boss31 && this.count <= this.max - 5000) {
      const type = this.boss31;
      const C = (b: [number, number, number], e: [number, number, number], size: number, col: number[]) =>
        this.cone(P(b[0], b[1], b[2]), P(e[0], e[1], e[2]), r * size, col, m);
      const bossColors: Record<string, number[]> = {
        gold: [0.95, 0.72, 0.22],
        fire: [1, 0.35, 0.12],
        ice: [0.57, 0.91, 1],
        venom: [0.54, 0.92, 0.18],
        shadow: [0.46, 0.29, 0.68],
        electric: [0.32, 0.74, 1],
        ancient: [0.85, 0.79, 0.65],
        apocalypse: [0.86, 0.2, 0.12],
        leviathan: [0.16, 0.65, 0.83],
        hydra: [0.58, 0.8, 0.32],
        cosmic: [0.72, 0.45, 1],
        thanatos: [0.87, 0.83, 0.74],
      };
      const accent = bossColors[type] || c;
      for (const side of [-1, 1]) {
        if (type === 'leviathan') {
          for (let i = 0; i < 4; i++) {
            C([-0.45 - i * 0.15, side * 0.65, 1.3], [-1.5 - i * 0.22, side * (1.8 - i * 0.12), 1.6 + i * 0.11], 0.22, accent);
          }
        } else if (type === 'thanatos' || type === 'ancient') {
          for (let i = 0; i < 4; i++) {
            C([0.25 - i * 0.3, side * 0.7, 1.1], [0.1 - i * 0.37, side * 1.4, 1.45], 0.17, accent);
          }
        } else if (type === 'gold') {
          for (let i = 0; i < 3; i++) {
            C([-0.65 + i * 0.3, side * 0.58, 1.65], [-0.85 + i * 0.3, side * 0.83, 2.55 - (i % 2) * 0.3], 0.19, accent);
          }
        } else {
          const n = type === 'apocalypse' ? 5 : type === 'hydra' ? 2 : 3;
          for (let i = 0; i < n; i++) {
            C([-0.8 + i * 0.22, side * 0.68, 1.45], [-1.25 + i * 0.12, side * (1.3 + i * 0.19), 2.15 + (i % 2) * 0.5], 0.16, accent);
          }
        }
      }
      if (type === 'cosmic' || type === 'electric' || type === 'venom') {
        this.ell(P(-0.55, 0, 2.1), r * 0.24, r * 0.24, r * 0.28, a, accent, 2, m, 8);
      }
    }
    return true;
  }

  worm(
    pts: number[][],
    a: number,
    color: string,
    r: number,
    king: boolean,
    eat: boolean,
    boost: boolean,
    offset: number,
    total: number,
    cosmetic: Appearance25 | null,
    ctx: CanvasRenderingContext2D,
    t: number,
  ): boolean {
    if (!this.on || pts.length < 2) return false;
    const budget = (pts.length - 1) * this.detail * 6 + 20000;
    if (this.count + budget > this.max) return false;
    const m = this.transform(ctx);
    const c = rgb(color);
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = r * 1.95;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i) ctx.lineTo(p[0] + r * 0.22, p[1] + r * 0.3);
      else ctx.moveTo(p[0] + r * 0.22, p[1] + r * 0.3);
    }
    ctx.stroke();
    ctx.restore();
    this.tube(pts, r, c, m, offset, total);
    if (king) {
      for (let i = 3; i < pts.length - 1; i += Math.max(3, Math.round(r / 6))) {
        const p = pts[i];
        const q = pts[i - 1];
        const dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
        for (const side of [-1, 1]) {
          const nx = -Math.sin(dir) * side;
          const ny = Math.cos(dir) * side;
          this.cone(
            [p[0] + nx * r * 0.67, p[1] + ny * r * 0.67, r * 1.35],
            [p[0] + nx * r * 1.28 - Math.cos(dir) * r * 0.6, p[1] + ny * r * 1.28 - Math.sin(dir) * r * 0.6, r * 1.65],
            r * 0.23,
            shade(c, 0.65),
            m,
          );
        }
      }
    }
    if (boost) {
      ctx.save();
      ctx.fillStyle = '#ffce70';
      for (let i = 4; i < pts.length; i += 7) {
        const p = pts[i];
        ctx.fillRect(p[0] + Math.sin(i + t / 85) * r * 1.4, p[1] + Math.cos(i + t / 85) * r * 1.4, 2.5, 2.5);
      }
      ctx.restore();
    }
    if (offset === 0) this.head(pts[0][0], pts[0][1], a, r * 1.08, king, color, eat, t, cosmetic, ctx);
    return true;
  }

  flush(ctx: CanvasRenderingContext2D, shadows = true): void {
    if (!this.on) return;
    this.on = false;
    const g = this.gl;
    if (!this.ready || !g || g.isContextLost()) return;
    g.clearColor(0, 0, 0, 0);
    g.clearDepth(1);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    g.enable(g.BLEND);
    g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.useProgram(this.program);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, this.micro);
    g.uniform1i(this.microLoc, 0);
    g.uniform1f(this.microFlag, this.microReady ? 1 : 0);
    g.uniform1f(this.mobileTierLoc, this.mobileArena37 ? this.mobileTier37 || 0 : 0);
    g.bindBuffer(g.ARRAY_BUFFER, this.buffer);
    g.bufferData(g.ARRAY_BUFFER, this.buf.subarray(0, this.count * 13), g.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      const l = this.loc[i];
      g.enableVertexAttribArray(l);
      g.vertexAttribPointer(l, [3, 3, 4, 3][i], g.FLOAT, false, 52, [0, 12, 24, 40][i]);
    }
    g.uniform2f(this.viewport, this.w, this.h);
    if (shadows && this.quality !== 'low' && (!this.mobileArena37 || (this.mobileTier37 || 0) < 2)) {
      g.uniform1f(this.shadowPass, 1);
      g.depthFunc(g.LESS);
      g.drawArrays(g.TRIANGLES, 0, this.count);
      g.clear(g.DEPTH_BUFFER_BIT);
      g.depthFunc(g.LEQUAL);
    }
    g.uniform1f(this.shadowPass, 0);
    g.drawArrays(g.TRIANGLES, 0, this.count);
    ctx.save();
    ctx.setTransform(this.pixel, 0, 0, this.pixel, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(this.canvas, 0, 0, this.w, this.h);
    ctx.restore();
    this.frames = (this.frames || 0) + 1;
  }

  galleryMesh(t: number, orbit: number, counts: number[], focus = -1): void {
    const m = this.transform(ctx37);
    const w = this.w;
    const h = this.h;
    const angle = orbit;
    const co = Math.cos(angle);
    const si = Math.sin(angle);
    const oldVertex = this.vertex.bind(this);
    const target = focus < 0 ? 0 : (focus - 1) * 117;
    const cam = [target + Math.sin(angle) * 340, -Math.cos(angle) * 340, 120];
    const f = Math.min(w * 0.72, h * 1.35) * (focus < 0 ? 1 : 1.3);
    const c = (r: number, g: number, b: number) => [r, g, b];

    this.vertex = (v: VertexInput, col: number[], uv: number[], matM: MatrixInfo) => {
      const x = v.p[0];
      const y = v.p[1];
      const z = v.p[2];
      const xx = (x - cam[0]) * co + (y - cam[1]) * si;
      const depth = Math.max(40, -(x - cam[0]) * si + (y - cam[1]) * co);
      const n = v.n;
      oldVertex(
        {
          p: [w / 2 + (xx * f) / depth, h * 0.26 + ((cam[2] - z) * f) / depth, 175 - depth * 0.22],
          n: [n[0] * co + n[1] * si, -n[2], n[0] * si - n[1] * co],
          uv,
        },
        col,
        uv,
        matM,
      );
    };

    const tri = (a: number[], b: number[], d: number[], col: number[], mat = 0) =>
      this.tri31(a, b, d, col, m, mat);
    const quad = (a: number[], b: number[], d: number[], e: number[], col: number[], mat = 0) => {
      tri(a, b, d, col, mat);
      tri(a, d, e, col, mat);
    };
    const box = (x: number, y: number, z: number, rx: number, ry: number, rz: number, col: number[]) => {
      const a = [x - rx, y - ry, z];
      const b = [x + rx, y - ry, z];
      const d = [x + rx, y + ry, z];
      const e = [x - rx, y + ry, z];
      const A = [a[0], a[1], z + rz];
      const B = [b[0], b[1], z + rz];
      const D = [d[0], d[1], z + rz];
      const E = [e[0], e[1], z + rz];
      quad(A, B, D, E, col, 3);
      quad(a, b, B, A, col);
      quad(b, d, D, B, col);
      quad(d, e, E, D, col);
      quad(e, a, A, E, col);
    };

    try {
      for (let x = -240; x < 240; x += 40) {
        for (let y = -160; y < 240; y += 40) {
          quad(
            [x, y, 0],
            [x + 40, y, 0],
            [x + 40, y + 40, 0],
            [x, y + 40, 0],
            ((x + y) / 40) % 2 === 0 ? c(0.12, 0.2, 0.22) : c(0.16, 0.24, 0.25),
            3,
          );
        }
      }
      quad([-240, 240, 0], [240, 240, 0], [240, 240, 230], [-240, 240, 230], c(0.1, 0.17, 0.19), 3);
      quad([-240, -80, 0], [-240, 240, 0], [-240, 240, 230], [-240, -80, 230], c(0.08, 0.14, 0.16), 3);
      quad([240, 240, 0], [240, -80, 0], [240, -80, 230], [240, 240, 230], c(0.08, 0.14, 0.16), 3);
      for (const x of [-210, -105, 0, 105, 210]) {
        box(x, 225, 0, 6, 8, 220, c(0.24, 0.31, 0.3));
        box(x, 215, 150, 3, 4, 38, c(0.8, 0.64, 0.28));
      }
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 117;
        const y = 75;
        const metal =
          counts[i] > 0
            ? [c(0.82, 0.58, 0.22), c(0.27, 0.7, 0.44), c(0.34, 0.59, 0.86)][i]
            : c(0.29, 0.34, 0.34);
        box(x, y, 0, 43, 34, 32, c(0.19, 0.25, 0.26));
        box(x, y, 32, 47, 38, 5, c(0.39, 0.44, 0.38));
        box(x, y - 32, 10, 25, 2, 13, counts[i] > 0 ? c(0.66, 0.47, 0.19) : c(0.3, 0.33, 0.35));
        box(x, y, 0, 46, 37, 5, c(0.31, 0.38, 0.36));
        for (const side of [-1, 1]) {
          box(x + side * 39, y, 7, 2, 32, 23, c(0.29, 0.34, 0.31));
        }
        this.prism31(x, y, 37, 22, 7, metal, m, 16, 0, 0.8, 0.78);
        this.prism31(x, y, 44, 5, 25, metal, m, 12, 0, 1, 0.8);
        const rings = [
          [68, 7],
          [76, 13],
          [88, 21],
          [100, 25],
          [105, 25],
          [105, 21],
          [98, 19],
          [86, 10],
          [80, 3],
        ];
        for (let j = 1; j < rings.length; j++) {
          for (let k = 0; k < 40; k++) {
            const p = (q: number, n: number) => [
              x + Math.cos((n * TAU) / 40) * rings[q][1],
              y + Math.sin((n * TAU) / 40) * rings[q][1],
              rings[q][0],
            ];
            quad(p(j - 1, k), p(j - 1, k + 1), p(j, k + 1), p(j, k), metal);
          }
        }
        for (const side of [-1, 1]) {
          const handle = (k: number, j: number) => {
            const a = (k * Math.PI) / 24;
            const b = (j * TAU) / 10;
            const xx = x + side * (22 + Math.sin(a) * 12);
            const zz = 99 - Math.cos(a) * 14;
            return [
              xx + side * Math.sin(a) * Math.cos(b) * 2.7,
              y + Math.sin(b) * 2.7,
              zz - Math.cos(a) * Math.cos(b) * 2.7,
            ];
          };
          for (let k = 0; k < 24; k++) {
            for (let j = 0; j < 10; j++) {
              quad(handle(k, j), handle(k + 1, j), handle(k + 1, j + 1), handle(k, j + 1), metal);
            }
          }
        }
        if (counts[i]) {
          for (let k = 0; k < 5; k++) {
            const aa = (k * TAU) / 5 + t * 0.00035;
            this.ell(
              [x + Math.cos(aa) * 31, y + Math.sin(aa) * 31, 118 + Math.sin(t * 0.003 + k) * 4],
              1.6,
              1.6,
              1.6,
              0,
              metal,
              2,
              m,
              6,
            );
          }
          const a = t * 0.001 + i;
          this.ell([x + Math.sin(a) * 7, y + Math.cos(a) * 7, 120 + Math.sin(a * 2) * 3], 3, 3, 5, 0, metal, 2, m, 6);
        }
      }
    } finally {
      this.vertex = oldVertex;
    }
  }
}
