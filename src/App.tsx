import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FriendsOverlay } from './components/FriendsOverlay';
import { GamePlayOverlay, type ControlLayout, type DefeatInfo } from './components/GamePlayOverlay';
import { IntroOverlay } from './components/IntroOverlay';
import { LobbyModal } from './components/LobbyModal';
import { MainMenu } from './components/MainMenu';
import { OriginGateModal } from './components/OriginGateModal';
import type { SettingsState } from './components/panels/SettingsPanel';
import { gameAudio } from './game/audio';
import { bossAsset } from './game/bossAudio';
import { cinemaBossForTitle, introShot33, renderCinemaPortrait } from './game/cinema';
import { cloudRequest, friends82Request, getOfficialServer, resolveEndpoint, tokenForUrl } from './game/cloudClient';
import { EvolutionDiag38 } from './game/diagnostic38';
import { Domination, Game, Legends, Mutations } from './game/engine';
import { bestiaryBossDescs51, modeNames } from './game/gameData';
import { tr } from './game/i18n';
import { cameraFactor59, Latency87, Motion, pingLevel87 } from './game/online41';
import { EvolutionFPS35 } from './game/performance35';
import { Renderer3D } from './game/render3d';
import {
  draw23World,
  drawArenaHUD,
  drawDomWorld,
  drawEvolution86,
  drawFounderName54,
  drawHydra25,
  drawHydraWarnings25,
  drawKings73Form,
  drawKings73World,
  drawOrnament60,
  drawRareMutation51,
  drawUniversePaint70,
  drawWorm,
  fruitDraw,
  getArenaTiles,
  getFruitSprites,
  tint,
} from './game/sprites';
import { connectionState, FrameBudget } from './game/stability88';
import type {
  ActivePanel,
  Appearance25,
  BossAudioType,
  CloudProfile,
  CloudSubTab,
  DeathCause,
  DomPrefs,
  EliminationEvent53,
  Evo86State,
  FriendEntry82,
  FriendsData82,
  FruitTuple,
  GameEvent,
  Kings73State,
  LangCode,
  LegendData,
  LegendTab,
  LobbyState,
  LocalProfile,
  PlayerEntity,
  Progress23,
  SimWorld,
} from './game/types';
import { Worlds85 } from './game/worlds85';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_LEGEND = (): LegendData => ({
  coins: 0,
  owned: ['#43ffd1', '#49aaff', '#ff527d', '#454b59', '#ad80ff'],
  chapter: 0,
  stats: { fruitCount: 0, kills: 0, bossKills: 0, escaped: 0, m: 0 },
  day: todayKey(),
  daily: { fruitCount: 0, kills: 0, bossKills: 0, escaped: 0, m: 0 },
  claimed: [],
});

const DEFAULT_PROGRESS23 = (): Progress23 => ({
  unlocked: [],
  equipped: null,
  fruits: [],
  records: {},
});

const DEFAULT_PROFILE = (): LocalProfile => ({
  id: 'P-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
  xp: 0,
  totalSeconds: 0,
  longest: 0,
  wins: 0,
  history: [],
});

const DEFAULT_DOM: DomPrefs = {
  species: 'normal',
  bots: 10,
  fruits: 950,
  kings: true,
  ambient: true,
  adaptive: true,
  customColor: '',
};

const DEFAULT_APPEARANCE: Appearance25 = {
  eye: '#0d1820',
  horn: 'none',
};

const DEFAULT_LAYOUT: ControlLayout = {
  stickX: 20,
  stickY: 16,
  boostX: 20,
  boostY: 16,
  powerX: 112,
  powerY: 23,
};

const DEFAULT_SETTINGS: SettingsState = {
  lang: (localStorage.getItem('lang25') as LangCode) || 'es',
  betaPreset: (localStorage.getItem('betaPreset') as SettingsState['betaPreset']) || 'balanced',
  diagEnabled: localStorage.getItem('diag38') === '1',
  graphics30: (localStorage.getItem('graphics30') as SettingsState['graphics30']) || 'auto',
  cinema33: localStorage.getItem('cinema33') !== '0',
  quality: (localStorage.getItem('quality') as SettingsState['quality']) || 'auto',
  musicVol: Number(localStorage.getItem('musicVol') ?? 0.65),
  fxVol: Number(localStorage.getItem('fxVol') ?? 0.75),
  vibration: localStorage.getItem('vib') !== '0',
  controlSize: Number(localStorage.getItem('controlSize') ?? 1),
  controlTheme: (localStorage.getItem('controlTheme') as SettingsState['controlTheme']) || 'bio',
  controlOpacity: Number(localStorage.getItem('controlOpacity') ?? 0.88),
  leftHanded: localStorage.getItem('hand') === 'left',
  fpsLimit: localStorage.getItem('fpsChoice') === '30' ? 30 : 60,
  difficulty: (localStorage.getItem('difficulty23') as SettingsState['difficulty']) || 'normal',
  batterySaver: localStorage.getItem('battery23') === '1',
  originClean: localStorage.getItem('originClean53') === '1',
  sensitivity: Number(localStorage.getItem('sensitivity') ?? 1),
  soundOn: localStorage.getItem('sound') !== '0',
};

