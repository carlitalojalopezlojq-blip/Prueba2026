import React, { useEffect, useRef, useState } from 'react';
import { bossAudioTypes } from '../../game/bossAudio';
import { Domination, Game, Legends, Mutations } from '../../game/engine';
import { bestiaryBossDescs51, missions22 } from '../../game/gameData';
import type { Renderer3D } from '../../game/render3d';
import { drawCosmeticPreview, drawTrophy25 } from '../../game/sprites';
import type {
  Appearance25,
  BossAudioType,
  DomPrefs,
  HornStyle,
  LegendData,
  LegendTab,
  LocalProfile,
  Progress23,
} from '../../game/types';

interface LegendsPanelProps {
  tab: LegendTab;
  onTabChange: (t: LegendTab) => void;
  legend: LegendData;
  progress23: Progress23;
  profile: LocalProfile;
  domPrefs: DomPrefs;
  appearance25: Appearance25;
  equippedMutation: string | null;
  selectedColor: string;
  render30: Renderer3D;
  hasSavedMatch: boolean;
  onBuyOrEquipShopSkin: (color: string, price: number, name: string) => void;
  onClaimDailyMission: (key: string, reward: number) => void;
  onStartChapter: (index: number) => void;
  onResumeSavedMatch: () => void;
  onSelectMutation: (key: string) => void;
  onPlayBossRoar: (type: BossAudioType) => void;
  onStartPractice: () => void;
  onUpdateDomPrefs: (patch: Partial<DomPrefs>) => void;
  onUpdateAppearance25: (patch: Partial<Appearance25>) => void;
  onStartCustomMatch: () => void;
  onOpenFruitbook: () => void;
  onOpenRank: () => void;
}

const SWATCH_COLORS = ['#70ffd6', '#d94842', '#e5bd50', '#7c8cf1', '#5b505f', '#e79fcd'];
const EYE_COLORS = ['#0d1820', '#51d9ff', '#ffcb56', '#ea6253', '#b37dff'];
const HORN_LABELS: [HornStyle, string][] = [
  ['none', 'Sin cuernos'],
  ['bone', 'Cuernos óseos'],
  ['crystal', 'Cuernos cristal'],
];

