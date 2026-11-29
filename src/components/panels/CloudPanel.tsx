import React, { useEffect, useState } from 'react';
import { Game } from '../../game/engine';
import type { CloudProfile, CloudSubTab } from '../../game/types';
import { NameLine, roleOf } from '../Badges';
import { RubyPortrait } from '../RubyPortrait';

interface CloudPanelProps {
  tab: CloudSubTab;
  onTabChange: (t: CloudSubTab) => void;
  accountToken: string;
  cloudProfile: CloudProfile | null;
  serverUrl: string;
  officialServer: boolean;
  onLoginSuccess: (token: string, profile: CloudProfile) => void;
  onLogout: () => void;
  onUpdateCloudProfile: (p: CloudProfile) => void;
  onCloudAction: (action: string, data?: Record<string, any>) => Promise<any>;
  onCloudRequest: <T = any>(action: string, data?: Record<string, any>) => Promise<T>;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onAcceptInvite: (code: string) => void;
  onSetSkin: (color: string) => void;
}

export const CloudPanel: React.FC<CloudPanelProps> = ({
  tab,
  onTabChange,
  accountToken,
  cloudProfile,
  onLoginSuccess,
  onLogout,
  onUpdateCloudProfile,
  onCloudAction,
  onCloudRequest,
  onOpenAuthModal,
  onAcceptInvite,
  onSetSkin,
}) => {
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [founderCode, setFounderCode] = useState('');
  const [needFounderCode, setNeedFounderCode] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [friendName, setFriendName] = useState('');
  const [lookupInput, setLookupInput] = useState('');
  const [visitedProfile, setVisitedProfile] = useState<CloudProfile | null>(null);
  const [status, setStatus] = useState('');
  const [globalList, setGlobalList] = useState<any[]>([]);
  const [seasonList, setSeasonList] = useState<any[]>([]);
  const [tournamentList, setTournamentList] = useState<any[]>([]);
  const [confirmBuyId, setConfirmBuyId] = useState<string | null>(null);

  useEffect(() => {
    if (tab === 'rank') {
      let active = true;
      onCloudRequest<any>('globalRank')
        .then((res) => {
          if (active) setGlobalList(res?.ranking || []);
        })
        .catch(() => {
          // ignore
        });
      onCloudRequest<any>('season45')
        .then((res) => {
          if (active) setSeasonList(res?.ranking || []);
        })
        .catch(() => {
          // ignore
        });
      onCloudRequest<any>('tournamentRank50')
        .then((res) => {
          if (active) setTournamentList(res?.ranking || []);
        })
        .catch(() => {
          // ignore
        });
      return () => {
        active = false;
      };
    }
  }, [tab, onCloudRequest]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName || !pass) {
      setStatus('Escribe nombre y contraseña.');
      return;
    }
    if (cleanName.toLowerCase() === 'sabino~gian' && !founderCode.trim()) {
      setNeedFounderCode(true);
      setStatus('Cuenta oficial del fundador: introduce el código privado.');
      return;
    }
    setStatus('Conectando…');
    try {
      const res = await onCloudRequest<any>('login', {
        name: cleanName,
        pass,
        founderCode: founderCode.trim(),
      });
      onLoginSuccess(res.token, res.profile);
      setStatus('Sesión iniciada.');
      setNeedFounderCode(false);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'No se pudo iniciar sesión');
    }
  };

  return (
    <div id="cloudPanel51">
      <div id="cloud">
        <h2>CUENTA ONLINE Y CLASIFICACIÓN</h2>
        <div className="premiumTabs51">
          {(
            [
              ['account', 'Cuenta'],
              ['social', 'Social'],
              ['rank', 'Clasificación'],
              ['store', 'Tienda online'],
            ] as [CloudSubTab, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={tab === k ? 'selected' : undefined}
              onClick={() => {
                setStatus('');
                onTabChange(k);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {status && <p id="cloudStatus">{status}</p>}

        <div id="cloudData">
          {tab === 'account' &&
            (!accountToken || !cloudProfile ? (
              <div className="premiumAuth51">
                <form onSubmit={handleLogin}>
                  <input
                    placeholder="Nombre de cuenta"
                    maxLength={20}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <input
                    type="password"
                    placeholder="Contraseña"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                  />
                  {needFounderCode && (
                    <input
                      type="password"
                      placeholder="Código privado del fundador"
                      value={founderCode}
                      onChange={(e) => setFounderCode(e.target.value)}
                    />
                  )}
                  <div className="premiumTabs51">
                    <button type="submit">Entrar</button>
                    <button type="button" onClick={() => onOpenAuthModal('register')}>
                      Crear cuenta nueva
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <div className="premiumStat51">
                  <span>
                    Jugador<b><NameLine name={cloudProfile.display53 || cloudProfile.name} role={roleOf(cloudProfile)} /></b>
                  </span>
                  <span>
                    Mejor masa<b>{cloudProfile.best}</b>
                  </span>
                  <span>
                    Monedas<b>{cloudProfile.coins}</b>
                  </span>
                  <span>
                    XP<b>{cloudProfile.xp}</b>
                  </span>
                  <span>
                    Frutas<b>{(cloudProfile.discovered || []).length}/{Game.fruits.length}</b>
                  </span>
                </div>
                <p className="premiumId51">ID público: {cloudProfile.public_id51}</p>
                {!cloudProfile.has_email51 && (
                  <div className="premiumAuth51">
                    <input
                      type="email"
                      placeholder="Añadir correo de recuperación"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!emailInput.trim()) return;
                        try {
                          const res = await onCloudAction('setEmail51', { email: emailInput.trim() });
                          if (res?.profile) onUpdateCloudProfile(res.profile);
                          setStatus(res?.message || 'Correo guardado.');
                        } catch (e) {
                          setStatus(e instanceof Error ? e.message : 'Error');
                        }
                      }}
                    >
                      Guardar correo
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await onCloudAction('me');
                      if (res?.profile) onUpdateCloudProfile(res.profile);
                      setStatus('Datos sincronizados.');
                    } catch (e) {
                      setStatus(e instanceof Error ? e.message : 'Error de sincronización');
                    }
                  }}
                >
                  Actualizar datos
                </button>
                <button type="button" onClick={onLogout}>
                  Cerrar sesión
                </button>
              </div>
            ))}

          {tab === 'social' && (
            <div>
              {accountToken && cloudProfile ? (
                <>
                  <div className="friendsSearch82">
                    <input
                      placeholder="Nombre o ID del amigo"
                      value={friendName}
                      onChange={(e) => setFriendName(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!friendName.trim()) return;
                        try {
                          const res = await onCloudAction('friendAdd', { friend: friendName.trim() });
                          if (res?.profile) onUpdateCloudProfile(res.profile);
                          setFriendName('');
                          setStatus(res?.message || 'Amigo añadido / solicitud enviada.');
                        } catch (e) {
                          setStatus(e instanceof Error ? e.message : 'Error');
                        }
                      }}
                    >
                      Agregar amigo
                    </button>
                  </div>

                  <p>
                    Amigos ({cloudProfile.friends.length}):{' '}
                    {cloudProfile.friends.length ? cloudProfile.friends.join(', ') : 'Ninguno todavía'}
                  </p>

                  {!!cloudProfile.invites.length && (
                    <div className="premiumData51">
                      <strong>Invitaciones a sala:</strong>
                      {cloudProfile.invites.map((inv, idx) => (
                        <div key={`${inv.code}-${idx}`}>
                          <NameLine name={inv.from} role={inv.badge57} suffix={` · Sala ${inv.code}`} />{' '}
                          <button type="button" onClick={() => onAcceptInvite(inv.code)}>
                            Unirse
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p>Inicia sesión para gestionar amigos e invitaciones.</p>
              )}

              <div className="friendsSearch82" style={{ marginTop: 10 }}>
                <input
                  placeholder="Buscar perfil público por nombre o ID"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!lookupInput.trim()) return;
                    try {
                      const res = await onCloudRequest<any>('lookup51', { q: lookupInput.trim() });
                      setVisitedProfile(res?.profile || null);
                      if (!res?.profile) setStatus('Jugador no encontrado.');
                    } catch (e) {
                      setStatus(e instanceof Error ? e.message : 'No encontrado');
                    }
                  }}
                >
                  Visitar perfil
                </button>
              </div>

              {visitedProfile && (
                <div className={`playerCard54${visitedProfile.founder53 ? ' founderCard54' : ''}`}>
                  {visitedProfile.founder53 ? (
                    <RubyPortrait className="playerPortrait54 rubyPortrait72 rubyVisit72" />
                  ) : (
                    <div className="playerPortrait54">
                      <img src="/logo.png" alt={visitedProfile.name} />
                    </div>
                  )}
                  <div className="playerDetails54">
                    <div className="playerName54">
                      <NameLine
                        name={visitedProfile.display53 || visitedProfile.name}
                        role={roleOf(visitedProfile)}
                      />
                    </div>
                    <p>
                      Mejor masa: {visitedProfile.best} · Victorias: {visitedProfile.wins} · Jefes:{' '}
                      {visitedProfile.bosses}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'rank' && (
            <div>
              <h3>Top Global</h3>
              <div className="premiumData51">
                {globalList.length
                  ? globalList.slice(0, 15).map((r, i) => (
                      <span key={`${r.name}-${i}`} className="rankLine57">
                        #{i + 1} <NameLine name={r.name} role={r.badge57} suffix={` · ${r.best} masa`} />
                      </span>
                    ))
                  : 'Cargando clasificación global…'}
              </div>
              <h3>Temporada</h3>
              <div className="premiumData51">
                {seasonList.length
                  ? seasonList.slice(0, 10).map((r, i) => (
                      <span key={`${r.name}-${i}`} className="rankLine57">
                        #{i + 1} <NameLine name={r.name} role={r.badge57} suffix={` · ${r.score ?? r.xp} pts`} />
                      </span>
                    ))
                  : 'Sin registros de temporada aún.'}
              </div>
              <h3>Torneos</h3>
              <div className="premiumData51">
                {tournamentList.length
                  ? tournamentList.slice(0, 10).map((r, i) => (
                      <span key={`${r.name}-${i}`} className="rankLine57">
                        #{i + 1} <NameLine name={r.name} role={r.badge57} suffix={` · ${r.wins || 0} torneos`} />
                      </span>
                    ))
                  : 'Sin campeones de torneo aún.'}
              </div>
            </div>
          )}

          {tab === 'store' && (
            <div>
              {!accountToken || !cloudProfile ? (
                <p>Inicia sesión para usar la tienda online con tus monedas guardadas.</p>
              ) : (
                <>
                  <p>Monedas en la nube: {cloudProfile.coins}</p>
                  {(cloudProfile.catalog45 || []).map((item) => {
                    const owned = (cloudProfile.skins45 || []).includes(item.id);
                    const equipped = cloudProfile.skin45 === item.id;
                    return (
                      <div key={item.id} className="premiumCard51">
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 10,
                            background: item.color,
                            border: '2px solid #e7c97a',
                            flex: 'none',
                          }}
                        />
                        <div>
                          <strong>{item.name}</strong>
                          <p>
                            {owned
                              ? equipped
                                ? 'Equipada'
                                : 'En tu inventario'
                              : item.rewardOnly
                                ? 'Solo recompensa especial'
                                : `${item.price} monedas`}
                          </p>
                        </div>
                        {owned ? (
                          <button
                            type="button"
                            disabled={equipped}
                            onClick={async () => {
                              try {
                                const res = await onCloudAction('shop45', { equip: item.id });
                                if (res?.profile) onUpdateCloudProfile(res.profile);
                                onSetSkin(item.color);
                                setStatus(`${item.name} equipado.`);
                              } catch (e) {
                                setStatus(e instanceof Error ? e.message : 'Error');
                              }
                            }}
                          >
                            {equipped ? 'Equipada' : 'Equipar'}
                          </button>
                        ) : confirmBuyId === item.id ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                setConfirmBuyId(null);
                                try {
                                  const res = await onCloudAction('shop45', { buy: item.id });
                                  if (res?.profile) onUpdateCloudProfile(res.profile);
                                  onSetSkin(item.color);
                                  setStatus(`${item.name} comprado.`);
                                } catch (e) {
                                  setStatus(e instanceof Error ? e.message : 'Error');
                                }
                              }}
                            >
                              Confirmar compra
                            </button>
                            <button type="button" onClick={() => setConfirmBuyId(null)}>
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={item.rewardOnly || cloudProfile.coins < item.price}
                            onClick={() => setConfirmBuyId(item.id)}
                          >
                            {item.rewardOnly ? 'Bloqueado' : `Comprar (${item.price})`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
