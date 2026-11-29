import http from 'node:http';
import crypto from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import express from 'express';
import { WebSocketServer, type WebSocket } from 'ws';

const require = createRequire(import.meta.url);

const G = require('./shared/engine');
const Cloud44 = require('./cloud44');
const O53 = require('./origin53');
const P56 = require('./practice56');
const B57 = require('./verification57');
const Loadout = require('./loadout58');
const U70 = require('./universe70');
const E86 = require('./evolution86');
const Health88 = require('./health88');
const K73 = require('./kings73');
const X74 = require('./expedition74');
const F80 = require('./forbidden80');
const Voice52 = require('./voice52');
const M60 = require('./modes60');
const Net71 = require('./network71');
const Social = require('./social42');
const Advanced = require('./advanced42');
const W43 = require('./world43');
const T50 = require('./tournament50');
const Competitive45 = require('./competitive45');

type AnyRecord = Record<string, any>;

interface GameSocket extends WebSocket {
  isAlive?: boolean;
  fast87?: boolean;
  viewport41?: [number, number];
  evoAt86?: number;
}

const health88 = new Health88();
const LEGACY74 = process.env.EVO_LEGACY_MODES === '1';
const MAX_ROOMS = 4;
const MAX_PLAYERS = 10;
const PORT = Number(process.env.PORT) || 3000;

const rooms = new Map<string, AnyRecord>();
const sessions = new Map<string, AnyRecord>();
const limits = new Map<string, { n: number; t: number }>();

const A =
  process.env.EVO_CLOUD_ACCOUNTS === '0'
    ? null
    : Cloud44.connect(process.env.DATABASE_URL);
const CLOUD = !!A;
if (A) {
  A.init().then((ok: boolean) =>
    console.log(ok ? 'PostgreSQL listo' : 'PostgreSQL no disponible; invitados activos'),
  );
}

const pending73 = new Map<string, AnyRecord>();
const pending44 = new Map<string, AnyRecord>();
const pending50 = new Map<string, AnyRecord>();
let authInFlight50 = 0;

function send(ws: WebSocket | undefined, data: unknown): void {
  if (ws && ws.readyState === 1 && ws.bufferedAmount < 200000) {
    ws.send(JSON.stringify(data));
  }
}

function queue73(a: AnyRecord, r: AnyRecord, id: string): void {
  if (!A) return;
  pending73.set(a.id, { a, r, id, busy: false, next: 0 });
  flush73();
}

function flush73(): void {
  if (!A) return;
  for (const [key, v] of pending73) {
    if (v.busy || Date.now() < v.next) continue;
    v.busy = true;
    A.award73(v.a)
      .then(() => {
        pending73.delete(key);
        const ws = v.r.clients.get(v.id);
        if (ws) send(ws, { reward73: v.a.label });
      })
      .catch(() => {
        v.busy = false;
        v.next = Date.now() + 10000;
      });
  }
}

function flush50(): void {
  if (!A) return;
  for (const [key, v] of pending50) {
    if (v.busy || Date.now() < v.next) continue;
    v.busy = true;
    A.award50(v.args)
      .then((status: string) => {
        pending50.delete(key);
        const ws = v.room.clients.get(v.id);
        if (ws) send(ws, { tournamentAward: status });
      })
      .catch(() => {
        v.busy = false;
        v.next = Date.now() + 10000;
      });
  }
}

function tournamentFinish50(r: AnyRecord): void {
  const result = T50.outcome(r);
  if (!result) return;
  if (!result.eligible || !A || pending50.size >= 1000) {
    const ws = r.clients.get(result.id);
    if (ws) send(ws, { tournamentAward: 'ineligible' });
    return;
  }
  pending50.set(result.args[0], { ...result, room: r, busy: false, next: 0 });
  const ws = r.clients.get(result.id);
  if (ws) send(ws, { tournamentAward: 'pending' });
  flush50();
}

function flush44(): void {
  if (!A) return;
  for (const [key, item] of pending44) {
    if (item.busy || item.next > Date.now()) continue;
    item.busy = true;
    A.record(...item.args)
      .then(() => pending44.delete(key))
      .catch(() => {
        item.busy = false;
        item.next = Date.now() + 10000;
      });
  }
}

const capacity = M60.capacity;

function basicFruit42(s: AnyRecord): void {
  if (!s.online42) {
    for (let i = 0; i < s.f.length; i++) {
      if (s.f[i][3] >= 54) {
        s.f[i] = G.fruit(s.f[i][0], s.f[i][1], null, Math.floor(Math.random() * 49));
      }
    }
  }
}

function makeRoom(code: string, mode: string, pub = false, arena = 'neon'): AnyRecord {
  const s = pub && P56.competitive(mode) ? P56.create(mode) : G.world(mode);
  s.f.length = 600;
  s.betaFruitTarget = 600;
  if (pub && ['survival', 'invasion'].includes(mode) && arena !== 'neon') {
    Advanced.init(s, { arena, difficulty: 'normal', bots: 3 });
  }
  K73.init(s);
  basicFruit42(s);
  const r = { s, clients: new Map(), members: new Map(), code, pub, arena70: arena };
  rooms.set(code, r);
  return r;
}

