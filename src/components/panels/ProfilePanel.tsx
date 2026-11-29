import React, { useEffect, useState } from 'react';
import { Game } from '../../game/engine';
import type { CloudProfile, LegendData, LocalProfile, Progress23 } from '../../game/types';
import { BadgeIcon, NameLine, roleOf } from '../Badges';
import { RubyPortrait } from '../RubyPortrait';

interface ProfilePanelProps {
  nick: string;
  profile: LocalProfile;
  bestMass: number;
  legend: LegendData;
  progress23: Progress23;
  cloudProfile: CloudProfile | null;
  accountToken: string;
  onOpenCloud: () => void;
  onOpenRecords: () => void;
  onOpenCommunity: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onCloudAction: (action: string, data?: Record<string, any>) => Promise<any>;
  onCloudRequest: <T = any>(action: string, data?: Record<string, any>) => Promise<T>;
  onUpdateCloudProfile: (p: CloudProfile) => void;
}

const RANKS: [number, string][] = [
  [0, 'Bronce'],
  [500, 'Plata'],
  [1500, 'Oro'],
  [3500, 'Diamante'],
  [7000, 'Maestro'],
  [14000, 'Rey supremo'],
];

export const ProfilePanel: React.FC<ProfilePanelProps> = ({
  nick,
  profile,
  bestMass,
  legend,
  progress23,
  cloudProfile,
  accountToken,
  onOpenCloud,
  onOpenRecords,
  onOpenCommunity,
  onOpenAuth,
  onCloudAction,
  onCloudRequest,
  onUpdateCloudProfile,
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [copyMsg, setCopyMsg] = useState('');
  const [progNotice, setProgNotice] = useState('');
  const [progData, setProgData] = useState<{
    missions?: { id: string; title: string; progress: number; target: number; reward: number; claimed?: boolean }[];
    seasonRanking?: { name: string; badge57?: 'F' | 'V' | null; score: number }[];
    news?: { id?: string; title?: string; text: string }[];
  }>({});
  const [badgeQuery, setBadgeQuery] = useState('');
  const [badgeUsers, setBadgeUsers] = useState<
    { id: string; name: string; public_id51?: string; badge57?: 'F' | 'V' | null; best?: number; level60?: number }[]
  >([]);
  const [badgeMsg, setBadgeMsg] = useState('');
  const [confirmBadgeId, setConfirmBadgeId] = useState<string | null>(null);

  // Founder admin inputs
  const [giftTarget, setGiftTarget] = useState('');
  const [giftCoins, setGiftCoins] = useState('500');
  const [giftXp, setGiftXp] = useState('0');
  const [suspendTarget, setSuspendTarget] = useState('');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsText, setNewsText] = useState('');
  const [adminUserTarget, setAdminUserTarget] = useState('');
  const [rubyEventNote, setRubyEventNote] = useState('');
  const [confirmAdminAction, setConfirmAdminAction] = useState<string | null>(null);

  const xp = profile.xp || 0;
  let rankName = 'Bronce';
  for (const [threshold, label] of RANKS) {
    if (xp >= threshold) rankName = label;
  }

  const isFounder = !!cloudProfile && (cloudProfile.founder53 || cloudProfile.badge57 === 'F');
  const displayName = cloudProfile?.display53 || cloudProfile?.name || nick || 'Jugador';
  const publicId = cloudProfile?.public_id51 || profile.id || 'LOCAL';
  const role = roleOf(cloudProfile);

  useEffect(() => {
    if (!accountToken) return;
    let active = true;
    onCloudRequest<any>('progress60', { token: accountToken })
      .then((res) => {
        if (active && res) setProgData(res);
      })
      .catch(() => {
        // ignore background fetch
      });
    return () => {
      active = false;
    };
  }, [accountToken, onCloudRequest]);

  const copyId = async () => {
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(publicId);
        setCopyMsg(`ID copiado: ${publicId}`);
        return;
      } catch {
        // fallback inline
      }
    }
    setCopyMsg(`ID público: ${publicId}`);
  };

  const level60 = cloudProfile?.level60 ?? Math.min(100, Math.floor(xp / 100) + 1);
  const baseXp60 = cloudProfile?.baseXp60 ?? 0;
  const nextXp60 = cloudProfile?.nextXp60 ?? (level60 < 100 ? (level60) * 100 : null);
  const xp60 = cloudProfile?.xp60 ?? xp;
  const pct = nextXp60 && nextXp60 > baseXp60
    ? Math.min(100, Math.max(0, Math.round(((xp60 - baseXp60) / (nextXp60 - baseXp60)) * 100)))
    : 100;

  return (
    <div id="profile">
      <h2>PERFIL</h2>

      <div id="publicProfile51">
        <div className={`playerCard54${isFounder ? ' founderCard54' : ''}`}>
          {isFounder ? (
            <RubyPortrait className="playerPortrait54 rubyPortrait72" label="Retrato del fundador" />
          ) : (
            <div className="playerPortrait54">
              <img src="/logo.png" alt="Jugador" />
            </div>
          )}
          <div className="playerDetails54">
            <small>{isFounder ? 'FUNDADOR SUPREMO' : 'CUENTA DE JUGADOR'}</small>
            <div className="playerName54">
              <NameLine name={displayName} role={role} />
            </div>
            <div className="premiumId51">ID: {publicId}</div>
            <span className="level60">
              Nivel {level60}/100
              {cloudProfile?.prestige86 ? ` · Prestigio ${cloudProfile.prestige86}` : ''}
            </span>
            <button type="button" onClick={copyId}>
              Copiar ID
            </button>
            {copyMsg && <p className="premiumNotice51">{copyMsg}</p>}
          </div>
        </div>

        <div className="playerStats54">
          <div>
            <small>MEJOR MASA</small>
            <strong>{cloudProfile?.best ?? bestMass}</strong>
          </div>
          <div>
            <small>MONEDAS</small>
            <strong>{cloudProfile?.coins ?? legend.coins}</strong>
          </div>
          <div>
            <small>VICTORIAS</small>
            <strong>{cloudProfile?.wins ?? (profile.wins || 0)}</strong>
          </div>
          <div>
            <small>FRUTAS</small>
            <strong>
              {(cloudProfile?.discovered?.length ?? progress23.fruits.length)}/{Game.fruits.length}
            </strong>
          </div>
        </div>
      </div>

      <p id="profileText">
        Rango: {rankName} · XP total: {xp60} · Mejor masa local: {bestMass}
      </p>

      <div className="premiumTabs51">
        <button type="button" onClick={() => setShowHistory((v) => !v)}>
          {showHistory ? 'Ocultar historial' : 'Ver historial'}
        </button>
        <button type="button" onClick={onOpenCloud}>
          Cuenta online
        </button>
        <button type="button" onClick={onOpenRecords}>
          Récords
        </button>
        <button type="button" onClick={onOpenCommunity}>
          Comunidad · seguridad
        </button>
      </div>

      {showHistory && (
        <div id="historyText" className="premiumData51">
          {profile.history.length
            ? profile.history
                .map((h) => `${h.mode}: masa ${h.mass} · ${h.seconds}s · +${h.xp} XP`)
                .join('\n')
            : 'Sin partidas locales registradas todavía.'}
        </div>
      )}

      <div id="progress60" className="progress60">
        <h3>PROGRESO DE NIVEL Y TEMPORADA</h3>
        {!accountToken ? (
          <div>
            <p>Inicia sesión con tu cuenta online para sincronizar nivel, misiones y temporada.</p>
            <button type="button" onClick={() => onOpenAuth('login')}>
              Iniciar sesión
            </button>
            <button type="button" onClick={() => onOpenAuth('register')}>
              Crear cuenta
            </button>
          </div>
        ) : (
          <>
            <progress max={100} value={pct} />
            <p>
              {nextXp60
                ? `${xp60} / ${nextXp60} XP hacia nivel ${level60 + 1}`
                : cloudProfile?.founderMax60
                  ? 'Nivel máximo fundador alcanzado'
                  : 'Nivel 100 completado'}
            </p>
            {level60 >= 100 && !cloudProfile?.founderMax60 && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await onCloudAction('prestige86');
                    if (res?.profile) onUpdateCloudProfile(res.profile);
                    setProgNotice(res?.message || '¡Prestigio ascendido!');
                  } catch (e) {
                    setProgNotice(e instanceof Error ? e.message : 'No disponible');
                  }
                }}
              >
                Ascender prestigio (Nivel 100)
              </button>
            )}

            {progNotice && <p className="premiumNotice51">{progNotice}</p>}

            {!!progData.missions?.length && (
              <>
                <h3>Misiones de cuenta</h3>
                {progData.missions.map((m) => (
                  <div key={m.id} className="mission60">
                    <strong>{m.title}</strong>
                    <span>
                      {Math.min(m.target, m.progress)} / {m.target} · +{m.reward} monedas
                    </span>
                    <button
                      type="button"
                      disabled={m.claimed || m.progress < m.target}
                      onClick={async () => {
                        try {
                          const res = await onCloudAction('claimMission60', { id: m.id });
                          if (res?.profile) onUpdateCloudProfile(res.profile);
                          setProgNotice(res?.message || 'Recompensa reclamada.');
                          const refresh = await onCloudRequest<any>('progress60', { token: accountToken });
                          if (refresh) setProgData(refresh);
                        } catch (e) {
                          setProgNotice(e instanceof Error ? e.message : 'Error al reclamar');
                        }
                      }}
                    >
                      {m.claimed ? 'Reclamada' : 'Reclamar'}
                    </button>
                  </div>
                ))}
              </>
            )}

            <div className="premiumTabs51">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await onCloudAction('seasonReward60');
                    if (res?.profile) onUpdateCloudProfile(res.profile);
                    setProgNotice(res?.message || 'Recompensa de temporada reclamada.');
                  } catch (e) {
                    setProgNotice(e instanceof Error ? e.message : 'Aún no disponible.');
                  }
                }}
              >
                Reclamar premio de temporada
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await onCloudRequest<any>('news60', { token: accountToken });
                    setProgData((prev) => ({ ...prev, news: res?.news || [] }));
                    setProgNotice('Noticias actualizadas.');
                  } catch (e) {
                    setProgNotice(e instanceof Error ? e.message : 'Sin noticias.');
                  }
                }}
              >
                Noticias del juego
              </button>
            </div>

            {!!progData.seasonRanking?.length && (
              <div>
                <h3>Clasificación de temporada</h3>
                {progData.seasonRanking.slice(0, 10).map((r, idx) => (
                  <span key={`${r.name}-${idx}`} className="rankLine57">
                    #{idx + 1} <NameLine name={r.name} role={r.badge57} suffix={` · ${r.score} pts`} />
                  </span>
                ))}
              </div>
            )}

            {!!progData.news?.length && (
              <div>
                <h3>Novedades</h3>
                {progData.news.map((n, i) => (
                  <p key={n.id || i}>
                    {n.title ? <strong>{n.title}: </strong> : null}
                    {n.text}
                  </p>
                ))}
              </div>
            )}

            {isFounder && (
              <>
                <div className="admin60">
                  <h3>Panel del Fundador</h3>
                  <input
                    placeholder="Nombre o ID del jugador"
                    value={giftTarget}
                    onChange={(e) => setGiftTarget(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Monedas"
                    value={giftCoins}
                    onChange={(e) => setGiftCoins(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="XP"
                    value={giftXp}
                    onChange={(e) => setGiftXp(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!giftTarget.trim()) return;
                      try {
                        const res = await onCloudAction('gift60', {
                          target: giftTarget.trim(),
                          coins: Number(giftCoins) || 0,
                          xp: Number(giftXp) || 0,
                        });
                        setProgNotice(res?.message || 'Regalo enviado.');
                      } catch (e) {
                        setProgNotice(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Enviar regalo
                  </button>

                  <input
                    placeholder="Jugador a suspender / reactivar"
                    value={suspendTarget}
                    onChange={(e) => setSuspendTarget(e.target.value)}
                  />
                  {confirmAdminAction === 'suspend' ? (
                    <div className="premiumTabs51">
                      <button
                        type="button"
                        onClick={async () => {
                          setConfirmAdminAction(null);
                          try {
                            const res = await onCloudAction('suspend60', { target: suspendTarget.trim() });
                            setProgNotice(res?.message || 'Estado actualizado.');
                          } catch (e) {
                            setProgNotice(e instanceof Error ? e.message : 'Error');
                          }
                        }}
                      >
                        Confirmar suspensión
                      </button>
                      <button type="button" onClick={() => setConfirmAdminAction(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!suspendTarget.trim()}
                      onClick={() => setConfirmAdminAction('suspend')}
                    >
                      Suspender / Reactivar cuenta
                    </button>
                  )}

                  <input
                    placeholder="Título de noticia global"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                  />
                  <textarea
                    placeholder="Mensaje para todos los jugadores"
                    value={newsText}
                    onChange={(e) => setNewsText(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newsText.trim()) return;
                      try {
                        const res = await onCloudAction('publish60', {
                          title: newsTitle.trim(),
                          text: newsText.trim(),
                        });
                        setProgNotice(res?.message || 'Noticia publicada.');
                        setNewsText('');
                      } catch (e) {
                        setProgNotice(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Publicar noticia
                  </button>

                  <input
                    placeholder="Jugador para rol de administrador"
                    value={adminUserTarget}
                    onChange={(e) => setAdminUserTarget(e.target.value)}
                  />
                  {confirmAdminAction === 'admin' ? (
                    <div className="premiumTabs51">
                      <button
                        type="button"
                        onClick={async () => {
                          setConfirmAdminAction(null);
                          try {
                            const res = await onCloudAction('admin60', { target: adminUserTarget.trim() });
                            setProgNotice(res?.message || 'Rol actualizado.');
                          } catch (e) {
                            setProgNotice(e instanceof Error ? e.message : 'Error');
                          }
                        }}
                      >
                        Confirmar cambio de rol
                      </button>
                      <button type="button" onClick={() => setConfirmAdminAction(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!adminUserTarget.trim()}
                      onClick={() => setConfirmAdminAction('admin')}
                    >
                      Alternar administrador
                    </button>
                  )}

                  <input
                    placeholder="Evento especial Rubí (mensaje opcional)"
                    value={rubyEventNote}
                    onChange={(e) => setRubyEventNote(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await onCloudAction('rubyEvent80', { note: rubyEventNote.trim() });
                        setProgNotice(res?.message || 'Evento Rubí activado.');
                      } catch (e) {
                        setProgNotice(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Activar evento Rubí
                  </button>
                </div>

                <div className="badgeAdmin57">
                  <h3>Verificación oficial (Insignia V)</h3>
                  <div className="friendsSearch82">
                    <input
                      placeholder="Buscar jugador por nombre o ID"
                      value={badgeQuery}
                      onChange={(e) => setBadgeQuery(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await onCloudRequest<any>('badgeFind57', {
                            token: accountToken,
                            q: badgeQuery.trim(),
                          });
                          setBadgeUsers(res?.users || []);
                          setBadgeMsg(`Resultados: ${(res?.users || []).length}`);
                        } catch (e) {
                          setBadgeMsg(e instanceof Error ? e.message : 'Error de búsqueda');
                        }
                      }}
                    >
                      Buscar
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await onCloudRequest<any>('badgeList57', { token: accountToken });
                          setBadgeUsers(res?.users || []);
                          setBadgeMsg(`Verificados: ${(res?.users || []).length}`);
                        } catch (e) {
                          setBadgeMsg(e instanceof Error ? e.message : 'Error');
                        }
                      }}
                    >
                      Listar verificados
                    </button>
                  </div>
                  {badgeMsg && <div className="badgeMessage57">{badgeMsg}</div>}
                  {badgeUsers.map((u) => (
                    <div key={u.id} className="badgeRow57">
                      <span>
                        <NameLine name={u.name} role={u.badge57} /> <BadgeIcon role={u.badge57} />
                      </span>
                      <small>ID: {u.public_id51 || u.id}</small>
                      {u.badge57 !== 'F' &&
                        (confirmBadgeId === u.id ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                setConfirmBadgeId(null);
                                try {
                                  const nextBadge = u.badge57 === 'V' ? null : 'V';
                                  const res = await onCloudAction('badgeSet57', {
                                    targetId: u.public_id51 || u.id,
                                    badge: nextBadge,
                                  });
                                  setBadgeMsg(res?.message || 'Insignia actualizada.');
                                  setBadgeUsers((prev) =>
                                    prev.map((x) => (x.id === u.id ? { ...x, badge57: nextBadge } : x)),
                                  );
                                } catch (e) {
                                  setBadgeMsg(e instanceof Error ? e.message : 'Error');
                                }
                              }}
                            >
                              Confirmar
                            </button>
                            <button type="button" onClick={() => setConfirmBadgeId(null)}>
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button type="button" onClick={() => setConfirmBadgeId(u.id)}>
                            {u.badge57 === 'V' ? 'Quitar V' : 'Otorgar V'}
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