export const LegendsPanel: React.FC<LegendsPanelProps> = ({
  tab,
  onTabChange,
  legend,
  progress23,
  profile,
  domPrefs,
  appearance25,
  equippedMutation,
  selectedColor,
  render30,
  hasSavedMatch,
  onBuyOrEquipShopSkin,
  onClaimDailyMission,
  onStartChapter,
  onResumeSavedMatch,
  onSelectMutation,
  onPlayBossRoar,
  onStartPractice,
  onUpdateDomPrefs,
  onUpdateAppearance25,
  onStartCustomMatch,
  onOpenFruitbook,
  onOpenRank,
}) => {
  const [notice, setNotice] = useState('');
  const [roarNotice, setRoarNotice] = useState(
    'Toca Rugido en cada rey para escuchar su entrada oficial.',
  );
  const [trophyFocus, setTrophyFocus] = useState<'all' | '0' | '1' | '2'>('all');
  const [spinTrophy, setSpinTrophy] = useState(true);
  const trophyAngleRef = useRef(0.35);
  const trophyDragRef = useRef<number | null>(null);
  const trophyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cosmeticCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const playerLevel = Math.floor(profile.xp / 100) + 1;
  const effectiveColor =
    domPrefs.customColor || (selectedColor && selectedColor !== 'auto' ? selectedColor : '#43ffd1');

  useEffect(() => {
    if (tab !== 'dom') return;
    const cv = cosmeticCanvasRef.current;
    if (!cv) return;
    drawCosmeticPreview(cv, effectiveColor, appearance25);
  }, [tab, effectiveColor, appearance25]);

  useEffect(() => {
    if (tab !== 'trophy') return;
    const cv = trophyCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    const counts: [number, number, number] = [
      legend.stats.bossKills || 0,
      progress23.fruits.length || 0,
      legend.chapter || 0,
    ];
    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (spinTrophy && trophyDragRef.current === null) {
        trophyAngleRef.current += dt * 0.7;
      }
      const focusIdx = trophyFocus === 'all' ? -1 : Number(trophyFocus);
      const tSec = now / 1000;
      if (render30.begin(cv.width, cv.height, 1, 'medium')) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        render30.galleryMesh(tSec, trophyAngleRef.current, counts, focusIdx);
        render30.flush(ctx, true);
      } else {
        drawTrophy25(cv, counts);
      }
      raf = requestAnimationFrame(drawFrame);
    };
    raf = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(raf);
  }, [tab, spinTrophy, trophyFocus, legend.stats.bossKills, legend.chapter, progress23.fruits.length, render30]);

  const allBestiaryBosses = [
    ...Game.bosses,
    { type: 'apocalypse', name: 'APOCALIPSIS', c: '#a31e39' },
    ...Domination.titans.map((t) => ({ type: t[0], name: t[1], c: t[2] })),
  ];

  return (
    <div id="legendPanel">
      <h2 id="legendTitle">EVOLUTION LEGENDS</h2>
      <p id="legendWallet">
        Monedas: {legend.coins} · Capítulo {legend.chapter + 1}/{Legends.chapters.length}
      </p>
      <div className="premiumTabs51">
        {(
          [
            ['shop', 'Tienda'],
            ['missions', 'Misiones'],
            ['story', 'Historia'],
            ['lab', 'Laboratorio'],
            ['beast', 'Bestiario'],
            ['trophy', 'Trofeos'],
            ['tutorial', 'Guía'],
            ['dom', 'Personalizar'],
          ] as [LegendTab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={tab === k ? 'selected' : undefined}
            onClick={() => {
              setNotice('');
              onTabChange(k);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && <p id="legendNotice">{notice}</p>}

      {tab === 'shop' && (
        <div id="legendContent">
          <p>Desbloquea aspectos exclusivos jugando y acumulando monedas.</p>
          {Legends.shop.map(([name, color, price]) => {
            const owned = legend.owned.includes(color) || progress23.unlocked.includes(color);
            const equipped = progress23.equipped === color || selectedColor === color;
            const lockedApo = color === '#861a39' && !owned;
            return (
              <div key={color} className="premiumCard51">
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 10,
                    background: color,
                    border: '2px solid #eed18e',
                    flex: 'none',
                  }}
                />
                <div>
                  <strong>{name}</strong>
                  <p>
                    {owned
                      ? equipped
                        ? 'Equipado actualmente'
                        : 'Desbloqueado en tu colección'
                      : lockedApo
                        ? 'Recompensa al derrotar a Apocalipsis'
                        : `Precio: ${price} monedas`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={lockedApo || (!owned && legend.coins < price)}
                  onClick={() => {
                    if (!owned && legend.coins < price) {
                      setNotice(`Necesitas ${price} monedas.`);
                      return;
                    }
                    onBuyOrEquipShopSkin(color, price, name);
                    setNotice(owned ? `${name} equipado.` : `${name} adquirido y equipado.`);
                  }}
                >
                  {equipped ? 'Equipado' : owned ? 'Equipar' : lockedApo ? 'Bloqueado' : `Comprar (${price})`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'missions' && (
        <div id="legendContent">
          <p>Misiones diarias ({legend.day}) y logros de carrera.</p>
          {missions22.map(([key, title, target, reward]) => {
            const cur = Math.min(target, legend.daily[key] || 0);
            const claimed = legend.claimed.includes(key);
            const ready = cur >= target && !claimed;
            return (
              <div key={key} className="premiumCard51">
                <div>
                  <strong>{title}</strong>
                  <p>
                    Progreso: {cur} / {target} · Recompensa: {reward} monedas
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => {
                    onClaimDailyMission(key, reward);
                    setNotice(`Recompensa reclamada: +${reward} monedas.`);
                  }}
                >
                  {claimed ? 'Reclamada' : ready ? 'Reclamar' : `${cur}/${target}`}
                </button>
              </div>
            );
          })}
          <p>
            Logros · Primer rey: {(legend.stats.bossKills || 0) >= 1 ? 'Completado' : 'Pendiente'} ·
            Coleccionista (25 frutas): {progress23.fruits.length}/25 · Guardián (5 capítulos):{' '}
            {Math.min(5, legend.chapter)}/5
          </p>
        </div>
      )}

      {tab === 'story' && (
        <div id="legendContent">
          <p>Campaña offline por capítulos. Supera el objetivo en una partida para avanzar.</p>
          {hasSavedMatch && (
            <button type="button" onClick={onResumeSavedMatch}>
              Reanudar partida guardada
            </button>
          )}
          {Legends.chapters.map(([title, arena, mode, stat, target], i) => {
            const done = i < legend.chapter;
            const locked = i > legend.chapter;
            return (
              <div key={title} className="premiumCard51">
                <div>
                  <strong>
                    Capítulo {i + 1}: {title}
                  </strong>
                  <p>
                    Arena: {arena} · Modo: {mode} · Meta: {stat === 'm' ? `${target} masa` : `${target} ${stat}`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onStartChapter(i)}
                >
                  {done ? 'Repetir' : locked ? 'Bloqueado' : 'Jugar'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'lab' && (
        <div id="legendContent" className="mutationGrid54">
          <p>Mutaciones genéticas encontradas con Fruta genética o cofres en partida.</p>
          {Mutations.mutations.map(([key, name, color, desc]) => {
            const unlocked = progress23.unlocked.includes(key);
            const selected = equippedMutation === key;
            return (
              <button
                key={key}
                type="button"
                disabled={!unlocked}
                className={`mutationCard54${selected ? ' selected' : ''}`}
                style={{ '--mutation54': color } as React.CSSProperties}
                onClick={() => {
                  onSelectMutation(key);
                  setNotice(`Mutación ${name} equipada.`);
                }}
              >
                <span className="mutationGem54">✦</span>
                <strong>{name}</strong>
                <small>{desc}</small>
                <span className="mutationState54">
                  {selected ? 'EQUIPADA' : unlocked ? 'DESBLOQUEADA' : 'BLOQUEADA'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'beast' && (
        <div id="legendContent">
          <p>{roarNotice}</p>
          {allBestiaryBosses.map((b, i) => {
            const audioType = bossAudioTypes[i] || 'gold';
            return (
              <div key={`${b.type}-${i}`} className="premiumCard51">
                <img src={`/premium-art/boss-${i}.svg`} alt={b.name} />
                <div>
                  <strong>{b.name}</strong>
                  <p>{bestiaryBossDescs51[i] || 'Jefe de la arena'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRoarNotice(`Reproduciendo rugido: ${b.name}`);
                    onPlayBossRoar(audioType);
                  }}
                >
                  Rugido
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'trophy' && (
        <div id="legendContent">
          <p>
            Sala 3D de trofeos · {legend.stats.bossKills || 0} jefes derrotados ·{' '}
            {progress23.fruits.length}/{Game.fruits.length} frutas descubiertas · Capítulo{' '}
            {legend.chapter + 1}
          </p>
          <canvas
            ref={trophyCanvasRef}
            width={720}
            height={330}
            style={{ width: '100%', height: 'auto', borderRadius: 12, background: '#07121b', cursor: 'grab' }}
            onPointerDown={(e) => {
              trophyDragRef.current = e.clientX;
            }}
            onPointerMove={(e) => {
              if (trophyDragRef.current === null) return;
              const dx = e.clientX - trophyDragRef.current;
              trophyDragRef.current = e.clientX;
              trophyAngleRef.current += dx * 0.012;
            }}
            onPointerUp={() => {
              trophyDragRef.current = null;
            }}
            onPointerLeave={() => {
              trophyDragRef.current = null;
            }}
          />
          <div className="premiumTabs51">
            <button type="button" onClick={() => setSpinTrophy((s) => !s)}>
              {spinTrophy ? 'Pausar giro' : 'Girar'}
            </button>
            <button
              type="button"
              onClick={() => {
                trophyAngleRef.current = 0.35;
                setTrophyFocus('all');
              }}
            >
              Centrar
            </button>
            {(
              [
                ['all', 'Todos'],
                ['0', 'Rey dorado'],
                ['1', 'Fruta mítica'],
                ['2', 'Corona'],
              ] as ['all' | '0' | '1' | '2', string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={trophyFocus === k ? 'selected' : undefined}
                onClick={() => setTrophyFocus(k)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'tutorial' && (
        <div id="legendContent">
          <p>1. Desliza el control izquierdo o arrastra en pantalla para dirigir tu gusano.</p>
          <p>2. Mantén Turbo para acelerar y cortar el paso a rivales o esquivar reyes.</p>
          <p>3. Recoge frutas especiales y cofres para ganar escudos, imán y mutaciones ADN.</p>
          <p>4. Evita la cabeza de otros gusanos y las zonas de ataque marcadas de los jefes.</p>
          <p>5. Completa expediciones de los 10 mundos en equipo o en solitario online.</p>
          <button type="button" onClick={onStartPractice}>
            Jugar práctica fácil
          </button>
        </div>
      )}

      {tab === 'dom' && (
        <div id="legendContent">
          <p>Especie de combate:</p>
          <div className="premiumTabs51">
            {Domination.species.map(([id, label, desc]) => (
              <button
                key={id}
                type="button"
                className={domPrefs.species === id ? 'selected' : undefined}
                onClick={() => onUpdateDomPrefs({ species: id })}
              >
                {label} · {desc}
              </button>
            ))}
          </div>

          <p>Color personalizado:</p>
          <div className="premiumTabs51">
            {SWATCH_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                className={domPrefs.customColor === hex ? 'selected' : undefined}
                style={{ background: hex, color: '#091418' }}
                onClick={() => onUpdateDomPrefs({ customColor: hex })}
              >
                {hex}
              </button>
            ))}
            <button
              type="button"
              className={!domPrefs.customColor ? 'selected' : undefined}
              onClick={() => onUpdateDomPrefs({ customColor: '' })}
            >
              Usar piel original
            </button>
          </div>

          <p>Rasgos de cabeza y cuernos:</p>
          <canvas
            id="editor25"
            ref={cosmeticCanvasRef}
            width={420}
            height={180}
            style={{ width: 'min(100%, 420px)', height: 'auto', borderRadius: 10 }}
          />
          <div className="premiumTabs51">
            {EYE_COLORS.map((eye) => (
              <button
                key={eye}
                type="button"
                className={appearance25.eye === eye ? 'selected' : undefined}
                style={{ background: eye, color: eye === '#0d1820' ? '#fff' : '#091318' }}
                onClick={() => onUpdateAppearance25({ eye })}
              >
                Ojo
              </button>
            ))}
            {HORN_LABELS.map(([horn, label]) => (
              <button
                key={horn}
                type="button"
                className={appearance25.horn === horn ? 'selected' : undefined}
                onClick={() => onUpdateAppearance25({ horn })}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="premiumCard51">
            <div>
              <strong>Partida personalizada offline</strong>
              <p>
                Bots: {domPrefs.bots} · Frutas: {domPrefs.fruits} · Reyes:{' '}
                {domPrefs.kings ? 'Activos' : 'Desactivados'}
              </p>
              <label>
                Bots{' '}
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={domPrefs.bots}
                  onChange={(e) => onUpdateDomPrefs({ bots: Number(e.target.value) })}
                />
              </label>
              <label>
                Frutas{' '}
                <input
                  type="range"
                  min={300}
                  max={1500}
                  step={50}
                  value={domPrefs.fruits}
                  onChange={(e) => onUpdateDomPrefs({ fruits: Number(e.target.value) })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={domPrefs.kings}
                  onChange={(e) => onUpdateDomPrefs({ kings: e.target.checked })}
                />{' '}
                Incluir reyes y titanes
              </label>
            </div>
            <button type="button" onClick={onStartCustomMatch}>
              Jugar personalizada
            </button>
          </div>

          <p>
            Temporada 01 · Nivel {playerLevel}/50 · Recompensas desbloqueadas:{' '}
            {Math.min(10, Math.floor(playerLevel / 5))}/10 · Titanes:{' '}
            {Domination.titans.map((t) => t[1]).join(', ')}
          </p>
          <p>
            Estadísticas locales: {profile.totalSeconds || 0}s jugados · mejor tiempo{' '}
            {profile.longest || 0}s · {profile.wins || 0} victorias
          </p>
          <div className="premiumTabs51">
            <button
              type="button"
              className={domPrefs.ambient ? 'selected' : undefined}
              onClick={() => onUpdateDomPrefs({ ambient: !domPrefs.ambient })}
            >
              Sonido ambiental: {domPrefs.ambient ? 'Sí' : 'No'}
            </button>
            <button
              type="button"
              className={domPrefs.adaptive !== false ? 'selected' : undefined}
              onClick={() => onUpdateDomPrefs({ adaptive: domPrefs.adaptive === false })}
            >
              Calidad adaptativa: {domPrefs.adaptive !== false ? 'Sí' : 'No'}
            </button>
          </div>
        </div>
      )}

      <div className="premiumTabs51">
        <button type="button" onClick={onOpenFruitbook}>
          Enciclopedia de frutas
        </button>
        <button type="button" onClick={onOpenRank}>
          Competitivo y clasificaciones
        </button>
      </div>
    </div>
  );
};