function newCode(): string {
  let code: string;
  do {
    code = crypto.randomBytes(4).toString('hex').toUpperCase();
  } while (rooms.has(code));
  return code;
}

function bots(r: AnyRecord): void {
  const s = r.s;
  if (['duel', 'royale', 'teams', ...M60.modes].includes(s.mode) || s.kings73) return;
  for (let i = 0; i < (r.settings?.bots ?? 5); i++) {
    const id = 'bot' + i;
    const q = s.p[id] || G.spawn(s, id, 'Bot ' + (i + 1));
    const h = q.body[0];
    if (h[0] < 150 || h[1] < 150 || h[0] > G.W - 150 || h[1] > G.W - 150) {
      q.t = Math.atan2(G.W / 2 - h[1], G.W / 2 - h[0]);
    } else if ((s.tick + i) % 18 === 0) {
      G.botSteer(s, q);
    }
  }
}

function lobbySend(r: AnyRecord): void {
  Social.broadcast(r, send);
}

function startLobby(r: AnyRecord, checkpoint86?: AnyRecord): void {
  if (r.expedition74) {
    r.activeParty86 = r.members.size;
    r.end74 = false;
    r.pause74 = false;
  }
  const s = G.world(r.settings.mode);
  s.f.length = 600;
  s.betaFruitTarget = 600;
  s.started = true;
  if (r.settings.advanced && ['survival', 'invasion'].includes(s.mode)) {
    Advanced.init(s, r.settings);
  } else {
    s.bossSpeed42 =
      ({ easy: 0.85, normal: 1, hard: 1.13, nightmare: 1.24 } as AnyRecord)[
        r.settings.difficulty
      ];
  }
  K73.init(s, r.expedition74 ? r.activeParty86 : undefined);
  if (r.expedition74) {
    s.expedition80 = true;
    s.kings73.expedition74.nightmare80 = !!r.nightmare80;
    s.kings73.expedition74.ruby80 = F80.eventActive();
    s.kings73.expedition74.chest80 = {
      x: 300 + Math.random() * 3400,
      y: 300 + Math.random() * 3400,
    };
  }
  if (checkpoint86) {
    const e = s.kings73.expedition74;
    e.world = checkpoint86.world;
    e.nightmare80 = checkpoint86.nightmare;
    e.ruby80 = false;
    s.tick = checkpoint86.elapsed;
    s.kings73.until = s.tick + 100;
    s.kings73.wave = e.world;
    r.settings.arena = r.arena70 = X74.current(s.kings73).arena;
    r.nightmare80 = e.nightmare80;
  }
  basicFruit42(s);
  r.s = s;
  r.waiting = false;
  r.winnerSent50 = 0;
  if (r.isTournament50) {
    s.nextKing = Number.MAX_SAFE_INTEGER;
    T50.start(r);
  }
  for (const [id, mem] of r.members) {
    Advanced.equip(s, G.spawn(s, id, mem.name, mem.skin), r.isTournament50 ? {} : mem);
    if (r.expedition74) {
      X74.position(s, s.p[id], [...r.members.keys()].indexOf(id));
      E86.init(s.p[id]);
      mem.evo86 = s.p[id].evo86;
      if (checkpoint86) {
        E86.restore(s.p[id], checkpoint86);
        if (checkpoint86.fallen) {
          s.fallenEver80 ??= {};
          s.fallenEver80[id] = true;
        }
      }
    }
    Object.assign(mem, {
      best: s.p[id].m,
      start: s.tick,
      saved: false,
      watching: false,
      ledger43: W43.empty(),
      cursor43: null,
      id43: id,
      life44: crypto.randomUUID(),
      credited44: null,
    });
  }
  for (const ws of r.clients.values()) {
    send(ws, {
      lobbyStart: true,
      voiceAllowed52: !r.isTournament50,
      mode: s.mode,
      arena: r.settings.arena,
      advanced42: !!s.online42,
    });
  }
  if ([...r.members.values()].some((mem) => O53.isFounder(mem.account))) {
    for (const ws of r.clients.values()) send(ws, { founderEntry53: true });
  }
}

function kickLobby(r: AnyRecord, id: string): void {
  const ws = r.clients.get(id);
  r.clients.delete(id);
  r.members.delete(id);
  for (const [t, v] of sessions) {
    if (v.room === r && v.id === id) sessions.delete(t);
  }
  delete r.s.p[id];
  if (ws) {
    send(ws, { error: 'El anfitrión te retiró de la sala.' });
    ws.close();
  }
}

const blocks = T50.blocks;

function viewport41(v: unknown): [number, number] | null {
  return Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)
    ? [Math.max(600, Math.min(1600, v[0] / 2 + 300)), Math.max(400, Math.min(1100, v[1] / 2 + 300))]
    : null;
}

