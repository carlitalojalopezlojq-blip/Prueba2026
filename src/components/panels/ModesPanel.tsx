import React, { useState } from 'react';
import { Mutations } from '../../game/engine';
import { eggOddsTable80, elements73 } from '../../game/gameData';
import type { CloudProfile } from '../../game/types';
import { NameLine } from '../Badges';

interface ModesPanelProps {
  party74: number;
  equippedMutation: string | null;
  element73: string;
  cloudProfile: CloudProfile | null;
  onParty74Change: (n: number) => void;
  onSelectMutation: (k: string | null) => void;
  onElement73Change: (el: string) => void;
  onCloudAction: (action: string, data?: Record<string, any>) => Promise<any>;
  onCloudRequest: <T = any>(action: string, data?: Record<string, any>) => Promise<T>;
  onUpdateCloudProfile: (p: CloudProfile) => void;
}

export const ModesPanel: React.FC<ModesPanelProps> = ({
  party74,
  equippedMutation,
  element73,
  cloudProfile,
  onParty74Change,
  onSelectMutation,
  onElement73Change,
  onCloudRequest,
  onUpdateCloudProfile,
}) => {
  const [kingsStatus, setKingsStatus] = useState('');
  const [kingsInvProfile, setKingsInvProfile] = useState<CloudProfile | null>(null);
  const [kingsInvBusy, setKingsInvBusy] = useState(false);

  const [forbStatus, setForbStatus] = useState('');
  const [forbBusy, setForbBusy] = useState(false);
  const [bestiaryData, setBestiaryData] = useState<{
    profile: CloudProfile;
    bestiary80: { item: string; defeats: number }[];
    fusions80: { id: string; name: string; requires: string[] }[];
    achievements80: { kind: string; total: number }[];
  } | null>(null);
  const [records80, setRecords80] = useState<
    { name: string; badge57?: 'F' | 'V' | null; completadas: number; mejor: number | null }[] | null
  >(null);

  const solo84 = party74 === 1;
  const equippedDesc =
    Mutations.mutations.find((m) => m[0] === equippedMutation)?.[3] || 'Sin poder adicional';

  const loadKingsInventory = async () => {
    setKingsInvBusy(true);
    try {
      const res = await onCloudRequest<{ profile: CloudProfile }>('profile');
      setKingsInvProfile(res.profile);
      setKingsStatus('Los objetos se conservan en tu cuenta. Se aplican en la siguiente partida online.');
    } catch (e: any) {
      setKingsStatus(e.message);
    } finally {
      setKingsInvBusy(false);
    }
  };

  const equipRewardSkin = async (skinId: string | null) => {
    try {
      const res = await onCloudRequest<{ profile: CloudProfile }>('equipSkin', { skinId });
      onUpdateCloudProfile(res.profile);
      setKingsInvProfile(res.profile);
      setKingsStatus('Los objetos se conservan en tu cuenta. Se aplican en la siguiente partida online.');
    } catch (e: any) {
      setKingsStatus(e.message);
    }
  };

  const loadBestiary = async () => {
    setForbBusy(true);
    setRecords80(null);
    try {
      const [p, r] = await Promise.all([
        onCloudRequest<{ profile: CloudProfile }>('profile'),
        onCloudRequest<{
          bestiary80: { item: string; defeats: number }[];
          fusions80: { id: string; name: string; requires: string[] }[];
          achievements80: { kind: string; total: number }[];
        }>('bestiary80'),
      ]);
      setBestiaryData({
        profile: p.profile,
        bestiary80: r.bestiary80 || [],
        fusions80: r.fusions80 || [],
        achievements80: r.achievements80 || [],
      });
    } catch (e: any) {
      setForbStatus(e.message);
    } finally {
      setForbBusy(false);
    }
  };

  const loadRecords80 = async () => {
    setForbBusy(true);
    setBestiaryData(null);
    try {
      const r = await onCloudRequest<{
        records80: { name: string; badge57?: 'F' | 'V' | null; completadas: number; mejor: number | null }[];
      }>('records80');
      setRecords80(r.records80 || []);
    } catch (e: any) {
      setForbStatus(e.message);
    } finally {
      setForbBusy(false);
    }
  };

  const effectiveProfile = kingsInvProfile || cloudProfile;

  return (
    <div id="modes">
      <h2>MODOS DE JUEGO</h2>
      <div id="modeChoices" className="choices">
        {[1, 2, 4].map((n, i) => (
          <button
            key={n}
            type="button"
            className={`choice${party74 === n ? ' selected' : ''}`}
            onClick={() => onParty74Change(n)}
          >
            <img loading="lazy" alt="" src={`/premium-art/mode-${i}.svg`} />
            {n === 1 ? 'Solitario online' : n === 2 ? 'Dúo cooperativo' : 'Escuadra cooperativa'}
          </button>
        ))}
      </div>
      <p id="modeDesc">
        {solo84
          ? 'Expedición online individual. Reyes ajustados a un jugador, sin esperar equipo.'
          : 'Diez mundos conectados por puertas. Puedes iniciar con equipo incompleto; los presentes marcan Listo.'}
      </p>

      <div id="loadout58">
        <h2>MUTACIÓN PARA TU PRÓXIMA PARTIDA</h2>
        <div className="choices">
          <button
            type="button"
            className={`choice${!equippedMutation ? ' selected' : ''}`}
            aria-pressed={!equippedMutation}
            onClick={() => onSelectMutation(null)}
          >
            Sin mutación
          </button>
          {Mutations.mutations.map(([k, n, c, desc]) => (
            <button
              key={k}
              type="button"
              className={`choice${equippedMutation === k ? ' selected' : ''}`}
              style={{ borderColor: c }}
              title={desc}
              aria-pressed={equippedMutation === k}
              onClick={() => onSelectMutation(k)}
            >
              {n}
            </button>
          ))}
        </div>
        <p>{equippedDesc} · Se aplica al entrar. Torneos oficiales: sin mutaciones.</p>
      </div>

      <div className="kingsPanel73">
        <h3>EXPEDICIÓN DE LOS REYES</h3>
        <p>
          Prepárate 5 minutos en el primer mundo. Cada invasión dura 3 minutos; si fallas, los reyes
          restantes vuelven en 2 minutos. Desde masa 100 puedes atacar. Elige tu elemento antes de
          entrar.
        </p>
        <select value={element73} onChange={(e) => onElement73Change(e.target.value)}>
          {Object.entries(elements73).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <p>
          Golpe final: transformación permanente. Huevos (uno por rey): rareza según mundo. Consulta
          probabilidades en Evolución prohibida. Repetidos del huevo: 300 XP. Solo cuentas
          registradas que hayan dañado al rey pueden recibir premios.
        </p>
        <button type="button" disabled={kingsInvBusy} onClick={loadKingsInventory}>
          Mis transformaciones y skins de reyes
        </button>
        {kingsStatus && <p>{kingsStatus}</p>}
        {effectiveProfile && kingsInvProfile && (
          <div>
            {(effectiveProfile.catalog45 || [])
              .filter((x) => x.rewardOnly)
              .map((item) => {
                const owned = (effectiveProfile.skins45 || []).includes(item.id);
                const equipped = effectiveProfile.skin45 === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    style={{ borderColor: item.color }}
                    disabled={!owned || equipped}
                    onClick={() => equipRewardSkin(item.id)}
                  >
                    {`${item.name} · ${equipped ? 'EQUIPADA' : owned ? 'EQUIPAR' : 'BLOQUEADA'}`}
                  </button>
                );
              })}
            <button type="button" onClick={() => equipRewardSkin(null)}>
              Quitar transformación / skin online
            </button>
          </div>
        )}
      </div>

      <section className="forbidden80">
        <h3>EVOLUCIÓN PROHIBIDA</h3>
        <p>
          Desbloquea fusiones sin perder las formas originales. Reyes en tres fases. En los mundos
          avanzados encontrarás huevos más raros. Cada 5 formas de rey obtenidas aumenta tu daño
          elemental 5%, máximo 15%. El cambio se aplica al volver a entrar.
        </p>
        <details>
          <summary>Probabilidades de huevos</summary>
          {eggOddsTable80.map((row) => (
            <p key={row.tier}>
              {row.tier} · {row.probs}
            </p>
          ))}
          <p>Orden: 250 XP / 750 XP / 1500 XP / skin / transformación.</p>
        </details>
        <button type="button" disabled={forbBusy} onClick={loadBestiary}>
          Bestiario, títulos y fusiones
        </button>
        <button type="button" disabled={forbBusy} onClick={loadRecords80}>
          Clasificación de expediciones
        </button>
        {forbStatus && <p>{forbStatus}</p>}
        {bestiaryData && (() => {
          const cat = bestiaryData.profile.catalog45 || [];
          const owned = bestiaryData.profile.skins45 || [];
          const counts = Object.fromEntries(
            bestiaryData.achievements80.map((x) => [x.kind, Number(x.total)]),
          );
          const killed = bestiaryData.bestiary80.reduce((n, x) => n + Number(x.defeats), 0);
          const titles = [
            killed >= 50 && 'Cazador de reyes',
            owned.filter((x) => x.startsWith('king73_')).length >= 20 && 'Domador de pesadillas',
            (counts.rescue80 || 0) >= 100 && 'Salvador de leyendas',
            (counts.complete80 || 0) >= 100 && 'Destructor de mundos',
            (counts.immortal80 || 0) >= 1 && 'El inmortal',
            (counts.secret80 || 0) >= 1 && 'Explorador prohibido',
            bestiaryData.profile.founder53 && 'Dios del Origen',
          ].filter(Boolean) as string[];

          return (
            <div>
              <h4>TÍTULOS CONSEGUIDOS</h4>
              <p>{titles.join(' · ') || 'Completa hazañas para desbloquear títulos.'}</p>
              <h4>BESTIARIO · {killed} golpes finales</h4>
              {cat
                .filter((x) => /^king73_world/.test(x.id))
                .map((x) => {
                  const item = bestiaryData.bestiary80.find((i) => i.item === x.id);
                  return (
                    <p key={x.id}>
                      {item
                        ? `${x.name} · ${item.defeats}`
                        : `??? · ${x.id.replace('king73_world', 'Mundo ').replace('_', ' / ')}`}
                    </p>
                  );
                })}
              <h4>FUSIONES</h4>
              {bestiaryData.fusions80.map((f) => {
                const unlocked = owned.includes(f.id);
                const ready = f.requires.every((i) => owned.includes(i));
                return (
                  <div key={f.id}>
                    <strong>{unlocked || ready ? f.name : '??? · Fusión secreta'}</strong>
                    <p>
                      {f.requires
                        .map(
                          (i) =>
                            `${owned.includes(i) ? '✓ ' : '○ '}${cat.find((c) => c.id === i)?.name || i}`,
                        )
                        .join(' + ')}
                    </p>
                    <button
                      type="button"
                      disabled={unlocked || !ready || forbBusy}
                      onClick={async () => {
                        setForbBusy(true);
                        try {
                          await onCloudRequest('fuse80', { id: f.id });
                          setForbStatus('Fusión desbloqueada');
                          await loadBestiary();
                        } catch (e: any) {
                          setForbStatus(e.message);
                        } finally {
                          setForbBusy(false);
                        }
                      }}
                    >
                      {unlocked ? 'Desbloqueada' : 'Fusionar'}
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })()}
        {records80 && (
          <div>
            <h4>Récords de expedición · tiempo de juego</h4>
            {records80.map((x, i) => (
              <p key={`${x.name}-${i}`}>
                <NameLine
                  name={x.name}
                  role={x.badge57}
                  prefix={`${i + 1}. `}
                  suffix={` · ${x.completadas} · mejor: ${
                    x.mejor == null ? '—' : `${Math.floor(x.mejor / 60)} min ${x.mejor % 60} s`
                  }`}
                />
              </p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