export const App: React.FC = () => {
  const officialServer = useMemo(() => getOfficialServer(), []);

  // Core UI Navigation State
  const [introDone, setIntroDone] = useState(false);
  const [introProgress, setIntroProgress] = useState(0);
  const [introStatus, setIntroStatus] = useState('LA ARENA DESPIERTA');
  const [introShot, setIntroShot] = useState<'wake' | 'clash' | 'title'>('wake');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [authStatus, setAuthStatus] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authDismissed, setAuthDismissed] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [cloudSubTab, setCloudSubTab] = useState<CloudSubTab>('account');
  const [legendTab, setLegendTab] = useState<LegendTab>('shop');
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [friendsTab, setFriendsTab] = useState<'friends' | 'search' | 'inbox' | 'profile'>('friends');
  const [friendSearchResult, setFriendSearchResult] = useState<FriendEntry82 | null>(null);
  const [inspectedFriend, setInspectedFriend] = useState<FriendEntry82 | null>(null);
  const [friendsReturnTab, setFriendsReturnTab] = useState<'friends' | 'search' | 'inbox'>('friends');
  const [friendsNotice, setFriendsNotice] = useState('');
  const [friendsWorking, setFriendsWorking] = useState(false);

  // User & Persistent Preferences
  const [nick, setNick] = useState(() => localStorage.getItem('nick') || 'Jugador');
  const [skin, setSkin] = useState(() => localStorage.getItem('skin') || 'auto');
  const [arena, setArena] = useState(() => localStorage.getItem('arena') || 'neon');
  const [mode, setMode] = useState(() => localStorage.getItem('mode') || 'survival');
  const [bestMass, setBestMass] = useState(() => Number(localStorage.getItem('best') || 24));
  const [legend, setLegend] = useState<LegendData>(() => {
    const l = readJson('legend', DEFAULT_LEGEND());
    if (l.day !== todayKey()) {
      l.day = todayKey();
      l.daily = { fruitCount: 0, kills: 0, bossKills: 0, escaped: 0, m: 0 };
      l.claimed = [];
    }
    return l;
  });
  const [progress23, setProgress23] = useState<Progress23>(() => readJson('progress23', DEFAULT_PROGRESS23()));
  const [profile, setProfile] = useState<LocalProfile>(() => readJson('profile', DEFAULT_PROFILE()));
  const [domPrefs, setDomPrefs] = useState<DomPrefs>(() => readJson('domPrefs', DEFAULT_DOM));
  const [appearance25, setAppearance25] = useState<Appearance25>(() => readJson('appearance25', DEFAULT_APPEARANCE));
  const [controlLayout, setControlLayout] = useState<ControlLayout>(() => readJson('controlLayout23', DEFAULT_LAYOUT));
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [savedFriends, setSavedFriends] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('friends42') || '[]');
    } catch {
      return [];
    }
  });
  const [hasSavedMatch, setHasSavedMatch] = useState(() => !!(localStorage.getItem('legendSaved') || localStorage.getItem('legendAuto23')));

  // Expedition / Online Setup State
  const [role80, setRole80] = useState(() => localStorage.getItem('role80') || 'attack');
  const [nightmare80, setNightmare80] = useState(() => localStorage.getItem('nightmare80') === '1');
  const [party74, setParty74] = useState(() => Number(localStorage.getItem('party74') || 1));
  const [element73, setElement73] = useState(() => localStorage.getItem('element73') || 'fire');
  const [roomCode, setRoomCode] = useState('');
  const [serverUrl, setServerUrl] = useState(() => officialServer || localStorage.getItem('server') || '');
  const [onlineStatus, setOnlineStatus] = useState(() =>
    officialServer ? 'Servidor automático · listo para conectar' : 'Listo para conectar',
  );
  const [connecting, setConnecting] = useState(false);

  // Account & Social State
  const [accountToken, setAccountToken] = useState(() => localStorage.getItem('evoAccountToken') || '');
  const [cloudProfile, setCloudProfile] = useState<CloudProfile | null>(null);
  const [friendsData, setFriendsData] = useState<FriendsData82>({ friends: [], requests: [], invites: [] });
  const [friendsToast, setFriendsToast] = useState<{ name: string; badge57?: 'F' | 'V' | null; isInvite: boolean; code?: string } | null>(null);

  // Match & HUD State
  const [inGame, setInGame] = useState(false);
  const [isOnlineMatch, setIsOnlineMatch] = useState(false);
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [lobbyError, setLobbyError] = useState('');
  const [statusText, setStatusText] = useState('');
  const [resultText, setResultText] = useState('');
  const [hudText, setHudText] = useState('');
  const [rankText, setRankText] = useState('');
  const [fullRank, setFullRank] = useState(false);
  const [eventText, setEventText] = useState('');
  const [eventDanger, setEventDanger] = useState(false);
  const [matchCountText, setMatchCountText] = useState('');
  const [lootText, setLootText] = useState('');
  const [legendHudText, setLegendHudText] = useState('');
  const [kings73State, setKings73State] = useState<Kings73State | null>(null);
  const [kingsHudText, setKingsHudText] = useState('');
  const [attackCooldown, setAttackCooldown] = useState(0);
  const [rescueTargetName, setRescueTargetName] = useState<string | null>(null);
  const [evo86State, setEvo86State] = useState<Evo86State | null>(null);
  const [pingText, setPingText] = useState('');
  const [pingLevel, setPingLevel] = useState<'good' | 'fair' | 'warm' | 'bad' | 'unknown'>('unknown');
  const [powerLabel, setPowerLabel] = useState<string | null>(null);
  const [diagText, setDiagText] = useState('');
  const [noticeText, setNoticeText] = useState('');
  const [newsToast, setNewsToast] = useState('');
  const [matchWarning, setMatchWarning] = useState('');
  const [partyWarning, setPartyWarning] = useState('');
  const [originBanner, setOriginBanner] = useState<{ name: string; title: string; badge57?: 'F' | 'V' | null } | null>(null);
  const [originKills, setOriginKills] = useState<EliminationEvent53[]>([]);
  const [victoryBanner, setVictoryBanner] = useState('');
  const [cinema, setCinema] = useState<{ title: string; sub: string; danger: boolean; portraitBoss: boolean; active: boolean } | null>(null);
  const [paused, setPaused] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showControlEditor, setShowControlEditor] = useState(false);
  const [defeat, setDefeat] = useState<DefeatInfo | null>(null);
  const [spectatorLabel, setSpectatorLabel] = useState<string | null>(null);
  const [freeCamera, setFreeCamera] = useState(false);
  const [replayOpen, setReplayOpen] = useState(false);
  const [incomingInvite, setIncomingInvite] = useState<{ from: string; code: string } | null>(null);
  const [voiceMicOn, setVoiceMicOn] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');

  // Mutable Refs for Real-Time Engine & Canvas Loops
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLAudioElement | null>(null);
  const stickRef = useRef<HTMLDivElement | null>(null);
  const boostRef = useRef<HTMLDivElement | null>(null);
  const cinemaPortraitRef = useRef<HTMLCanvasElement | null>(null);
  const replayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const render30Ref = useRef<Renderer3D | null>(null);
  if (!render30Ref.current) render30Ref.current = new Renderer3D();
  const frameBudgetRef = useRef(new FrameBudget());
  const onlineMotionRef = useRef(new Motion());
  const latencyRef = useRef(new Latency87());
  const controlRectsRef = useRef(new Map<HTMLElement, { at: number; v: [number, number, number] }>());

  // Live Match Runtime Ref
  const runtimeRef = useRef<{
    active: boolean;
    local: boolean;
    paused: boolean;
    watching: boolean;
    freeCam: boolean;
    watchId: string | null;
    killerWatchId: string | null;
    id: string;
    room: string;
    chapterIdx: number | null;
    sim: SimWorld | null;
    state: { p: Record<string, PlayerEntity>; f: FruitTuple[] } | null;
    prevState: { p: Record<string, PlayerEntity>; f: FruitTuple[] } | null;
    snapshotAt: number;
    snapshotInterval: number;
    event: GameEvent;
    rank: [string, number, string?][];
    markers41: [string, number, number, boolean][] | null;
    cam: [number, number] | null;
    zoom: number;
    angle: number;
    boost: boolean;
    keys: Set<string>;
    stickOffset: [number, number];
    stickPointerId: number | null;
    boostPointerId: number | null;
    dragCamPointerId: number | null;
    dragCamStart: [number, number];
    bestRun: number;
    runStart: number;
    lastHudSync: number;
    lastStep: number;
    lastPacketAt: number;
    lastInputSent: number;
    lastInputKey: string;
    attackWait73: number;
    replayFrames: { time: number; p: [number, number, string, number][]; cam: [number, number] }[];
    socket: WebSocket | null;
    sessionToken: string | null;
    retries: number;
    onlineUrl: string;
    joinDeadline: number;
    joinIntent: 'quick' | 'create' | 'join';
    joinTimer: ReturnType<typeof setTimeout> | null;
    reconnectTimer: ReturnType<typeof setTimeout> | null;
    pingVal: number | null;
    partyPaused: boolean;
    prevBossSet: Set<string>;
    prevEventKey: string;
    micStream: MediaStream | null;
    micProc: ScriptProcessorNode | null;
    voiceCtx: AudioContext | null;
    voiceNextPlay: number;
  }>({
    active: false,
    local: true,
    paused: false,
    watching: false,
    freeCam: false,
    watchId: null,
    killerWatchId: null,
    id: 'p1',
    room: '',
    chapterIdx: null,
    sim: null,
    state: null,
    prevState: null,
    snapshotAt: 0,
    snapshotInterval: 100,
    event: { seconds: 300 },
    rank: [],
    markers41: null,
    cam: null,
    zoom: 1,
    angle: 0,
    boost: false,
    keys: new Set(),
    stickOffset: [0, 0],
    stickPointerId: null,
    boostPointerId: null,
    dragCamPointerId: null,
    dragCamStart: [0, 0],
    bestRun: 24,
    runStart: 0,
    lastHudSync: 0,
    lastStep: 0,
    lastPacketAt: 0,
    lastInputSent: 0,
    lastInputKey: '',
    attackWait73: 0,
    replayFrames: [],
    socket: null,
    sessionToken: null,
    retries: 0,
    onlineUrl: '',
    joinDeadline: 0,
    joinIntent: 'quick',
    joinTimer: null,
    reconnectTimer: null,
    pingVal: null,
    partyPaused: false,
    prevBossSet: new Set(),
    prevEventKey: '',
    micStream: null,
    micProc: null,
    voiceCtx: null,
    voiceNextPlay: 0,
  });

  // Sync Refs for React State used in 60fps loop
  const stateSnapRef = useRef({
    nick,
    skin,
    arena,
    mode,
    settings,
    domPrefs,
    appearance25,
    progress23,
    legend,
    bestMass,
    fullRank,
    introDone,
    introProgress,
    element73,
    cloudProfile,
  });
  stateSnapRef.current = {
    nick,
    skin,
    arena,
    mode,
    settings,
    domPrefs,
    appearance25,
    progress23,
    legend,
    bestMass,
    fullRank,
    introDone,
    introProgress,
    element73,
    cloudProfile,
  };

  // Persistence Effects
  useEffect(() => localStorage.setItem('nick', nick), [nick]);
  useEffect(() => localStorage.setItem('skin', skin), [skin]);
  useEffect(() => localStorage.setItem('arena', arena), [arena]);
  useEffect(() => localStorage.setItem('mode', mode), [mode]);
  useEffect(() => localStorage.setItem('best', String(bestMass)), [bestMass]);
  useEffect(() => localStorage.setItem('legend', JSON.stringify(legend)), [legend]);
  useEffect(() => localStorage.setItem('progress23', JSON.stringify(progress23)), [progress23]);
  useEffect(() => localStorage.setItem('profile', JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem('domPrefs', JSON.stringify(domPrefs)), [domPrefs]);
  useEffect(() => localStorage.setItem('appearance25', JSON.stringify(appearance25)), [appearance25]);
  useEffect(() => localStorage.setItem('controlLayout23', JSON.stringify(controlLayout)), [controlLayout]);
  useEffect(() => localStorage.setItem('friends42', JSON.stringify(savedFriends)), [savedFriends]);
  useEffect(() => localStorage.setItem('role80', role80), [role80]);
  useEffect(() => localStorage.setItem('nightmare80', nightmare80 ? '1' : '0'), [nightmare80]);
  useEffect(() => localStorage.setItem('party74', String(party74)), [party74]);
  useEffect(() => localStorage.setItem('element73', element73), [element73]);
  useEffect(() => {
    if (!officialServer) localStorage.setItem('server', serverUrl);
  }, [officialServer, serverUrl]);

  useEffect(() => {
    document.documentElement.lang = settings.lang;
    localStorage.setItem('lang25', settings.lang);
    localStorage.setItem('betaPreset', settings.betaPreset);
    localStorage.setItem('diag38', settings.diagEnabled ? '1' : '0');
    localStorage.setItem('graphics30', settings.graphics30);
    localStorage.setItem('cinema33', settings.cinema33 ? '1' : '0');
    localStorage.setItem('quality', settings.quality);
    localStorage.setItem('musicVol', String(settings.musicVol));
    localStorage.setItem('fxVol', String(settings.fxVol));
    localStorage.setItem('vib', settings.vibration ? '1' : '0');
    localStorage.setItem('controlSize', String(settings.controlSize));
    localStorage.setItem('controlTheme', settings.controlTheme);
    localStorage.setItem('controlOpacity', String(settings.controlOpacity));
    localStorage.setItem('hand', settings.leftHanded ? 'left' : 'right');
    localStorage.setItem('fpsChoice', String(settings.fpsLimit));
    localStorage.setItem('difficulty23', settings.difficulty);
    localStorage.setItem('battery23', settings.batterySaver ? '1' : '0');
    localStorage.setItem('originClean53', settings.originClean ? '1' : '0');
    localStorage.setItem('sensitivity', String(settings.sensitivity));
    localStorage.setItem('sound', settings.soundOn ? '1' : '0');
    EvolutionDiag38.set(settings.diagEnabled);
  }, [settings]);

  // Attach track audio and sync music on state transitions
  useEffect(() => {
    gameAudio.attachTrack(trackRef.current);
  }, []);

  const syncAudioNow = useCallback(() => {
    const rt = runtimeRef.current;
    const snap = stateSnapRef.current;
    gameAudio.syncMusic({
      muted: !snap.settings.soundOn,
      paused: rt.paused,
      kingAudio: rt.active && !!gameAudio.tracker.type,
      active: rt.active,
      introDone: snap.introDone,
      local: rt.local,
      arena: snap.arena,
      musicVol: snap.settings.musicVol,
      fxVol: snap.settings.fxVol,
    });
  }, []);

  useEffect(() => {
    syncAudioNow();
  }, [settings.soundOn, settings.musicVol, inGame, paused, introDone, arena, syncAudioNow]);

  // Helper: Show transient notice
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashNotice = useCallback((msg: string, ms = 2600) => {
    setNoticeText(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNoticeText(''), ms);
  }, []);

  // Helper: Trigger Boss/Wave Cinematic Banner
  const cinemaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerCinema = useCallback(
    (title: string, sub: string, danger = false, portraitBoss = false) => {
      if (!stateSnapRef.current.settings.cinema33) return;
      setCinema({ title, sub, danger, portraitBoss, active: true });
      if (cinemaTimerRef.current) clearTimeout(cinemaTimerRef.current);
      cinemaTimerRef.current = setTimeout(() => setCinema(null), 2650);
    },
    [],
  );

  useEffect(() => {
    if (!cinema?.portraitBoss || !cinemaPortraitRef.current || !render30Ref.current) return;
    const cv = cinemaPortraitRef.current;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const [bType, bColor] = cinemaBossForTitle(cinema.title);
    let raf = 0;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const r = render30Ref.current!;
      r.begin(cv.width, cv.height, 1, 'medium');
      renderCinemaPortrait(r, ctx, t, cv.width, cv.height, bType, bColor);
      r.flush(ctx, false);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [cinema]);

  // Intro Sequence
  useEffect(() => {
    let raf = 0;
    const started = performance.now();
    const duration = 2600;
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / duration);
      setIntroProgress(p * 100);
      if (p < 0.32) {
        setIntroShot('wake');
        setIntroStatus('LA ARENA DESPIERTA');
      } else if (p < 0.72) {
        setIntroShot('clash');
        setIntroStatus('LOS REYES SE REÚNEN');
      } else {
        setIntroShot('title');
        setIntroStatus('EVOLUTION SBN 2027');
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setIntroDone(true);
          document.documentElement.classList.remove('startup55');
        }, 280);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Show Origin Gate after Intro if not logged in
  useEffect(() => {
    if (introDone && !accountToken && !authDismissed && !inGame) {
      setAuthModalOpen(true);
    }
  }, [introDone, accountToken, authDismissed, inGame]);

  // Cloud API Wrappers
  const doCloudRequest = useCallback(
    <T = any>(action: string, data: Record<string, any> = {}) => {
      return cloudRequest<T>(action, data, undefined, serverUrl);
    },
    [serverUrl],
  );

  const doCloudAction = useCallback(
    async (action: string, data: Record<string, any> = {}) => {
      const url = resolveEndpoint(serverUrl);
      const token = accountToken || tokenForUrl(url);
      if (!token) throw new Error('Inicia sesión para continuar.');
      const res = await cloudRequest<any>(action, { token, ...data }, undefined, serverUrl);
      if (res?.profile) setCloudProfile(res.profile);
      return res;
    },
    [accountToken, serverUrl],
  );

  // Validate stored cloud token on mount
  useEffect(() => {
    if (!accountToken) return;
    cloudRequest<any>('me', { token: accountToken }, undefined, serverUrl)
      .then((res) => {
        if (res?.profile) {
          setCloudProfile(res.profile);
          if (res.profile.display53 || res.profile.name) {
            setNick(res.profile.display53 || res.profile.name);
          }
        }
      })
      .catch(() => {
        // offline or token expired; keep guest mode ready
      });
  }, [accountToken, serverUrl]);

  // Poll Friends82 every 15s when logged in
  const refreshFriends = useCallback(async () => {
    if (!accountToken) return;
    try {
      const res = await friends82Request<any>(accountToken, serverUrl);
      if (res) {
        setFriendsData({
          friends: res.friends || [],
          requests: res.requests || [],
          invites: res.invites || [],
        });
        if (res.invites?.length) {
          const first = res.invites[0];
          setFriendsToast({
            name: first.from?.display53 || first.from?.name || 'Amigo',
            badge57: first.from?.badge57 || null,
            isInvite: true,
            code: first.room,
          });
        }
      }
    } catch {
      // ignore offline
    }
  }, [accountToken, serverUrl]);

  useEffect(() => {
    if (!accountToken) return;
    refreshFriends();
    const timer = setInterval(refreshFriends, 15000);
    return () => clearInterval(timer);
  }, [accountToken, refreshFriends]);

  const handleLoginSuccess = useCallback(
    (token: string, p: CloudProfile) => {
      const url = resolveEndpoint(serverUrl);
      localStorage.setItem('evoAccountToken', token);
      localStorage.setItem('evoAccountHost', url);
      setAccountToken(token);
      setCloudProfile(p);
      setNick(p.display53 || p.name || nick);
      setAuthModalOpen(false);
    },
    [serverUrl, nick],
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem('evoAccountToken');
    localStorage.removeItem('evoAccountHost');
    setAccountToken('');
    setCloudProfile(null);
  }, []);

  // Selected skin color helper
  const selectedSkinColor = useCallback((): string => {
    const snap = stateSnapRef.current;
    if (snap.domPrefs.customColor) return snap.domPrefs.customColor;
    if (snap.progress23.equipped && /^#/.test(snap.progress23.equipped)) return snap.progress23.equipped;
    if (snap.skin === '#ffcf55' && snap.bestMass < 80) return 'auto';
    return snap.skin;
  }, []);

  // Stop voice chat helper
  const stopVoice52 = useCallback(() => {
    const rt = runtimeRef.current;
    if (rt.micProc) {
      try {
        rt.micProc.disconnect();
      } catch {}
      rt.micProc = null;
    }
    if (rt.micStream) {
      rt.micStream.getTracks().forEach((tr) => tr.stop());
      rt.micStream = null;
    }
    setVoiceMicOn(false);
  }, []);

  // Toggle mic for Voice52
  const handleToggleMic = useCallback(async () => {
    const rt = runtimeRef.current;
    if (voiceMicOn) {
      stopVoice52();
      setVoiceStatus('');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceStatus('Micrófono no compatible en este navegador');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = rt.voiceCtx || (rt.voiceCtx = new AudioCtx());
      await ac.resume();
      const src = ac.createMediaStreamSource(stream);
      const proc = ac.createScriptProcessor(2048, 1, 1);
      rt.micStream = stream;
      rt.micProc = proc;
      proc.onaudioprocess = (ev) => {
        if (!rt.socket || rt.socket.readyState !== 1) return;
        const input = ev.inputBuffer.getChannelData(0);
        const step = Math.max(1, Math.floor(ac.sampleRate / 8000));
        const len = Math.min(400, Math.floor(input.length / step));
        const pcm = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          const sample = Math.max(-1, Math.min(1, input[i * step]));
          pcm[i] = Math.round((sample * 0.5 + 0.5) * 255);
        }
        let bin = '';
        for (let i = 0; i < pcm.length; i++) bin += String.fromCharCode(pcm[i]);
        rt.socket.send(JSON.stringify({ type: 'voice52', audio: btoa(bin) }));
      };
      src.connect(proc);
      proc.connect(ac.destination);
      setVoiceMicOn(true);
      setVoiceStatus('Micrófono activo');
    } catch {
      setVoiceStatus('Permiso de micrófono denegado');
    }
  }, [voiceMicOn, stopVoice52]);

  // Finish offline match / record stats
  const commitOfflineRun = useCallback((cause: DeathCause, winText?: string) => {
    const rt = runtimeRef.current;
    const snap = stateSnapRef.current;
    const secs = Math.max(1, Math.round((performance.now() - rt.runStart) / 1000));
    const mass = Math.round(rt.bestRun);
    const coinsEarned =
      Math.floor(mass / 25) +
      (cause.extraCoins || 0) +
      (cause.bossKills || 0) * 120 +
      (cause.titanKills || 0) * 180;
    const xpEarned = Math.max(15, Math.floor(mass / 12) + (cause.bonusXP || 0) + (winText ? 150 : 0));

    if (mass > snap.bestMass) setBestMass(mass);

    setLegend((prev) => {
      const nextOwned = [...prev.owned];
      if (cause.apocalypseDefeated && !nextOwned.includes('#861a39')) {
        nextOwned.push('#861a39');
      }
      let nextChap = prev.chapter;
      if (rt.chapterIdx !== null && rt.chapterIdx === prev.chapter) {
        const ch = Legends.chapters[rt.chapterIdx];
        const statVal = ch ? Number((cause as any)[ch[3]] || 0) : 0;
        if (ch && statVal >= ch[4]) {
          nextChap = Math.min(Legends.chapters.length, prev.chapter + 1);
        }
      }
      return {
        ...prev,
        coins: prev.coins + coinsEarned,
        owned: nextOwned,
        chapter: nextChap,
        stats: {
          fruitCount: (prev.stats.fruitCount || 0) + (cause.fruitCount || 0),
          kills: (prev.stats.kills || 0) + (cause.kills || 0),
          bossKills: (prev.stats.bossKills || 0) + (cause.bossKills || 0),
          escaped: (prev.stats.escaped || 0) + (cause.escaped || 0),
          m: Math.max(prev.stats.m || 0, mass),
        },
        daily: {
          fruitCount: (prev.daily.fruitCount || 0) + (cause.fruitCount || 0),
          kills: (prev.daily.kills || 0) + (cause.kills || 0),
          bossKills: (prev.daily.bossKills || 0) + (cause.bossKills || 0),
          escaped: (prev.daily.escaped || 0) + (cause.escaped || 0),
          m: Math.max(prev.daily.m || 0, mass),
        },
      };
    });

    setProgress23((prev) => ({
      ...prev,
      fruits: [...new Set([...prev.fruits, ...(cause.discovered || [])])],
      unlocked: [...new Set([...prev.unlocked, ...(cause.mutationFinds || [])])],
      records: {
        ...prev.records,
        [snap.mode]: Math.max(prev.records[snap.mode] || 0, mass),
      },
    }));

    setProfile((prev) => ({
      ...prev,
      xp: prev.xp + xpEarned,
      totalSeconds: (prev.totalSeconds || 0) + secs,
      longest: Math.max(prev.longest || 0, secs),
      wins: (prev.wins || 0) + (winText ? 1 : 0),
      history: [{ mass, mode: snap.mode, seconds: secs, xp: xpEarned }, ...prev.history].slice(0, 15),
    }));

    if (winText) setResultText(winText);
  }, []);

  // Build Defeat Modal payload
  const openDefeatModal = useCallback((winner: { id: string | null; name: string } | null, cause?: DeathCause) => {
    const rt = runtimeRef.current;
    const secs = Math.max(1, Math.round((performance.now() - rt.runStart) / 1000));
    const mass = Math.round(rt.bestRun);
    const reasonText =
      cause?.reason === 'boundary'
        ? 'Chocaste contra el límite de la arena.'
        : cause?.reason === 'poison'
          ? 'Te debilitó una fruta venenosa.'
          : cause?.reason === 'hazard'
            ? 'Entraste en una zona tóxica del rey.'
            : cause?.killerName
              ? `Eliminado por ${cause.killerName}`
              : 'Has sido derrotado.';

    const canRevive = rt.local ? !!(rt.sim && Game.canRevive(rt.sim)) : !winner && !['royale', 'duel', 'hardcore'].includes(stateSnapRef.current.mode);
    rt.killerWatchId = cause?.killerId || null;

    setDefeat({
      title: winner ? (winner.id === rt.id ? '¡VICTORIA!' : `GANADOR: ${winner.name}`) : 'HAS CAÍDO',
      stats: `Masa máxima: ${mass} · Tiempo: ${secs}s · Frutas: ${cause?.fruitCount || 0} · Bajas: ${cause?.kills || 0}`,
      cause: reasonText,
      hint: canRevive ? 'Puedes resucitar o volver al menú.' : 'Observa la arena o inicia una nueva partida.',
      tournamentAward: '',
      canRevive,
      hasReplay: rt.replayFrames.length > 5,
      canWatchKiller: !!(cause?.killerId && rt.state?.p?.[cause.killerId]),
      isOnlineLobby: !rt.local && !!lobby,
    });
  }, [lobby]);

  // Clean Exit to Menu
  const exitToMenu = useCallback(
    (statusMsg = '') => {
      const rt = runtimeRef.current;
      stopVoice52();
      if (rt.joinTimer) clearTimeout(rt.joinTimer);
      if (rt.reconnectTimer) clearTimeout(rt.reconnectTimer);
      if (rt.socket) {
        const s = rt.socket;
        rt.socket = null;
        s.onopen = s.onmessage = s.onclose = s.onerror = null;
        try {
          if (s.readyState === 1) s.send(JSON.stringify({ type: 'leave' }));
          s.close();
        } catch {}
      }
      rt.active = false;
      rt.paused = false;
      rt.watching = false;
      rt.freeCam = false;
      rt.sim = null;
      rt.state = null;
      rt.prevState = null;
      rt.sessionToken = null;
      rt.chapterIdx = null;
      rt.replayFrames = [];
      gameAudio.tracker.reset();
      gameAudio.stopBossFx();
      setInGame(false);
      setIsOnlineMatch(false);
      setLobby(null);
      setDefeat(null);
      setPaused(false);
      setPhotoMode(false);
      setShowLeaveConfirm(false);
      setSpectatorLabel(null);
      setKings73State(null);
      setEvo86State(null);
      setConnecting(false);
      if (statusMsg) setStatusText(statusMsg);
      syncAudioNow();
    },
    [stopVoice52, syncAudioNow],
  );

  // Start Offline Match
  const startOfflineMatch = useCallback(
    (opts: {
      modeOverride?: string;
      arenaOverride?: string;
      difficultyOverride?: SettingsState['difficulty'];
      practiceEasy?: boolean;
      chapterIdx?: number | null;
      savedSim?: SimWorld | null;
    } = {}) => {
      const rt = runtimeRef.current;
      const snap = stateSnapRef.current;
      const useMode = opts.modeOverride || snap.mode;
      const useArena = opts.arenaOverride || snap.arena;
      const useDiff = opts.difficultyOverride || snap.settings.difficulty;

      if (opts.modeOverride) setMode(opts.modeOverride);
      if (opts.arenaOverride) setArena(opts.arenaOverride);

      let s: SimWorld;
      if (opts.savedSim) {
        s = opts.savedSim;
      } else {
        s = Game.world(useMode);
        Legends.init(s);
        Mutations.init(s, {
          difficulty: useDiff,
          arena: useArena,
          equipped: snap.progress23.equipped,
        });
        Domination.init(s, {
          species: snap.domPrefs.species,
          bots: opts.practiceEasy ? 4 : snap.domPrefs.bots,
          fruits: snap.domPrefs.fruits,
          kings: opts.practiceEasy ? false : snap.domPrefs.kings,
        });
        s.started = true;
        const p = Game.spawn(s, 'me', snap.nick || 'Jugador', selectedSkinColor());
        p.species = snap.domPrefs.species;
        Mutations.equip(s, p);
      }

      rt.active = true;
      rt.local = true;
      rt.paused = false;
      rt.watching = false;
      rt.freeCam = false;
      rt.id = 'me';
      rt.chapterIdx = opts.chapterIdx ?? null;
      rt.sim = s;
      rt.state = { p: s.p, f: s.f };
      rt.prevState = null;
      rt.cam = null;
      rt.bestRun = s.p.me?.m || 24;
      rt.runStart = performance.now();
      rt.lastStep = performance.now();
      rt.replayFrames = [];
      rt.prevBossSet = new Set();
      rt.prevEventKey = '';
      gameAudio.tracker.reset();
      EvolutionFPS35.reset(render30Ref.current!);

      setDefeat(null);
      setPaused(false);
      setPhotoMode(false);
      setSpectatorLabel(null);
      setLobby(null);
      setActivePanel(null);
      setIsOnlineMatch(false);
      setInGame(true);
      setResultText('');
      setStatusText('');
      syncAudioNow();
    },
    [selectedSkinColor, syncAudioNow],
  );

  // Connect Online WebSocket
  const connectOnline = useCallback(
    (
      intent: 'quick' | 'create' | 'join',
      code = '',
      opts: {
        modeOverride?: string;
        tournament?: boolean;
        expedition74?: boolean;
        partyOverride?: number;
        resumeToken?: string | null;
      } = {},
    ) => {
      const url = resolveEndpoint(serverUrl);
      if (!/^wss?:\/\/.+/.test(url)) {
        setOnlineStatus('Dirección de servidor inválida');
        return;
      }
      const rt = runtimeRef.current;
      if (rt.joinTimer) clearTimeout(rt.joinTimer);
      if (rt.reconnectTimer) clearTimeout(rt.reconnectTimer);
      if (rt.socket) {
        const old = rt.socket;
        rt.socket = null;
        old.onopen = old.onmessage = old.onclose = old.onerror = null;
        try {
          old.close();
        } catch {}
      }

      const snap = stateSnapRef.current;
      const isResume = !!opts.resumeToken;
      if (!isResume) {
        rt.joinIntent = intent;
        rt.joinDeadline = Date.now() + 90000;
        rt.onlineUrl = url;
        rt.retries = 0;
        setConnecting(true);
        setOnlineStatus('Conectando con el servidor…');
      }

      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        setConnecting(false);
        setOnlineStatus('Servidor inválido');
        return;
      }
      rt.socket = ws;
      latencyRef.current.reset();
      rt.pingVal = null;

      const timeout = setTimeout(
        () => {
          if (rt.socket === ws) ws.close();
        },
        isResume ? 4500 : Math.min(18000, Math.max(1000, rt.joinDeadline - Date.now())),
      );

      ws.onopen = () => {
        if (rt.socket !== ws) return;
        const vw = Math.ceil(window.innerWidth / (rt.zoom || 1));
        const vh = Math.ceil(window.innerHeight / (rt.zoom || 1));
        if (isResume) {
          ws.send(JSON.stringify({ type: 'resume', net87: true, token: opts.resumeToken, viewport: [vw, vh] }));
          return;
        }
        const chosenMode = opts.modeOverride || snap.mode;
        const isExpedition = opts.expedition74 ?? !['duos', 'infection', 'titan'].includes(chosenMode);
        ws.send(
          JSON.stringify({
            type: 'join',
            net87: true,
            intent,
            code,
            name: snap.nick || 'Jugador',
            skin: selectedSkinColor(),
            mode: chosenMode === 'infinite' ? 'survival' : chosenMode,
            account: tokenForUrl(url),
            viewport: [vw, vh],
            species: snap.domPrefs.species,
            mutation: snap.progress23.equipped,
            element73: snap.element73,
            role80,
            nightmare80,
            lobby: true,
            expedition74: isExpedition,
            party74: opts.partyOverride ?? party74,
            arena: snap.arena,
            tournament: !!opts.tournament,
          }),
        );
      };

      ws.onmessage = (ev) => {
        if (rt.socket !== ws) return;
        let m: any;
        try {
          m = JSON.parse(String(ev.data));
        } catch {
          return;
        }
        rt.lastPacketAt = performance.now();

        if (m.checkpointSaved86) {
          flashNotice('Expedición guardada en tu cuenta.');
          exitToMenu('Expedición guardada.');
          return;
        }
        if (typeof m.partyPaused74 === 'boolean') {
          rt.partyPaused = m.partyPaused74;
          setPartyWarning(m.partyPaused74 ? 'Esperando reconexión del equipo…' : '');
        }
        if (m.notice73 || m.reward73 || m.notice86) {
          flashNotice(m.reward73 ? `PREMIO GUARDADO · ${m.reward73}` : m.notice73 || m.notice86);
        }
        if (m.announcement60) {
          setNewsToast(String(m.announcement60));
          setTimeout(() => setNewsToast(''), 4000);
        }
        if (m.founderEntry53) {
          setOriginBanner({ name: 'SABINO~GIAN', title: 'EL FUNDADOR HA ENTRADO EN LA ARENA', badge57: 'F' });
          setTimeout(() => setOriginBanner(null), 4300);
        }
        if (Array.isArray(m.eliminations53)) {
          setOriginKills((prev) => [...m.eliminations53, ...prev].slice(0, 4));
        }
        if (m.voice52 && m.audio && !voiceMuted) {
          try {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const ac = rt.voiceCtx || (rt.voiceCtx = new AudioCtx());
            ac.resume().catch(() => {});
            const raw = atob(m.audio);
            const buf = ac.createBuffer(1, raw.length, 8000);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < raw.length; i++) ch[i] = (raw.charCodeAt(i) - 128) / 128;
            const src = ac.createBufferSource();
            src.buffer = buf;
            src.connect(ac.destination);
            const now = ac.currentTime;
            rt.voiceNextPlay = Math.max(now, rt.voiceNextPlay);
            src.start(rt.voiceNextPlay);
            rt.voiceNextPlay += buf.duration;
          } catch {}
          return;
        }
        if (m.tournamentAward) {
          const map: Record<string, string> = {
            awarded: 'Premio guardado: 500 monedas y 250 XP',
            pending: 'Validando premio en el servidor…',
            'daily-limit': 'Ya recibiste el premio competitivo de hoy (UTC).',
            ineligible: 'Ronda sin premio: requisitos no cumplidos.',
          };
          setDefeat((prev) => (prev ? { ...prev, tournamentAward: map[m.tournamentAward] || '' } : prev));
          return;
        }
        if (m.lobbyError) {
          setLobbyError(m.lobbyError);
          return;
        }
        if (m.lobby) {
          setConnecting(false);
          setLobbyError('');
          setLobby(m.lobby);
          return;
        }
        if (m.lobbyReset) {
          setDefeat(null);
          return;
        }
        if (m.lobbyStart) {
          setLobby(null);
          setDefeat(null);
          if (m.mode) setMode(m.mode);
          if (m.arena) setArena(m.arena);
          rt.active = true;
          rt.local = false;
          rt.watching = false;
          rt.paused = false;
          rt.state = rt.prevState = null;
          rt.cam = null;
          rt.bestRun = 24;
          rt.runStart = performance.now();
          rt.replayFrames = [];
          onlineMotionRef.current.reset();
          setIsOnlineMatch(true);
          setInGame(true);
          setActivePanel(null);
          syncAudioNow();
          return;
        }
        if (Array.isArray(m.markers)) rt.markers41 = m.markers;
        if (typeof m.pong === 'number') {
          const now = performance.now();
          if (latencyRef.current.receive(m.pong, now)) {
            rt.pingVal = latencyRef.current.current(now);
            setPingLevel(pingLevel87(rt.pingVal));
            setPingText(rt.pingVal !== null ? `${rt.pingVal} ms` : '');
          }
          return;
        }
        if (m.error) {
          clearTimeout(timeout);
          setConnecting(false);
          setOnlineStatus(m.error);
          rt.sessionToken = null;
          exitToMenu(m.error);
          return;
        }
        if (m.matchStart56) {
          rt.prevState = rt.state = null;
          rt.cam = null;
          onlineMotionRef.current.reset();
          rt.bestRun = 24;
          rt.runStart = performance.now();
          rt.event = { ...m, seconds: 300 };
          return;
        }
        if (m.id) {
          clearTimeout(timeout);
          setConnecting(false);
          setOnlineStatus('Conectado');
          rt.id = m.id;
          rt.room = m.code || code;
          if (m.code) setRoomCode(m.code);
          if (m.mode) setMode(m.mode);
          if (m.arena) setArena(m.arena);
          rt.sessionToken = m.token || null;
          rt.retries = 0;
          rt.event = { ...m, seconds: 300 };
          if (!m.waiting) {
            setLobby(null);
            rt.active = true;
            rt.local = false;
            rt.watching = false;
            rt.paused = false;
            if (!m.resumed) {
              rt.state = rt.prevState = null;
              rt.cam = null;
              rt.bestRun = 24;
              rt.runStart = performance.now();
              rt.replayFrames = [];
            } else {
              onlineMotionRef.current.reset();
              rt.state = rt.prevState = null;
              flashNotice('Conexión recuperada');
            }
            setIsOnlineMatch(true);
            setInGame(true);
            setActivePanel(null);
            syncAudioNow();
          }
          return;
        }
        if (m.winner) {
          openDefeatModal(m.winner, m.cause);
          return;
        }
        if (m.dead) {
          openDefeatModal(null, m.cause);
          if (!Array.isArray(m.p)) return;
        }
        if (m.revived) {
          rt.angle = m.a || 0;
          rt.state = rt.prevState = null;
          rt.watching = false;
          setDefeat(null);
          setSpectatorLabel(null);
          return;
        }
        if (m.reviveError) {
          flashNotice(m.reviveError);
          return;
        }
        if (Array.isArray(m.p)) {
          const pMap: Record<string, PlayerEntity> = Object.create(null);
          for (const q of m.p) {
            if (q.parts) {
              q.body = [];
              q.body.length = q.total;
              for (const [offset, part] of q.parts) {
                for (let i = 0; i < part.length; i++) q.body[offset + i] = part[i];
              }
              q.body[0] = q.head;
            }
            pMap[q.id] = q;
          }
          const now = performance.now();
          rt.prevState = rt.state;
          rt.state = { p: pMap, f: m.f || [] };
          rt.snapshotAt = now;
          rt.snapshotInterval = onlineMotionRef.current.arrival(now);
          if (m.event) rt.event = m.event;
          if (Array.isArray(m.rank)) rt.rank = m.rank;
        }
      };

      ws.onclose = () => {
        clearTimeout(timeout);
        if (rt.socket !== ws) return;
        stopVoice52();
        if ((rt.active || lobby) && rt.sessionToken && rt.retries < 5) {
          rt.retries++;
          rt.pingVal = null;
          rt.reconnectTimer = setTimeout(
            () => {
              if ((rt.active || lobby) && rt.socket === ws) {
                connectOnline(intent, code, { ...opts, resumeToken: rt.sessionToken });
              }
            },
            Math.min(2500, 350 * 2 ** (rt.retries - 1)),
          );
        } else if (!isResume && Date.now() < rt.joinDeadline) {
          setOnlineStatus('Iniciando servidor… puede tardar hasta 90 segundos.');
          rt.joinTimer = setTimeout(() => {
            if (rt.socket === ws) connectOnline(intent, code, opts);
          }, 2500);
        } else {
          setConnecting(false);
          setOnlineStatus('Servidor no disponible. Intenta de nuevo.');
          exitToMenu('Conexión cerrada');
        }
      };
      ws.onerror = () => {};
    },
    [
      serverUrl,
      role80,
      nightmare80,
      party74,
      lobby,
      voiceMuted,
      selectedSkinColor,
      flashNotice,
      exitToMenu,
      openDefeatModal,
      syncAudioNow,
      stopVoice52,
    ],
  );

  // Sync ping & input loop when online
  useEffect(() => {
    if (!inGame || !isOnlineMatch) return;
    const interval = setInterval(() => {
      const rt = runtimeRef.current;
      const ws = rt.socket;
      if (!ws || ws.readyState !== 1) return;
      const now = performance.now();
      latencyRef.current.probe(now, ws);
      if (rt.active && !rt.watching) {
        const key = `${rt.angle.toFixed(3)}:${rt.boost ? 1 : 0}`;
        if (key !== rt.lastInputKey || now - rt.lastInputSent > 180) {
          rt.lastInputKey = key;
          rt.lastInputSent = now;
          ws.send(JSON.stringify({ type: 'input', a: rt.angle, b: rt.boost }));
        }
      }
      const conn = connectionState(now - rt.lastPacketAt, rt.partyPaused, false);
      setMatchWarning(
        conn === 'reconnect'
          ? 'Conexión inestable · reconectando…'
          : conn === 'warning'
            ? 'Señal débil con el servidor…'
            : '',
      );
    }, 45);
    return () => clearInterval(interval);
  }, [inGame, isOnlineMatch]);

  // Keyboard bindings (WASD/Arrows + Space Boost + Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inGame) {
        setShowLeaveConfirm((v) => !v);
        return;
      }
      const rt = runtimeRef.current;
      if (!rt.active || rt.paused || rt.watching) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
        rt.keys.add(e.key.toLowerCase());
      }
      if (e.key === ' ' || e.key === 'Shift') rt.boost = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const rt = runtimeRef.current;
      rt.keys.delete(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Shift') rt.boost = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [inGame]);

  // Visibility & pagehide safety
  useEffect(() => {
    const onVis = () => {
      const rt = runtimeRef.current;
      if (document.hidden && rt.active) {
        rt.boost = false;
        rt.keys.clear();
        if (rt.local && rt.sim) {
          try {
            localStorage.setItem('legendAuto23', JSON.stringify(rt.sim));
            setHasSavedMatch(true);
          } catch {}
        }
      }
      syncAudioNow();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onVis);
    };
  }, [syncAudioNow]);

  // Touch Joystick & Boost Button Pointer Listeners
  useEffect(() => {
    const stickEl = stickRef.current;
    const boostEl = boostRef.current;
    if (!stickEl || !boostEl) return;

    const updateStick = (clientX: number, clientY: number) => {
      const rect = stickEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const maxR = Math.max(20, rect.width * 0.42);
      const scale = dist > maxR ? maxR / dist : 1;
      runtimeRef.current.stickOffset = [dx * scale, dy * scale];
      if (dist > 4) {
        runtimeRef.current.angle = Math.atan2(dy, dx);
      }
    };

    const onStickDown = (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      runtimeRef.current.stickPointerId = e.pointerId;
      stickEl.setPointerCapture?.(e.pointerId);
      updateStick(e.clientX, e.clientY);
    };
    const onStickMove = (e: PointerEvent) => {
      if (runtimeRef.current.stickPointerId !== e.pointerId) return;
      updateStick(e.clientX, e.clientY);
    };
    const onStickUp = (e: PointerEvent) => {
      if (runtimeRef.current.stickPointerId !== e.pointerId) return;
      runtimeRef.current.stickPointerId = null;
      runtimeRef.current.stickOffset = [0, 0];
    };

    const onBoostDown = (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      runtimeRef.current.boostPointerId = e.pointerId;
      runtimeRef.current.boost = true;
    };
    const onBoostUp = (e: PointerEvent) => {
      if (runtimeRef.current.boostPointerId !== e.pointerId) return;
      runtimeRef.current.boostPointerId = null;
      runtimeRef.current.boost = false;
    };

    stickEl.addEventListener('pointerdown', onStickDown);
    window.addEventListener('pointermove', onStickMove);
    window.addEventListener('pointerup', onStickUp);
    window.addEventListener('pointercancel', onStickUp);
    boostEl.addEventListener('pointerdown', onBoostDown);
    window.addEventListener('pointerup', onBoostUp);
    window.addEventListener('pointercancel', onBoostUp);

    return () => {
      stickEl.removeEventListener('pointerdown', onStickDown);
      window.removeEventListener('pointermove', onStickMove);
      window.removeEventListener('pointerup', onStickUp);
      window.removeEventListener('pointercancel', onStickUp);
      boostEl.removeEventListener('pointerdown', onBoostDown);
      window.removeEventListener('pointerup', onBoostUp);
      window.removeEventListener('pointercancel', onBoostUp);
    };
  }, [inGame]);

  // Main Canvas 60fps Loop (Intro + Menu Background + Live Arena Simulation & 3D/2D Render)
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const arenaTiles = getArenaTiles();
    const demoWorld = Game.world('survival');
    for (let i = 0; i < 6; i++) Game.spawn(demoWorld, `bot${i}`, `Rival ${i + 1}`);

    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const rt = runtimeRef.current;
      const snap = stateSnapRef.current;
      const render30 = render30Ref.current!;

      const w = window.innerWidth || 800;
      const h = window.innerHeight || 600;
      const dpr = Math.min(window.devicePixelRatio || 1, snap.settings.batterySaver ? 1 : 1.5);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }

      if (!frameBudgetRef.current.allow(now, snap.settings.fpsLimit, rt.active)) return;
      const frameStart = performance.now();
      EvolutionDiag38.begin(now);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Determine graphics quality
      const effQuality =
        snap.settings.quality !== 'auto'
          ? snap.settings.quality
          : snap.settings.betaPreset === 'performance'
            ? 'low'
            : snap.settings.betaPreset === 'ultra' || snap.settings.betaPreset === 'high'
              ? 'high'
              : 'medium';

      const want3d =
        snap.settings.graphics30 === '3d' ||
        (snap.settings.graphics30 === 'auto' && !snap.settings.batterySaver && effQuality !== 'low');
      render30.mobileArena37 = w < 900;
      render30.terrainCache35 = snap.settings.betaPreset === 'ultra' || snap.settings.betaPreset === 'high';
      if (want3d) render30.begin(w, h, dpr, effQuality);
      else render30.on = false;

      // 1) Intro Sequence Render
      if (!snap.introDone) {
        ctx.fillStyle = '#071316';
        ctx.fillRect(0, 0, w, h);
        const shot = introShot33(snap.introProgress / 100, w, h);
        const ptsFire = Array.from({ length: 16 }, (_, i) => [
          shot.fire[0] - i * 16 * shot.fire[2],
          shot.fire[1] + Math.sin(i * 0.4 + now * 0.006) * 14,
        ]);
        const ptsIce = Array.from({ length: 16 }, (_, i) => [
          shot.ice[0] + i * 16 * shot.ice[2],
          shot.ice[1] + Math.cos(i * 0.4 + now * 0.006) * 14,
        ]);
        drawWorm(ctx, render30, { active: false, quality: effQuality, battery23: snap.settings.batterySaver }, ptsFire, 0, '#f35e32', 16 * shot.fire[2], true, true);
        drawWorm(ctx, render30, { active: false, quality: effQuality, battery23: snap.settings.batterySaver }, ptsIce, Math.PI, '#55c9ef', 15 * shot.ice[2], true, true);
        if (render30.on) render30.flush(ctx, false);
        EvolutionDiag38.end();
        return;
      }

      // 2) Step Local Simulation (50ms fixed tick)
      if (rt.active && rt.local && rt.sim && !rt.paused) {
        if (rt.keys.size) {
          let kx = 0;
          let ky = 0;
          if (rt.keys.has('arrowleft') || rt.keys.has('a')) kx -= 1;
          if (rt.keys.has('arrowright') || rt.keys.has('d')) kx += 1;
          if (rt.keys.has('arrowup') || rt.keys.has('w')) ky -= 1;
          if (rt.keys.has('arrowdown') || rt.keys.has('s')) ky += 1;
          if (kx || ky) rt.angle = Math.atan2(ky, kx);
        }
        const player = rt.sim.p[rt.id];
        if (player) {
          player.t = rt.angle;
          player.b = rt.boost;
          rt.bestRun = Math.max(rt.bestRun, player.m);
        }
        let steps = 0;
        while (now - rt.lastStep >= 50 && steps < 3) {
          rt.lastStep += 50;
          steps++;
          const stepBegin = performance.now();
          for (const q of Object.values(rt.sim.p)) {
            if (Game.isBot(q)) Game.botSteer(rt.sim, q);
          }
          Game.step(rt.sim);
          EvolutionDiag38.step(performance.now() - stepBegin);

          // Check newly spawned bosses -> audio & cinema
          for (const q of Object.values(rt.sim.p)) {
            if (Game.isKing(q) && !rt.prevBossSet.has(q.id)) {
              rt.prevBossSet.add(q.id);
              triggerCinema(q.name || 'REY DE LA ARENA', '¡EL REY HA APARECIDO!', true, true);
              gameAudio.playBossFx(q.type || 'gold', !snap.settings.soundOn, rt.paused, snap.settings.fxVol);
            }
          }

          // Check win or player death
          const ev = Game.info(rt.sim);
          rt.event = ev;
          if (rt.sim.winner && !defeat) {
            const winMsg = `¡Victoria! Ganador: ${rt.sim.winner.name}`;
            commitOfflineRun(rt.sim.deaths[rt.id] || { reason: 'win', killerId: null, killerName: null }, winMsg);
            openDefeatModal(rt.sim.winner, rt.sim.deaths[rt.id]);
            break;
          }
          if (!rt.sim.p[rt.id] && rt.sim.deaths[rt.id] && !defeat) {
            const cause = rt.sim.deaths[rt.id];
            gameAudio.sfx('dead', snap.settings.fxVol, !snap.settings.soundOn);
            commitOfflineRun(cause);
            openDefeatModal(null, cause);
            break;
          }
        }
        if (now - rt.lastStep > 200) rt.lastStep = now;
        rt.state = { p: rt.sim.p, f: rt.sim.f };
        rt.rank = Object.values(rt.sim.p)
          .filter((q) => !Game.isKing(q))
          .sort((a, b) => b.m - a.m)
          .map((q) => [q.name, q.m, q.badge57 || undefined]);

        // Record replay snapshot every ~150ms
        if (!rt.replayFrames.length || now - rt.replayFrames[rt.replayFrames.length - 1].time > 150) {
          const focus = rt.sim.p[rt.id]?.body[0] || rt.cam || [Game.W / 2, Game.W / 2];
          rt.replayFrames.push({
            time: now,
            cam: [focus[0], focus[1]],
            p: Object.values(rt.sim.p)
              .filter((q) => q.body[0])
              .map((q) => [q.body[0][0], q.body[0][1], q.c, Game.radius(q)]),
          });
          if (rt.replayFrames.length > 26) rt.replayFrames.shift();
        }
      }

      // Menu Background Demo Step
      if (!rt.active) {
        if (now - rt.lastStep >= 50) {
          rt.lastStep = now;
          for (const q of Object.values(demoWorld.p)) {
            if (Game.isBot(q)) Game.botSteer(demoWorld, q);
          }
          Game.step(demoWorld);
          for (let i = 0; i < 6; i++) {
            if (!demoWorld.p[`bot${i}`]) Game.spawn(demoWorld, `bot${i}`, `Rival ${i + 1}`);
          }
        }
      }

      // 3) Render Active World or Demo World
      const worldState = rt.active && rt.state ? rt.state : { p: demoWorld.p, f: demoWorld.f };
      const focusEntity =
        (rt.active
          ? worldState.p[rt.watching && rt.watchId ? rt.watchId : rt.id] ||
            Object.values(worldState.p).find((q) => !Game.isKing(q))
          : Object.values(demoWorld.p)[0]) || null;

      const targetZoom = focusEntity ? Math.max(0.62, Math.min(1.05, 1.02 - Math.sqrt(focusEntity.m) * 0.007)) : 0.85;
      rt.zoom = rt.zoom ? rt.zoom + (targetZoom - rt.zoom) * 0.06 : targetZoom;

      const targetCam: [number, number] =
        rt.freeCam && rt.cam
          ? rt.cam
          : focusEntity?.body[0]
            ? [focusEntity.body[0][0], focusEntity.body[0][1]]
            : [Game.W / 2, Game.W / 2];
      if (!rt.cam) rt.cam = [...targetCam];
      else if (!rt.freeCam) {
        const cf = cameraFactor59(16, !rt.local);
        rt.cam[0] += (targetCam[0] - rt.cam[0]) * cf;
        rt.cam[1] += (targetCam[1] - rt.cam[1]) * cf;
      }

      const vw = w / rt.zoom;
      const vh = h / rt.zoom;
      const vx = rt.cam[0] - vw / 2;
      const vy = rt.cam[1] - vh / 2;

      ctx.save();
      ctx.scale(rt.zoom, rt.zoom);
      ctx.translate(-vx, -vy);

      const useArena = rt.event?.kings73?.arena74 || snap.arena;

      // Terrain
      if (render30.on && render30.terrain31(useArena, vx, vy, vw, vh, ctx, now)) {
        // 3D terrain queued
      } else {
        const tile = arenaTiles[useArena] || arenaTiles.neon;
        if (tile) {
          const pat = EvolutionFPS35.pattern(ctx, tile);
          if (pat) {
            ctx.fillStyle = pat;
            ctx.fillRect(vx, vy, vw, vh);
          }
        }
        Worlds85.draw(ctx, rt.event, useArena, vx, vy, vw, vh, now, effQuality === 'low');
      }

      // Bounds Border & Royale Safe Zone
      const [blo, bhi] = rt.event?.bounds || [0, Game.W];
      ctx.strokeStyle = '#ff6b57aa';
      ctx.lineWidth = 6;
      ctx.strokeRect(blo, blo, bhi - blo, bhi - blo);

      // Local Extra World Entities (Portals, Traps, Pickups, Rare51)
      if (rt.local && rt.sim) {
        draw23World(ctx, render30, rt.sim, now, vx, vy, vw, vh);
        drawDomWorld(ctx, render30, rt.sim, now, vx, vy, vw, vh);
        drawRareMutation51(ctx, rt.sim.rare51, vx, vy, vw, vh, now);
      }

      // Online Kings73 / Hazards
      drawKings73World(ctx, rt.event, vx, vy, vw, vh, now, effQuality, snap.settings.batterySaver);
      for (const hz of rt.event?.hazards || []) {
        if (hz.x < vx - 90 || hz.x > vx + vw + 90 || hz.y < vy - 90 || hz.y > vy + vh + 90) continue;
        ctx.fillStyle = '#87d43f29';
        ctx.strokeStyle = '#b4f467';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, 70, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Fruits
      for (const f of worldState.f) {
        if (f[0] < vx - 30 || f[0] > vx + vw + 30 || f[1] < vy - 30 || f[1] > vy + vh + 30) continue;
        fruitDraw(ctx, render30, effQuality, snap.settings.batterySaver, f, f[0], f[1], now);
      }

      // Worms & Bosses
      for (const q of Object.values(worldState.p)) {
        if (!q.body || !q.body.length || !q.body[0]) continue;
        const head = q.body[0];
        const r = Game.radius(q);
        const king = Game.isKing(q);
        const skinCol =
          q.id === rt.id && rt.local && snap.domPrefs.customColor
            ? snap.domPrefs.customColor
            : q.c || '#43ffd1';
        const cos = q.id === rt.id ? snap.appearance25 : null;
        if (q.type === 'hydra') drawHydraWarnings25(ctx, q, rt.sim?.tick || 0, now);

        drawWorm(
          ctx,
          render30,
          { active: rt.active, quality: effQuality, battery23: snap.settings.batterySaver },
          q.body,
          q.a || 0,
          skinCol,
          r,
          king,
          king,
          false,
          !!q.b,
          0,
          q.total || q.body.length,
          cos,
        );

        if (q.type === 'hydra') drawHydra25(ctx, render30, q, head, q.a || 0, now);
        drawKings73Form(ctx, q, head[0], head[1], q.a || 0, now);
        drawOrnament60(ctx, q, head[0], head[1], q.a || 0, now);
        drawUniversePaint70(ctx, q, head[0], head[1], q.a || 0, now);
        drawEvolution86(ctx, q, head[0], head[1], now);

        if ((q.shieldUntil || 0) > (rt.sim?.tick || 0) || q.shield) {
          ctx.strokeStyle = '#90ffb8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(head[0], head[1], r * 1.45, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Player/Boss Name Label
        const badge = q.founder53 ? 'F' : q.badge57 || null;
        if (badge) {
          drawFounderName54(ctx, q.name || 'Jugador', head[0], head[1] - r - 12, now, badge);
        } else {
          ctx.fillStyle = king ? '#ffdf88' : tint('#ffffff', 0.9);
          ctx.font = king ? 'bold 13px sans-serif' : '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(q.name || 'Jugador', head[0], head[1] - r - 10);
        }
      }

      ctx.restore();

      // Flush WebGL 3D Buffer
      if (render30.on) render30.flush(ctx, effQuality !== 'low');

      // 4) Arena 2D HUD Canvas Layer (Joystick, Boost, Minimap)
      if (rt.active && focusEntity) {
        drawArenaHUD(
          ctx,
          {
            w,
            h,
            arena: useArena,
            controlOpacity: snap.settings.controlOpacity,
            controlTheme: snap.settings.controlTheme,
            leftHand: snap.settings.leftHanded,
            boostActive: rt.boost,
            stickOffset: rt.stickOffset,
            stickEl: stickRef.current,
            boostEl: boostRef.current,
            attackVisible: !!rt.event?.kings73,
            local: rt.local,
            markers41: rt.markers41,
            state: worldState,
            sim: rt.sim,
            event: rt.event,
            id: rt.id,
            controlRects39: controlRectsRef.current,
          },
          focusEntity,
          now,
        );
      }

      // Performance tracking & HUD React Sync (~every 180ms)
      EvolutionFPS35.sample(render30, now, 16.7, Object.values(worldState.p).some((q) => Game.isKing(q)));
      const workMs = performance.now() - frameStart;
      frameBudgetRef.current.record(workMs, rt.active, snap.settings.fpsLimit);
      EvolutionDiag38.end();

      if (rt.active && now - rt.lastHudSync > 180) {
        rt.lastHudSync = now;
        const me = worldState.p[rt.id];
        if (me) {
          setHudText(`Masa: ${Math.round(me.m)} · Energía: ${Math.round(me.energy ?? 100)}%`);
          setPowerLabel(me.power ? me.power.toUpperCase() : null);
        }
        const ev = rt.event;
        if (ev?.kings73) {
          setKings73State(ev.kings73);
          const bossHp = ev.kings73.bosses
            .map((b) => `${b.name}: ${Math.max(0, Math.round(b.hp))}/${b.maxHp}`)
            .join(' · ');
          setKingsHudText(
            `Mundo ${(ev.kings73.world74 || 0) + 1} · ${ev.kings73.worldName74 || 'Expedición'}${bossHp ? `\n${bossHp}` : ''}`,
          );
          setEventText(ev.kings73.portal74 ? '¡PUERTA ABIERTA!' : bossHp ? 'COMBATE DE REYES' : 'EXPEDICIÓN');
          setEventDanger(!!bossHp);
        } else {
          setKings73State(null);
          setKingsHudText('');
          const liveKing = Object.values(worldState.p).find((q) => Game.isKing(q));
          if (liveKing) {
            setEventText(`⚠ ${liveKing.name || 'REY'}`);
            setEventDanger(true);
          } else {
            setEventText(modeNames[snap.mode] || snap.mode);
            setEventDanger(false);
          }
        }
        if (ev?.connected56 != null) {
          setMatchCountText(`${ev.connected56}/${ev.capacity56 || 10} jugadores`);
        } else {
          setMatchCountText('');
        }
        const limit = snap.fullRank ? 12 : 5;
        setRankText(
          rt.rank
            .slice(0, limit)
            .map((r, i) => `#${i + 1} ${r[0]} · ${Math.round(r[1])}`)
            .join('\n'),
        );
        if (rt.sim?.legends && me) {
          setLootText(
            `Monedas: +${Math.floor(rt.bestRun / 25) + (me.extraCoins || 0)} · Bajas: ${me.kills || 0}`,
          );
        }
        if (rt.chapterIdx !== null && rt.sim && me) {
          const ch = Legends.chapters[rt.chapterIdx];
          if (ch) {
            const val = Math.floor(Number((me as any)[ch[3]] || 0));
            setLegendHudText(`Cap. ${rt.chapterIdx + 1}: ${val}/${ch[4]}`);
          }
        } else if (!rt.sim?.legends) {
          setLegendHudText('');
        }
        if (snap.settings.diagEnabled) {
          const rep = EvolutionDiag38.report();
          if (rep) {
            setDiagText(`FPS ${Math.round(rep.fps)} · Draw ${rep.draw?.avg.toFixed(1) ?? '-'}ms · ${render30.on ? '3D' : '2D'}`);
          }
        } else {
          setDiagText('');
        }
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [commitOfflineRun, defeat, openDefeatModal, triggerCinema]);

  // Replay Modal Canvas Loop
  useEffect(() => {
    if (!replayOpen || !replayCanvasRef.current) return;
    const cv = replayCanvasRef.current;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const frames = runtimeRef.current.replayFrames;
    if (!frames.length) return;
    let idx = 0;
    const timer = setInterval(() => {
      const f = frames[idx % frames.length];
      idx++;
      ctx.fillStyle = '#09151e';
      ctx.fillRect(0, 0, cv.width, cv.height);
      const scale = 0.45;
      for (const [px, py, col, r] of f.p) {
        const sx = cv.width / 2 + (px - f.cam[0]) * scale;
        const sy = cv.height / 2 + (py - f.cam[1]) * scale;
        ctx.fillStyle = col || '#43ffd1';
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(3, r * scale), 0, Math.PI * 2);
        ctx.fill();
      }
    }, 150);
    return () => clearInterval(timer);
  }, [replayOpen]);

  // Canvas Pointer Steering (outside stick/boost)
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rt = runtimeRef.current;
    if (!rt.active || rt.paused) return;
    if (rt.freeCam) {
      rt.dragCamPointerId = e.pointerId;
      rt.dragCamStart = [e.clientX, e.clientY];
      return;
    }
    if (rt.watching) return;
    const w = window.innerWidth || 800;
    const h = window.innerHeight || 600;
    rt.angle = Math.atan2(e.clientY - h / 2, e.clientX - w / 2);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rt = runtimeRef.current;
    if (!rt.active || rt.paused) return;
    if (rt.freeCam && rt.dragCamPointerId === e.pointerId && rt.cam) {
      const dx = e.clientX - rt.dragCamStart[0];
      const dy = e.clientY - rt.dragCamStart[1];
      rt.dragCamStart = [e.clientX, e.clientY];
      rt.cam = [
        Math.max(0, Math.min(Game.W, rt.cam[0] - dx / rt.zoom)),
        Math.max(0, Math.min(Game.W, rt.cam[1] - dy / rt.zoom)),
      ];
      return;
    }
    if (!rt.watching && e.buttons > 0) {
      const w = window.innerWidth || 800;
      const h = window.innerHeight || 600;
      rt.angle = Math.atan2(e.clientY - h / 2, e.clientX - w / 2);
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (runtimeRef.current.dragCamPointerId === e.pointerId) {
      runtimeRef.current.dragCamPointerId = null;
    }
  };

  // Menu Actions
  const handleSaveOfflineGame = () => {
    const rt = runtimeRef.current;
    if (!rt.local) {
      rt.socket?.send(JSON.stringify({ type: 'saveCheckpoint86' }));
      return;
    }
    if (!rt.sim) return;
    try {
      localStorage.setItem('legendSaved', JSON.stringify(rt.sim));
      setHasSavedMatch(true);
      flashNotice('Partida guardada localmente.');
    } catch {
      flashNotice('No se pudo guardar.');
    }
  };

  const handleExportBackup = () =>
    JSON.stringify({
      tag: 'EVOLUTION23',
      nick,
      skin,
      arena,
      bestMass,
      legend,
      progress23,
      profile,
      domPrefs,
      appearance25,
    });

  const handleImportBackup = (raw: string) => {
    try {
      const d = JSON.parse(raw);
      if (d?.tag !== 'EVOLUTION23') return false;
      if (typeof d.nick === 'string') setNick(d.nick);
      if (typeof d.skin === 'string') setSkin(d.skin);
      if (typeof d.arena === 'string') setArena(d.arena);
      if (typeof d.bestMass === 'number') setBestMass(d.bestMass);
      if (d.legend) setLegend(d.legend);
      if (d.progress23) setProgress23(d.progress23);
      if (d.profile) setProfile(d.profile);
      if (d.domPrefs) setDomPrefs(d.domPrefs);
      if (d.appearance25) setAppearance25(d.appearance25);
      return true;
    } catch {
      return false;
    }
  };

  const handlePlayBossRoar = (type: BossAudioType) => {
    try {
      const a = new Audio(bossAsset(type, 'roar'));
      a.volume = Math.max(0.2, settings.fxVol);
      a.play().catch(() => {});
    } catch {}
  };

  const level60 = cloudProfile?.level60 ?? Math.min(100, Math.floor((profile.xp || 0) / 100) + 1);
  const heroDisplayName = cloudProfile?.display53 || cloudProfile?.name || nick || 'Jugador';
  const heroRole = cloudProfile?.founder53 ? 'F' : cloudProfile?.badge57 || null;
  const bestDescNote = bestiaryBossDescs51[0];
  void bestDescNote;

  return (
    <>
      <canvas
        id="cv"
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
      />

      <audio ref={trackRef} id="track" loop preload="auto" />

      <MainMenu
        visible={!inGame && !lobby && introDone}
        lang={settings.lang}
        nick={nick}
        onNickChange={setNick}
        activePanel={activePanel}
        onSetPanel={setActivePanel}
        cloudSubTab={cloudSubTab}
        onSetCloudSubTab={setCloudSubTab}
        legendTab={legendTab}
        onSetLegendTab={setLegendTab}
        mode={mode}
        onSelectMode={setMode}
        arena={arena}
        onSelectArena={setArena}
        skin={skin}
        onSelectSkin={(s) => {
          setSkin(s);
          setProgress23((prev) => ({ ...prev, equipped: s === 'auto' ? null : s }));
        }}
        statusText={statusText}
        resultText={resultText}
        onlineStatus={onlineStatus}
        connecting={connecting}
        roomCode={roomCode}
        onRoomCodeChange={setRoomCode}
        serverUrl={serverUrl}
        onServerUrlChange={setServerUrl}
        officialServer={!!officialServer}
        savedFriends={savedFriends}
        onRemoveSavedFriend={(n) => setSavedFriends((prev) => prev.filter((x) => x !== n))}
        accountToken={accountToken}
        cloudProfile={cloudProfile}
        profile={profile}
        bestMass={bestMass}
        legend={legend}
        progress23={progress23}
        domPrefs={domPrefs}
        appearance25={appearance25}
        equippedMutation={progress23.equipped}
        onSelectMutation={(k) => setProgress23((prev) => ({ ...prev, equipped: k }))}
        role80={role80}
        onRole80Change={setRole80}
        nightmare80={nightmare80}
        onNightmare80Change={setNightmare80}
        party74={party74}
        onParty74Change={setParty74}
        element73={element73}
        onElement73Change={setElement73}
        settings={settings}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        render30={render30Ref.current!}
        hasSavedMatch={hasSavedMatch}
        onPlaySolo={() => startOfflineMatch()}
        onQuickMode={(m) => {
          setMode(m);
          connectOnline('quick', '', { modeOverride: m, expedition74: false });
        }}
        onPublicRoom={() => connectOnline('quick')}
        onCreateRoom={() => connectOnline('create')}
        onCreateTournament={() => connectOnline('create', '', { tournament: true, expedition74: false })}
        onJoinRoom={() => connectOnline('join', roomCode.trim().toUpperCase())}
        onCancelConnect={() => {
          if (runtimeRef.current.joinTimer) clearTimeout(runtimeRef.current.joinTimer);
          runtimeRef.current.socket?.close();
          runtimeRef.current.socket = null;
          setConnecting(false);
          setOnlineStatus('Conexión cancelada.');
        }}
        onOpenFriendsOverlay={() => setFriendsOpen(true)}
        onOpenAuthModal={(m) => {
          setAuthInitialMode(m);
          setAuthModalOpen(true);
        }}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        onUpdateCloudProfile={setCloudProfile}
        onCloudAction={doCloudAction}
        onCloudRequest={doCloudRequest}
        onAcceptInvite={(code) => {
          setRoomCode(code);
          connectOnline('join', code);
        }}
        onBuyOrEquipShopSkin={(color, price) => {
          const owned = legend.owned.includes(color) || progress23.unlocked.includes(color);
          if (!owned) {
            setLegend((prev) => ({
              ...prev,
              coins: Math.max(0, prev.coins - price),
              owned: [...prev.owned, color],
            }));
          }
          setSkin(color);
          setProgress23((prev) => ({ ...prev, equipped: color }));
        }}
        onClaimDailyMission={(key, reward) => {
          setLegend((prev) =>
            prev.claimed.includes(key)
              ? prev
              : { ...prev, coins: prev.coins + reward, claimed: [...prev.claimed, key] },
          );
        }}
        onStartChapter={(index) => {
          const ch = Legends.chapters[index];
          if (!ch) return;
          startOfflineMatch({ arenaOverride: ch[1], modeOverride: ch[2], chapterIdx: index });
        }}
        onResumeSavedMatch={() => {
          const raw = localStorage.getItem('legendSaved') || localStorage.getItem('legendAuto23');
          if (!raw) return;
          try {
            const sim = JSON.parse(raw) as SimWorld;
            startOfflineMatch({ savedSim: sim });
          } catch {}
        }}
        onPlayBossRoar={handlePlayBossRoar}
        onStartPractice={() =>
          startOfflineMatch({ modeOverride: 'survival', difficultyOverride: 'easy', practiceEasy: true })
        }
        onUpdateDomPrefs={(patch) => setDomPrefs((prev) => ({ ...prev, ...patch }))}
        onUpdateAppearance25={(patch) => setAppearance25((prev) => ({ ...prev, ...patch }))}
        onStartCustomMatch={() => startOfflineMatch({ modeOverride: 'custom' })}
        onOpenControlEditor={() => setShowControlEditor(true)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      <GamePlayOverlay
        visible={inGame}
        lang={settings.lang}
        watching={runtimeRef.current.watching}
        originClean={settings.originClean}
        isOnline={isOnlineMatch}
        graphics30={settings.graphics30}
        hudText={hudText}
        rankText={rankText}
        eventText={eventText}
        eventDanger={eventDanger}
        matchCountText={matchCountText}
        lootText={lootText}
        legendHudText={legendHudText}
        kings73={kings73State}
        kingsHudText={kingsHudText}
        element73={element73}
        attackCooldown={attackCooldown}
        rescueTargetName={rescueTargetName}
        evo86={evo86State}
        pingText={pingText}
        pingLevel={pingLevel}
        powerLabel={powerLabel}
        diagText={diagText}
        noticeText={noticeText}
        newsToast={newsToast}
        matchWarning={matchWarning}
        partyWarning={partyWarning}
        originBanner={originBanner}
        originKills={originKills}
        victoryBanner={victoryBanner}
        cinema={cinema}
        cinemaPortraitRef={cinemaPortraitRef}
        paused={paused}
        photoMode={photoMode}
        showLeaveConfirm={showLeaveConfirm}
        showControlEditor={showControlEditor}
        controlLayout={controlLayout}
        controlSize={settings.controlSize}
        controlOpacity={settings.controlOpacity}
        leftHanded={settings.leftHanded}
        defeat={defeat}
        spectatorLabel={spectatorLabel}
        freeCamera={freeCamera}
        replayOpen={replayOpen}
        replayCanvasRef={replayCanvasRef}
        incomingInvite={incomingInvite}
        voiceMicOn={voiceMicOn}
        voiceMuted={voiceMuted}
        voiceStatus={voiceStatus}
        stickRef={stickRef}
        boostRef={boostRef}
        onToggleFullRank={() => setFullRank((v) => !v)}
        onSaveGame={handleSaveOfflineGame}
        onCycleGraphics={() =>
          setSettings((prev) => ({
            ...prev,
            graphics30: prev.graphics30 === 'auto' ? '3d' : prev.graphics30 === '3d' ? '2d' : 'auto',
          }))
        }
        onEnterPhotoMode={() => {
          setPaused(false);
          setPhotoMode(true);
        }}
        onExitPhotoMode={() => setPhotoMode(false)}
        onShareRoom={() => {
          if (navigator.clipboard && runtimeRef.current.room) {
            navigator.clipboard.writeText(runtimeRef.current.room).catch(() => {});
          }
          flashNotice(`Código de sala: ${runtimeRef.current.room}`);
        }}
        onOpenFriends={() => setFriendsOpen(true)}
        onRequestLeave={() => setShowLeaveConfirm(true)}
        onStayInMatch={() => setShowLeaveConfirm(false)}
        onConfirmQuit={() => exitToMenu()}
        onPause={() => {
          runtimeRef.current.paused = true;
          setPaused(true);
          syncAudioNow();
        }}
        onResume={() => {
          runtimeRef.current.paused = false;
          runtimeRef.current.lastStep = performance.now();
          setPaused(false);
          syncAudioNow();
        }}
        onUsePower={() => {
          const rt = runtimeRef.current;
          if (rt.local && rt.sim) {
            Legends.use(rt.sim, rt.sim.p[rt.id]);
          } else {
            rt.socket?.send(JSON.stringify({ type: 'power' }));
          }
        }}
        onAttack73={() => {
          if (attackCooldown > 0) return;
          runtimeRef.current.socket?.send(JSON.stringify({ type: 'attack73' }));
          setAttackCooldown(3);
          const t = setInterval(() => {
            setAttackCooldown((c) => {
              if (c <= 1) {
                clearInterval(t);
                return 0;
              }
              return c - 1;
            });
          }, 1000);
        }}
        onRescue80={() => {
          runtimeRef.current.socket?.send(JSON.stringify({ type: 'rescue80' }));
          setRescueTargetName(null);
        }}
        onEvoTransform={(form) => {
          runtimeRef.current.socket?.send(JSON.stringify({ type: 'evo86', action: 'form', form }));
        }}
        onEvoEmote={(emote) => {
          runtimeRef.current.socket?.send(JSON.stringify({ type: 'evo86', action: 'emote', emote }));
        }}
        onToggleMic={handleToggleMic}
        onToggleVoiceMute={() => setVoiceMuted((v) => !v)}
        onReplayOpen={() => setReplayOpen(true)}
        onReplayClose={() => setReplayOpen(false)}
        onWatchAny={() => {
          const rt = runtimeRef.current;
          rt.watching = true;
          const first = Object.values(rt.state?.p || {}).find((q) => !Game.isKing(q));
          rt.watchId = first?.id || null;
          setSpectatorLabel(first?.name || 'Arena');
        }}
        onWatchKiller={() => {
          const rt = runtimeRef.current;
          rt.watching = true;
          rt.watchId = rt.killerWatchId;
          const target = rt.killerWatchId ? rt.state?.p?.[rt.killerWatchId] : null;
          setSpectatorLabel(target?.name || 'Rival');
        }}
        onRevive={() => {
          const rt = runtimeRef.current;
          if (rt.local && rt.sim) {
            Game.revive(rt.sim, rt.id, nick || 'Jugador', selectedSkinColor());
            setDefeat(null);
            rt.watching = false;
            setSpectatorLabel(null);
          } else {
            rt.socket?.send(JSON.stringify({ type: 'revive' }));
          }
        }}
        onRematch={() => {
          runtimeRef.current.socket?.send(JSON.stringify({ type: 'lobbyRematch' }));
        }}
        onDeathExit={() => exitToMenu()}
        onSpectatorNext={() => {
          const rt = runtimeRef.current;
          const list = Object.values(rt.state?.p || {}).filter((q) => !Game.isKing(q));
          if (!list.length) return;
          const curIdx = list.findIndex((q) => q.id === rt.watchId);
          const next = list[(curIdx + 1) % list.length];
          rt.watchId = next.id;
          rt.freeCam = false;
          setFreeCamera(false);
          setSpectatorLabel(next.name);
        }}
        onSpectatorFreeCam={() => {
          const next = !freeCamera;
          runtimeRef.current.freeCam = next;
          setFreeCamera(next);
        }}
        onSpectatorBack={() => {
          runtimeRef.current.watching = false;
          runtimeRef.current.freeCam = false;
          setFreeCamera(false);
          setSpectatorLabel(null);
        }}
        onAcceptInvite={() => {
          const inv = incomingInvite;
          setIncomingInvite(null);
          if (inv) {
            exitToMenu();
            setRoomCode(inv.code);
            connectOnline('join', inv.code);
          }
        }}
        onDeclineInvite={() => setIncomingInvite(null)}
        onUpdateControlLayout={(next) => setControlLayout(next)}
        onResetControlLayout={() => setControlLayout(DEFAULT_LAYOUT)}
        onCloseControlEditor={() => setShowControlEditor(false)}
      />

      <LobbyModal
        lobby={lobby}
        playerId={runtimeRef.current.id}
        accountToken={accountToken}
        error={lobbyError}
        pendingFriendCount={friendsData.requests.length}
        onSend={(msg) => runtimeRef.current.socket?.send(JSON.stringify(msg))}
        onAddFriend={async (player) => {
          setSavedFriends((prev) => [...new Set([...prev, player.name])]);
          if (!accountToken) return true;
          try {
            await doCloudAction('friendAdd', { friend: player.publicId || player.name });
            refreshFriends();
            return true;
          } catch {
            return false;
          }
        }}
        onOpenFriends={() => setFriendsOpen(true)}
        onExitRequest={() => exitToMenu()}
      />

      <FriendsOverlay
        open={friendsOpen}
        tab={friendsTab}
        data={friendsData}
        found={friendSearchResult}
        inspected={inspectedFriend}
        returnTab={friendsReturnTab}
        notice={friendsNotice}
        working={friendsWorking}
        loggedIn={!!accountToken}
        inLobby={!!lobby}
        canInvite={!!(lobby?.code || runtimeRef.current.room) && inGame}
        activeMatch={inGame}
        roomCode={lobby?.code || runtimeRef.current.room || ''}
        fxVol={settings.fxVol}
        muted={!settings.soundOn}
        toastItem={friendsToast}
        onClose={() => {
          setFriendsOpen(false);
          setFriendsNotice('');
        }}
        onTabChange={(t) => {
          setFriendsNotice('');
          setFriendsTab(t);
        }}
        onInspect={(p, from) => {
          setFriendsReturnTab(from);
          setInspectedFriend(p);
          setFriendsTab('profile');
        }}
        onSearch={async (query) => {
          if (!query.trim()) {
            setFriendSearchResult(null);
            return;
          }
          setFriendsWorking(true);
          setFriendsNotice('');
          try {
            const res = await doCloudAction('friendSearch', { query: query.trim() });
            setFriendSearchResult(res?.user || null);
            if (!res?.user) setFriendsNotice('No se encontró ningún jugador.');
          } catch (e: any) {
            setFriendsNotice(e?.message || 'Error buscando jugador.');
          } finally {
            setFriendsWorking(false);
          }
        }}
        onPerform={async (action, payload) => {
          if (action === 'join' && payload?.room) {
            setFriendsOpen(false);
            if (inGame) exitToMenu();
            const code = String(payload.room).toUpperCase();
            setRoomCode(code);
            connectOnline('join', code);
            return;
          }
          if (!accountToken) {
            setFriendsOpen(false);
            setAuthInitialMode('login');
            setAuthModalOpen(true);
            return;
          }
          setFriendsWorking(true);
          setFriendsNotice('');
          try {
            await doCloudAction(action, payload);
            await refreshFriends();
            if (action === 'friendInvite') setFriendsNotice('Invitación enviada.');
            if (action === 'friendRequest') setFriendsNotice('Solicitud enviada.');
          } catch (e: any) {
            setFriendsNotice(e?.message || 'No se pudo completar la acción.');
          } finally {
            setFriendsWorking(false);
          }
        }}
        onToastClick={() => {
          const t = friendsToast;
          setFriendsToast(null);
          if (t?.code) {
            if (inGame) exitToMenu();
            setRoomCode(t.code);
            connectOnline('join', t.code);
          } else {
            setFriendsTab('inbox');
            setFriendsOpen(true);
          }
        }}
      />

      <IntroOverlay
        percent={Math.round(introProgress)}
        shot={introShot}
        eyebrow={`${heroDisplayName}${heroRole ? ` [${heroRole}]` : ''} · Nv. ${level60}`}
        tip={introStatus}
        fading={introProgress >= 100 && !introDone}
        hidden={introDone}
      />

      <OriginGateModal
        open={authModalOpen}
        mode={authInitialMode}
        statusText={authStatus}
        busy={authBusy}
        onModeChange={(m) => {
          setAuthStatus('');
          setAuthInitialMode(m);
        }}
        onSubmit={async (payload) => {
          setAuthBusy(true);
          setAuthStatus('');
          try {
            const res = await doCloudRequest<any>(payload.action, {
              name: payload.name,
              password: payload.password,
              email: payload.email,
              founderCode: payload.founderCode,
            });
            if (payload.action === 'register') {
              setAuthBusy(false);
              return { ok: true, registered: true };
            }
            if (res?.token && res?.profile) {
              handleLoginSuccess(res.token, res.profile);
              setAuthBusy(false);
              return { ok: true };
            }
            setAuthStatus('Respuesta inesperada del servidor.');
          } catch (e: any) {
            setAuthStatus(e?.message || 'Error al conectar con el servidor.');
          }
          setAuthBusy(false);
          return { ok: false };
        }}
        onContinueGuest={() => {
          setAuthModalOpen(false);
          setAuthDismissed(true);
        }}
        onRecoverPassword={() => {
          setAuthModalOpen(false);
          setAuthDismissed(true);
          setActivePanel('community52');
        }}
      />

      {false && tr('Volver', settings.lang)}
    </>
  );
};

export default App;