function view(
  q: AnyRecord,
  bs: AnyRecord[],
  h: [number, number],
  tick: number,
  range: [number, number] = [1600, 1100],
): AnyRecord | null {
  const parts: [number, number[][]][] = [];
  for (const k of bs) {
    if (k.x1 < h[0] - range[0] || k.x0 > h[0] + range[0] || k.y1 < h[1] - range[1] || k.y0 > h[1] + range[1]) {
      continue;
    }
    const last = parts[parts.length - 1];
    if (last && last[0] + last[1].length >= k.i) {
      const skip = last[0] + last[1].length - k.i;
      last[1].push(...k.part.slice(skip));
    } else {
      parts.push([k.i, k.part.slice()]);
    }
  }
  if (!parts.length) return null;
  return {
    id: q.id,
    life: q.life,
    name: q.name,
    c: q.c,
    a: Math.round(q.a * 1000) / 1000,
    m: Math.round(q.m * 100) / 100,
    b: q.b,
    type: q.type,
    energy: q.energy,
    lastFruit: q.lastFruit,
    shield: q.shieldUntil > tick,
    mutation: q.mutation || null,
    team: q.team,
    teleport43: q.teleport43,
    hp: q.hp,
    maxHp: q.maxHp,
    head: q.body[0],
    total: q.body.length,
    parts,
  };
}

function save(r: AnyRecord, id: string, win = false): void {
  const mem = r.members.get(id);
  if (!mem || mem.saved || r.waiting || r.s.practice56) return;
  mem.saved = true;
  if (!A || !mem.account) return;
  W43.ledger(mem, r.s, r.s.p[id]);
  const reward = Cloud44.rewardDelta(mem.credited44, mem.ledger43);
  if (r.s.tick - mem.start >= 300 || win) {
    reward.coins += Math.min(
      500,
      Math.floor(Math.max(0, r.s.tick - mem.start) / 400) + Math.floor(mem.best / 20) + (win ? 30 : 0),
    );
  }
  mem.credited44 = mem.ledger43 ? structuredClone(mem.ledger43) : null;
  const key = mem.life44 || (mem.life44 = crypto.randomUUID());
  if (pending44.size >= 1000) {
    console.warn('Cola de recompensas llena');
    return;
  }
  pending44.set(key, {
    args: [key, mem.account, mem.best, Math.floor((r.s.tick - mem.start) / 20), r.s.mode, win, reward],
    busy: false,
    next: 0,
  });
  flush44();
}

async function startServer(): Promise<void> {
  const app = express();
  const server = http.createServer(app);

  app.get('/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      game: 'EVOLUTION SBN 2027',
      version: '8.9.1',
      ok: true,
      rooms: rooms.size,
      maxPlayers: MAX_PLAYERS,
      cloud: !!A?.ready,
      database: CLOUD,
      performance: health88.report(),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const viteMod = await import('vite');
    const vite = await viteMod.createServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const wss = new WebSocketServer({ server, maxPayload: 2048, perMessageDeflate: false });

  wss.on('connection', (ws: GameSocket, req) => {
    if (wss.clients.size > 96) {
      ws.close(1013, 'Servidor ocupado');
      return;
    }
    req.socket.setNoDelay?.(true);
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    let room: AnyRecord | null = null;
    let id: string = crypto.randomUUID();
    let token: string | null = null;
    let busy = false;
    let windowStart = Date.now();
    let messages = 0;
    const ip = req.socket.remoteAddress || 'unknown';

    ws.on('error', () => {});
    ws.on('message', async (raw) => {
      try {
        if (Date.now() - windowStart > 1000) {
          windowStart = Date.now();
          messages = 0;
        }
        if (++messages > 80) return ws.close(1008, 'Rate limit');
        const m = JSON.parse(String(raw));
        if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.type !== 'string' || m.type.length > 32) {
          return;
        }
        if (room && room.clients.get(id) !== ws) return;

        if (!room && m.type === 'account') {
          if (!CLOUD) {
            return send(ws, {
              account: true,
              error: 'Cuentas en la nube no disponibles en este entorno. Juega como invitado o configura DATABASE_URL.',
            });
          }
          if (busy) return;
          busy = true;
          const rateKey = m.action === 'friends82' ? ip + ':friends82' : ip;
          let rate = limits.get(rateKey) || { n: 0, t: Date.now() };
          if (Date.now() - rate.t > 60000) rate = { n: 0, t: Date.now() };
          limits.set(rateKey, rate);
          if (++rate.n > (m.action === 'friends82' ? 120 : 30)) {
            busy = false;
            send(ws, { account: true, error: 'Demasiadas solicitudes. Intenta más tarde.' });
            return;
          }
          if (authInFlight50 >= 4) {
            busy = false;
            return send(ws, { account: true, error: 'Servicio ocupado. Intenta nuevamente.' });
          }
          authInFlight50++;
          try {
            const res = await A.request(m, rooms);
            if (res.blockChanged52) {
              const u = await A.user(m.token);
              if (u) {
                for (const r of rooms.values()) {
                  for (const mem of r.members.values()) {
                    if (mem.account?.name === u.name) mem.account.blocks52 = u.blocks52;
                  }
                }
              }
            }
            if (res.badgeChanged57) {
              const target = res.badgePlayer57;
              for (const r of rooms.values()) {
                for (const mem of r.members.values()) {
                  if (mem.account?.public_id51 === target.id) {
                    mem.account.badge_verified57 = target.badge57 === 'V';
                    if (r.waiting && r.social) Social.broadcast(r, send);
                  }
                }
              }
            }
            if (res.announcement60) {
              for (const r of rooms.values()) {
                for (const conn of r.clients.values()) send(conn, { announcement60: res.announcement60 });
              }
            }
            if (res.suspended60) {
              for (const r of rooms.values()) {
                for (const [pid, mem] of r.members) {
                  if (mem.account?.name === res.suspended60) {
                    const conn = r.clients.get(pid);
                    if (conn) {
                      send(conn, { error: 'Cuenta suspendida temporalmente' });
                      conn.close(1008, 'Cuenta suspendida');
                    }
                    for (const [key, rec] of sessions) {
                      if (rec.room === r && rec.id === pid) sessions.delete(key);
                    }
                  }
                }
              }
            }
            send(ws, { account: true, ...res });
          } catch (e: any) {
            if (!(e instanceof Cloud44.UserError)) {
              console.warn('Cuentas: ' + (/^[0-9A-Z]{5}$/.test(String(e.code)) ? e.code : 'ERROR'));
            }
            send(ws, {
              account: true,
              error:
                e instanceof Cloud44.UserError
                  ? e.message
                  : 'Servicio de cuentas temporalmente no disponible',
            });
          } finally {
            busy = false;
            authInFlight50--;
          }
          return;
        }

        if (room && room.clients.get(id) === ws && Voice52.handle(room, id, ws, m, send)) return;

        if (m.type === 'join' || m.type === 'input' || m.type === 'resume') {
          if (m.net87 === true) ws.fast87 = true;
          const v = viewport41(m.viewport);
          if (v) ws.viewport41 = v;
        }

        if (m.type === 'ping' && Number.isFinite(m.t)) return send(ws, { pong: m.t });

        if (!room && m.type === 'resume') {
          const rec = sessions.get(String(m.token || ''));
          if (!rec || rec.until < Date.now() || !rec.room.members.has(rec.id)) {
            send(ws, { error: 'No se pudo recuperar la partida' });
            return ws.close();
          }
          room = rec.room;
          id = rec.id;
          token = rec.token;
          rec.until = Infinity;
          const old = room!.clients.get(id);
          room!.clients.set(id, ws);
          if (old && old !== ws) old.close();
          send(ws, {
            id,
            code: room!.code,
            mode: room!.s.mode,
            token,
            resumed: true,
            ...(room!.expedition74 ? { partyPaused74: !!room!.pause74 } : {}),
            ...P56.status(room),
            voiceAllowed52: !room!.isTournament50,
            waiting: !!room!.waiting,
            arena: room!.settings?.arena || room!.arena70,
            advanced42: !!room!.s.online42,
          });
          if (room!.waiting) lobbySend(room!);
          return;
        }

        if (!room && m.type === 'join') {
          if (busy) return;
          let account: AnyRecord | null = null;
          if (CLOUD && m.account) {
            if (authInFlight50 >= 4) return send(ws, { error: 'Servicio ocupado. Intenta nuevamente.' });
            busy = true;
            authInFlight50++;
            try {
              if (!(await A.init())) throw Error();
              account = await A.user(m.account);
              if (!account) {
                send(ws, { error: 'Sesión de cuenta vencida. Inicia sesión nuevamente.' });
                return ws.close();
              }
            } catch {
              send(ws, { error: 'Cuenta no disponible. Puedes jugar como invitado.' });
              return ws.close();
            } finally {
              busy = false;
              authInFlight50--;
            }
            if (ws.readyState !== 1 || room) return;
          }

          let code = String(m.code || '').toUpperCase();
          const mode =
            G.modes.includes(m.mode) && !['hardcore', 'explore', 'custom', 'infinite'].includes(m.mode)
              ? m.mode
              : 'survival';
          const intent = m.intent || 'legacy';
          let r: AnyRecord | undefined;
          const fail = (error: string) => {
            send(ws, { error });
            ws.close();
          };

          if (m.expedition74 === true) {
            if ((intent === 'create' || intent === 'quick') && ![1, 2, 4].includes(m.party74)) {
              return fail('Elige solitario (1), dúo (2) o escuadra (4).');
            }
            const n = X74.partySize(m.party74);
            if (m.lobby !== true) return fail('Actualiza a 7.4 para jugar la expedición.');
            if (intent === 'create' || intent === 'quick') {
              if (intent === 'quick' && n !== 1) {
                r = [...rooms.values()].find(
                  (v) =>
                    v.expedition74 &&
                    v.pub &&
                    v.waiting &&
                    v.settings.party74 === n &&
                    !!v.nightmare80 === (m.nightmare80 === true) &&
                    v.members.size < n,
                );
              }
              if (!r) {
                if (rooms.size >= MAX_ROOMS) return fail('Servidor beta lleno');
                r = makeRoom(newCode(), 'invasion', intent === 'quick' && n !== 1, X74.worlds[0].arena);
                Social.init(r, { mode: 'invasion', arena: X74.worlds[0].arena, bots: 0 });
                X74.configure(r, n);
                r.nightmare80 = m.nightmare80 === true;
              }
            } else {
              if (!/^[A-Z0-9]{4,12}$/.test(code)) return fail('Código inválido');
              r = rooms.get(code);
              if (!r?.expedition74) return fail('Sala de expedición no encontrada.');
              if (r.settings.party74 === 1) return fail('Esta expedición es individual.');
            }
          } else if (!LEGACY74) {
            return fail('Actualiza el juego a v7.4. Solo están disponibles expediciones en solitario, dúo y escuadra.');
          } else if (intent === 'quick') {
            const arena70 = Social.maps.includes(m.arena) ? m.arena : 'neon';
            r = [...rooms.values()].find(
              (v) =>
                v.pub &&
                v.arena70 === arena70 &&
                v.s.mode === mode &&
                !v.s.winner &&
                v.members.size < capacity(mode) &&
                (!['duel', 'royale', ...M60.modes].includes(mode) || !v.s.started),
            );
            if (!r) {
              if (rooms.size >= MAX_ROOMS) return fail('Servidor beta lleno');
              r = makeRoom(newCode(), mode, true, arena70);
            }
          } else if (intent === 'create') {
            if (M60.modes.includes(mode)) return fail('Este modo nuevo está disponible en partida rápida.');
            if (rooms.size >= MAX_ROOMS) return fail('Servidor beta lleno');
            if (m.tournament === true && (!account || m.lobby !== true)) {
              return fail('Inicia sesión para crear un torneo.');
            }
            r = makeRoom(newCode(), m.tournament === true ? 'royale' : mode);
            if (m.lobby === true) {
              Social.init(
                r,
                m.tournament === true
                  ? { arena: m.arena, mode: 'royale', bots: 0, difficulty: 'normal', advanced: false }
                  : { arena: m.arena, mode },
              );
            }
            if (m.tournament === true) r.isTournament50 = true;
          } else {
            if (!/^[A-Z0-9]{4,12}$/.test(code)) return fail('Código inválido');
            r = rooms.get(code);
            if (!r) return fail('Sala no encontrada. Revisa el código.');
          }

          if (r.isTournament50 && !account) return fail('Torneo: inicia sesión para participar.');
          if (r.social && !r.waiting) return fail('La partida ya comenzó. Solicita una revancha al anfitrión.');
          if (r.waiting && m.lobby !== true) return fail('Actualiza a v4.2 para entrar a esta sala.');
          if (
            (!r.waiting && r.s.winner) ||
            r.members.size >= (r.expedition74 ? r.settings.party74 : capacity(r.settings?.mode || r.s.mode)) ||
            (!r.waiting && ['duel', 'royale', ...M60.modes].includes(r.s.mode) && r.s.started)
          ) {
            return fail('Sala llena o finalizada');
          }

          code = r.code;
          room = r;
          r.clients.set(id, ws);
          if (account && [...r.members.values()].some((v) => v.account?.name === account!.name)) {
            send(ws, { error: 'Cuenta ya presente en esta sala' });
            r.clients.delete(id);
            room = null;
            return ws.close();
          }
          const name = O53.isFounder(account)
            ? O53.DISPLAY
            : account?.name || O53.guest(Social.clean(m.name, 20)) || 'Jugador';
          const skin = Competitive45.skinFor(account, m.skin);
          r.members.set(id, {
            name,
            skin,
            account,
            cosmetics70: U70.cosmetics(account).equipped70,
            best: 24,
            start: r.s.tick,
            saved: false,
            ready: false,
            species: m.species,
            element73: K73.element(m.element73),
            role80: F80.role(m.role80),
            mutation: Loadout.selection(m.mutation, r.isTournament50),
            id43: id,
            life44: crypto.randomUUID(),
            credited44: null,
          });
          if (!r.waiting) Advanced.equip(r.s, G.spawn(r.s, id, name, skin), r.members.get(id));
          if (!r.waiting && !r.s.practice56 && r.clients.size >= 2) r.s.started = true;
          token = crypto.randomBytes(24).toString('hex');
          sessions.set(token, { room, id, token, until: Infinity });
          send(ws, {
            id,
            code,
            mode: r.s.mode,
            token,
            ...P56.status(r),
            voiceAllowed52: !r.isTournament50,
            waiting: !!r.waiting,
            arena: r.settings?.arena || r.arena70,
            advanced42: !!r.s.online42,
          });
          if (r.waiting) lobbySend(r);
          else if (O53.isFounder(account)) {
            for (const conn of r.clients.values()) send(conn, { founderEntry53: true });
          }
        } else if (room && m.type === 'loadCheckpoint86') {
          const r = room;
          const mem = r.members.get(id);
          if (
            !A ||
            !mem?.account ||
            !r.waiting ||
            r.settings.party74 !== 1 ||
            Social.host(r) !== id ||
            !X74.canStart(r) ||
            r.checkpointBusy86
          ) {
            return send(ws, { lobbyError: 'Inicia sesión, elige solitario y marca Listo antes de recuperar.' });
          }
          r.checkpointBusy86 = true;
          try {
            const c = await A.take86(mem.account.name);
            if (!c) return send(ws, { lobbyError: 'No hay una expedición guardada' });
            if (r.clients.get(id) !== ws || !r.waiting) {
              await A.save86(mem.account.name, c);
              return;
            }
            startLobby(r, c);
          } catch {
            send(ws, { lobbyError: 'No se pudo recuperar el guardado' });
          } finally {
            r.checkpointBusy86 = false;
          }
        } else if (room && m.type === 'saveCheckpoint86') {
          const r = room;
          const mem = r.members.get(id);
          const c = E86.checkpoint(r, id);
          if (!A || !mem?.account || !c || r.waiting || r.checkpointBusy86 || r.clients.get(id) !== ws) {
            return send(ws, {
              notice86: 'Guardado solo con cuenta, en solitario y después de vencer un mundo (1–9).',
            });
          }
          r.checkpointBusy86 = true;
          try {
            await A.save86(mem.account.name, c);
            save(r, id);
            r.clients.delete(id);
            r.members.delete(id);
            if (token) sessions.delete(token);
            rooms.delete(r.code);
            send(ws, { checkpointSaved86: true });
            ws.close();
          } catch {
            send(ws, { notice86: 'No se pudo guardar. Tu partida sigue activa.' });
          } finally {
            r.checkpointBusy86 = false;
          }
        } else if (room && m.type.startsWith('lobby')) {
          if (room.social && !room.checkpointBusy86) {
            if (m.type === 'lobbyRematch' && !room.waiting && room.s.winner && Social.host(room) === id) {
              room.waiting = true;
              for (const mem of room.members.values()) mem.ready = false;
              for (const conn of room.clients.values()) send(conn, { lobbyReset: true });
              lobbySend(room);
            } else {
              Social.handle(
                room,
                id,
                m,
                send,
                () => startLobby(room!),
                (target: string) => kickLobby(room!, target),
              );
            }
          }
        } else if (room && m.type === 'leave') {
          if (room.isTournament50) T50.observe(room);
          save(room, id);
          room.clients.delete(id);
          room.members.delete(id);
          if (token) sessions.delete(token);
          delete room.s.p[id];
          delete room.s.deaths[id];
          G.finish(room.s);
          if (room.waiting) lobbySend(room);
          if (!room.clients.size && ![...sessions.values()].some((x) => x.room === room)) {
            rooms.delete(room.code);
          }
          return ws.close();
        } else if (room && m.type === 'spectate') {
          const mem = room.members.get(id);
          if (mem && !room.s.p[id]) mem.watching = !!m.on;
        } else if (room && m.type === 'revive') {
          const mem = room.members.get(id);
          if (!mem || room.s.p[id] || !G.canRevive(room.s)) {
            send(ws, { reviveError: 'No puedes resucitar en este modo o momento' });
            return;
          }
          save(room, id);
          const p = G.revive(room.s, id, mem.name, mem.skin);
          if (!p) return;
          Advanced.equip(room.s, p, mem);
          Object.assign(mem, {
            best: 24,
            start: room.s.tick,
            saved: false,
            watching: false,
            cursor43: null,
            life44: crypto.randomUUID(),
          });
          send(ws, { revived: true, a: p.a });
        } else if (room && m.type === 'rescue80' && !room.waiting && room.clients.get(id) === ws) {
          const x = F80.rescue(room, id, G);
          if (x) {
            const mem = room.members.get(x.target);
            Advanced.equip(room.s, x.q, mem);
            E86.init(x.q);
            if (mem.evo86) {
              Object.assign(x.q.evo86, {
                unlocked: mem.evo86.unlocked,
                spent: mem.evo86.spent,
                fruit: mem.evo86.fruit,
                materials: mem.evo86.materials,
                cooldown: mem.evo86.cooldown,
              });
            }
            mem.evo86 = x.q.evo86;
            Object.assign(mem, {
              best: x.q.m,
              start: room.s.tick,
              saved: false,
              watching: false,
              cursor43: null,
              life44: crypto.randomUUID(),
            });
            send(room.clients.get(x.target), { revived: true, a: x.q.a });
            const a = room.members.get(id)?.account;
            if (a) {
              queue73(
                { id: crypto.randomUUID(), name: a.name, xp: 0, coins: 0, kind: 'rescue80', label: 'Compañero rescatado' },
                room,
                id,
              );
            }
          }
        } else if (
          room &&
          m.type === 'evo86' &&
          room.expedition74 &&
          !room.waiting &&
          !room.checkpointBusy86 &&
          !room.pause74 &&
          !room.end74 &&
          room.clients.size === room.activeParty86 &&
          room.clients.get(id) === ws
        ) {
          const p = room.s.p[id];
          if (!p || Date.now() - (ws.evoAt86 || 0) < 250) return;
          ws.evoAt86 = Date.now();
          const msg = E86.act(room.s, p, m);
          if (msg) send(ws, { notice86: msg });
        } else if (
          room &&
          m.type === 'attack73' &&
          !room.waiting &&
          (!room.expedition74 ||
            (room.clients.size === room.activeParty86 && room.members.size === room.activeParty86)) &&
          room.clients.get(id) === ws
        ) {
          K73.hit(room, id, send, queue73);
        } else if (room && m.type === 'power' && !room.waiting && room.s.online42 && !room.s.kings73) {
          Advanced.use(room.s, room.s.p[id]);
        } else if (room && !room.waiting && room.clients.get(id) === ws && m.type === 'input') {
          const p = room.s.p[id];
          if (p && Number.isFinite(m.a)) {
            p.inputAt50 = Date.now();
            p.t = Math.atan2(Math.sin(m.a), Math.cos(m.a));
            p.b = m.b === true;
          }
        }
      } catch {
        // Ignore malformed packets
      }
    });

    ws.on('close', () => {
      if (room && room.clients.get(id) === ws) {
        room.clients.delete(id);
        if (room.s.p[id]) room.s.p[id].b = false;
        if (room.waiting) lobbySend(room);
        const rec = token ? sessions.get(token) : null;
        if (rec) rec.until = Date.now() + 30000;
        else {
          save(room, id);
          room.members.delete(id);
          delete room.s.p[id];
          delete room.s.deaths[id];
          G.finish(room.s);
        }
      }
    });
  });

  let stepCost87 = 0;
  let stepAt87: number | null = null;

  setInterval(() => {
    const began87 = performance.now();
    const fast87 = stepCost87 < 22 && (stepAt87 === null || began87 - stepAt87 < 80) && wss.clients.size <= 4;
    stepAt87 = began87;

    if (pending73.size) flush73();
    if (pending44.size) flush44();
    if (pending50.size) flush50();

    for (const [k, v] of limits) {
      if (Date.now() - v.t > 60000) limits.delete(k);
    }

    for (const [t, rec] of sessions) {
      if (rec.until < Date.now()) {
        sessions.delete(t);
        save(rec.room, rec.id);
        rec.room.members.delete(rec.id);
        delete rec.room.s.p[rec.id];
        delete rec.room.s.deaths[rec.id];
        G.finish(rec.room.s);
        if (rec.room.waiting) lobbySend(rec.room);
        if (!rec.room.clients.size && ![...sessions.values()].some((x) => x.room === rec.room)) {
          rooms.delete(rec.room.code);
        }
      }
    }

    for (const r of rooms.values()) {
      if (r.waiting || r.checkpointBusy86) continue;
      if (r.expedition74 && (r.clients.size !== r.activeParty86 || r.members.size !== r.activeParty86)) {
        if (r.members.size < r.activeParty86) {
          if (!r.end74) {
            r.end74 = true;
            for (const ws of r.clients.values()) {
              send(ws, { error: 'Expedición finalizada: un compañero abandonó. Los premios guardados se conservan.' });
            }
          }
          continue;
        }
        if (!r.pause74) {
          r.pause74 = true;
          for (const ws of r.clients.values()) {
            send(ws, { notice73: 'Expedición en pausa · esperando reconexión del equipo', partyPaused74: true });
          }
        }
        continue;
      }

      if (r.pause74) {
        r.pause74 = false;
        for (const ws of r.clients.values()) {
          send(ws, { notice73: 'Equipo reconectado · continúa la expedición', partyPaused74: false });
        }
      }

      if (
        P56.begin(r, (mode: string) => {
          const s = G.world(mode);
          s.f.length = 600;
          s.betaFruitTarget = 600;
          basicFruit42(s);
          return s;
        })
      ) {
        for (const mem of r.members.values()) mem.life44 = crypto.randomUUID();
        for (const ws of r.clients.values()) send(ws, { matchStart56: true, ...P56.status(r) });
      }

      const s = r.s;
      if (s.practice56) {
        P56.step(r);
        basicFruit42(s);
      } else if (!['duel', 'royale'].includes(s.mode) || s.started) {
        bots(r);
        for (const p of Object.values(s.p) as AnyRecord[]) {
          if (p.inputAt50 && Date.now() - p.inputAt50 > 1200) p.b = false;
        }
        K73.before(r);
        if (r.expedition74) E86.tick(s);
        Loadout.tick(s);
        Advanced.tick(s);
        const before53 = new Map((Object.values(s.p) as AnyRecord[]).map((p) => [p.id, p]));
        G.step(s);
        K73.tick(r, send, queue73);
        M60.tick(s);
        for (const [mid, mem] of r.members) {
          if (s.p[mid]) mem.team60 = s.p[mid].team;
        }
        const feed53 = O53.eliminations(r, before53);
        if (feed53.length) {
          for (const conn of r.clients.values()) send(conn, { eliminations53: feed53 });
        }
        basicFruit42(s);
      }

      if (!s.practice56) {
        for (const [id, mem] of r.members) {
          const p = s.p[id];
          if (p) mem.best = Math.max(mem.best, p.m);
          W43.ledger(mem, s, p);
          if (!p || s.winner) save(r, id, M60.won(s, id, mem));
        }
      }

      if (r.isTournament50) {
        T50.observe(r);
        if (s.winner) tournamentFinish50(r);
      }

      if (s.winner) {
        const now = Date.now();
        if (r.winnerSent50 && now - r.winnerSent50 < 500) continue;
        r.winnerSent50 = now;
        for (const [id, ws] of r.clients) {
          send(ws, {
            ledger43: s.world43 ? r.members.get(id)?.ledger43 : undefined,
            winner:
              s.winner?.team60 != null
                ? { ...s.winner, id: M60.won(s, id, r.members.get(id) || {}) ? id : null }
                : s.winner,
            rematch: !!r.social && Social.host(r) === id,
          });
        }
        continue;
      }

      const due87 = Array.from(r.clients as Map<string, GameSocket>).filter(([, ws]) =>
        Net71.snapshotDue87(ws, s.tick, fast87 && performance.now() - began87 < 22),
      );
      if (!due87.length) continue;

      const ps = Object.values(s.p) as AnyRecord[];
      const rank = ps
        .filter((q) => !G.isKing(q))
        .sort((a, b) => b.m - a.m)
        .slice(0, 10)
        .map((q) => [q.name, Math.floor(q.m), B57.role(r.members.get(q.id)?.account)]);
      const event = {
        ...G.info(s),
        ...Advanced.event(s),
        ...P56.status(r),
        ...M60.event(s),
        ...K73.event(s),
        tournament50: !!r.isTournament50,
        ...(s.practice56 ? { seconds: 0 } : {}),
      };
      const packed = ps.map((q) => [
        q,
        blocks(q),
        {
          ...Advanced.extra(q, s),
          ...K73.extra(r, q),
          ...E86.publicState(q, s),
          form73: r.members.get(q.id)?.account?.skin45?.startsWith('king73_')
            ? r.members.get(q.id).account.skin45
            : null,
          rewardSkin73: !!r.members.get(q.id)?.account?.skin45?.startsWith('egg73_'),
          ...(O53.isFounder(r.members.get(q.id)?.account) ? { founder53: true } : {}),
          ...B57.identity(r.members.get(q.id)?.account),
          cosmetics70: r.members.get(q.id)?.cosmetics70,
        },
      ]);
      const fruitView71 = Net71.fruitView(s.f);
      const markerList = ps.map((q) => [q.id, Math.round(q.body[0][0]), Math.round(q.body[0][1]), G.isKing(q)]);
      const roster = [...r.members.values()].map((m) => m.name);
      const roster81 = [...r.members.values()].map((m) => ({ name: m.name, ...B57.identity(m.account) }));

      for (const [id, ws] of due87) {
        const ledger43 = s.world43 ? r.members.get(id)?.ledger43 : undefined;
        const p = s.p[id];
        const killer = G.killerFor(s, id);
        const watchId = killer?.id || null;
        const dead = !p;
        const h = (p || (r.members.get(id)?.watching ? killer : null))?.body[0];
        if (!h) {
          send(ws, { ledger43, dead: true, canRevive: G.canRevive(s), cause: s.deaths[id], watchId });
          continue;
        }
        const range = ws.viewport41 || [1600, 1100];
        const near: AnyRecord[] = [];
        for (const [q, bs, meta] of packed as [AnyRecord, AnyRecord[], AnyRecord][]) {
          const v = view(q, bs, h, s.tick, range);
          if (v) near.push({ ...v, ...meta, ...(q.id === id ? { t: q.t } : {}) });
        }
        const f = fruitView71(h, range);
        Net71.sendSnapshot87(ws, {
          ledger43,
          p: near,
          f,
          rank,
          event,
          ...(p?.evo86
            ? {
                evo86: {
                  ...E86.privateState(p, s),
                  canSave: E86.canCheckpoint(r, id) && !!A && !!r.members.get(id)?.account,
                },
              }
            : {}),
          ...(ws.viewport41 ? { markers: markerList } : {}),
          n: r.clients.size,
          players: roster,
          roster81,
          ...(dead ? { dead: true, canRevive: G.canRevive(s), cause: s.deaths[id], watchId } : {}),
        });
      }
    }

    stepCost87 = performance.now() - began87;
    let blocked88 = 0;
    for (const ws of wss.clients) {
      if (ws.bufferedAmount > 0) blocked88++;
    }
    health88.record(began87, stepCost87, wss.clients.size, blocked88);
  }, 50);

  const heartbeat = setInterval(() => {
    for (const conn of wss.clients as Set<GameSocket>) {
      if (!conn.isAlive) {
        conn.terminate();
        continue;
      }
      conn.isAlive = false;
      conn.ping();
    }
  }, 10000);
  heartbeat.unref();

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`EVOLUTION SBN 2027 running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
