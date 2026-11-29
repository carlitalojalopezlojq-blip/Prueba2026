import React, { useState } from 'react';
import type { FriendEntry82, FriendsData82 } from '../game/types';
import { NameLine } from './Badges';
import { RubyPortrait } from './RubyPortrait';

const STATUS_LABELS: Record<string, string> = {
  online: 'En línea',
  offline: 'Desconectado',
  lobby: 'En sala',
  playing: 'En partida',
};

interface FriendsOverlayProps {
  open: boolean;
  tab: 'friends' | 'search' | 'inbox' | 'profile';
  data: FriendsData82 | null;
  found: FriendEntry82 | null;
  inspected: FriendEntry82 | null;
  returnTab: 'friends' | 'search' | 'inbox';
  notice: string;
  working: boolean;
  loggedIn: boolean;
  inLobby: boolean;
  canInvite: boolean;
  activeMatch: boolean;
  roomCode: string;
  fxVol: number;
  muted: boolean;
  toastItem: { name: string; badge57?: 'F' | 'V' | null; isInvite: boolean } | null;
  onClose: () => void;
  onTabChange: (t: 'friends' | 'search' | 'inbox' | 'profile') => void;
  onInspect: (p: FriendEntry82, from: 'friends' | 'search') => void;
  onSearch: (query: string) => void;
  onPerform: (action: string, payload: Record<string, any>) => void;
  onToastClick: () => void;
}

export const FriendsOverlay: React.FC<FriendsOverlayProps> = ({
  open,
  tab,
  data,
  found,
  inspected,
  returnTab,
  notice,
  working,
  loggedIn,
  inLobby,
  canInvite,
  activeMatch,
  roomCode,
  fxVol,
  muted,
  toastItem,
  onClose,
  onTabChange,
  onInspect,
  onSearch,
  onPerform,
  onToastClick,
}) => {
  const [term, setTerm] = useState('');
  const [confirmInviteKey, setConfirmInviteKey] = useState<string | null>(null);

  const count = (data?.requests.length || 0) + (data?.invites.length || 0);

  const renderFriendshipBtn = (p: FriendEntry82) => {
    if (p.self) return <small className="self83">Tu perfil</small>;
    const label = p.friend
      ? 'Ya son amigos'
      : p.sent
        ? 'Solicitud enviada'
        : p.received
          ? 'Aceptar solicitud'
          : 'Añadir amigo';
    return (
      <button
        type="button"
        disabled={!!(p.friend || p.sent) || working}
        onClick={() => onPerform(p.received ? 'accept52' : 'request52', { publicId: p.id })}
      >
        {label}
      </button>
    );
  };

  return (
    <>
      {toastItem && (
        <button type="button" className="friendsToast82" onClick={onToastClick}>
          <strong>
            <NameLine name={toastItem.name} role={toastItem.badge57} />
          </strong>
          <small>
            {(toastItem.isInvite ? 'Te invita a jugar' : 'Te envió una solicitud de amistad') +
              ' · Toca para ver'}
          </small>
        </button>
      )}
      {open && (
        <div className="friendsOverlay82">
          <section className="friendsPanel82">
            <header>
              <h2>AMIGOS Y EQUIPO</h2>
              <button type="button" onClick={onClose}>
                Cerrar
              </button>
            </header>
            <div className="friendsTabs82">
              {(
                [
                  ['friends', 'Amigos'],
                  ['search', 'Buscar'],
                  ['inbox', 'Solicitudes' + (count ? ` (${count})` : '')],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={tab === k ? 'selected82' : undefined}
                  onClick={() => {
                    setConfirmInviteKey(null);
                    onTabChange(k);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="friendsNotice82" role="status">
              {notice}
            </p>
            <div>
              {!loggedIn ? (
                <p>Inicia sesión para agregar e invitar amigos.</p>
              ) : tab === 'profile' && inspected ? (
                <>
                  <button
                    type="button"
                    onClick={() => onTabChange(returnTab === 'friends' ? 'friends' : 'search')}
                  >
                    ← Volver a {returnTab === 'friends' ? 'amigos' : 'búsqueda'}
                  </button>
                  <div
                    className={
                      'inspectCard83' + (inspected.badge57 === 'F' ? ' inspectFounder83' : '')
                    }
                  >
                    <div className="inspectPortrait83">
                      {inspected.badge57 === 'F' ? (
                        <RubyPortrait
                          className="playerPortrait54 rubyVisit72"
                          fxVol={fxVol}
                          muted={muted}
                          autoPlayOnVisible
                        />
                      ) : (
                        <img src="/logo.png" alt="Avatar de jugador" />
                      )}
                    </div>
                    <div>
                      <small>
                        {inspected.badge57 === 'F'
                          ? 'FUNDADOR SUPREMO'
                          : inspected.badge57 === 'V'
                            ? 'JUGADOR VERIFICADO'
                            : 'PERFIL PÚBLICO'}
                      </small>
                      <h2>
                        <NameLine name={inspected.name} role={inspected.badge57} />
                      </h2>
                      <p>ID: {inspected.id}</p>
                      <strong>NIVEL {inspected.level ?? 1}</strong>
                      <small>{STATUS_LABELS[inspected.status] || 'Desconocido'}</small>
                    </div>
                  </div>
                  <div className="inspectStats83">
                    {(
                      [
                        ['XP online', inspected.xp],
                        ['Récord', inspected.best],
                        ['Victorias', inspected.wins],
                        ['Eliminaciones', inspected.kills],
                        ['Partidas', inspected.games],
                        ['Reyes derrotados', inspected.bosses],
                      ] as const
                    ).map(([label, val]) => (
                      <div key={label}>
                        <small>{label}</small>
                        <strong>{String(val ?? 0)}</strong>
                      </div>
                    ))}
                  </div>
                  {renderFriendshipBtn(inspected)}
                </>
              ) : tab === 'friends' ? (
                !data ? (
                  <p>Consultando amigos…</p>
                ) : (
                  <>
                    {(
                      [
                        [
                          `CONECTADOS · ${data.friends.filter((x) => x.status !== 'offline').length}`,
                          data.friends.filter((x) => x.status !== 'offline'),
                        ],
                        [
                          `DESCONECTADOS · ${data.friends.filter((x) => x.status === 'offline').length}`,
                          data.friends.filter((x) => x.status === 'offline'),
                        ],
                      ] as const
                    ).map(([heading, players]) => (
                      <React.Fragment key={heading}>
                        <h3>{heading}</h3>
                        {!players.length && <small>Ningún amigo</small>}
                        {players.map((p) => (
                          <div key={p.id} className="friendsRow82">
                            <div className="friendsName82">
                              <NameLine name={p.name} role={p.badge57} />
                              <small className={`state82 ${p.status}`}>
                                {STATUS_LABELS[p.status] || 'Desconocido'}
                              </small>
                            </div>
                            <div className="friendsActions82">
                              <button type="button" onClick={() => onInspect(p, 'friends')}>
                                Inspeccionar
                              </button>
                              <button
                                type="button"
                                disabled={
                                  p.status === 'offline' ||
                                  p.status === 'playing' ||
                                  !inLobby ||
                                  !canInvite ||
                                  working
                                }
                                onClick={() =>
                                  onPerform('invite82', { publicId: p.id, code: roomCode })
                                }
                              >
                                Invitar
                              </button>
                            </div>
                          </div>
                        ))}
                      </React.Fragment>
                    ))}
                    {!inLobby && (
                      <small>Crea una sala de dúo o escuadra para invitar a tus amigos.</small>
                    )}
                  </>
                )
              ) : tab === 'search' ? (
                <>
                  <form
                    className="friendsSearch82"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!working) onSearch(term.trim());
                    }}
                  >
                    <input
                      placeholder="Usuario o ID público"
                      maxLength={36}
                      autoCapitalize="none"
                      spellCheck={false}
                      value={term}
                      onChange={(e) => setTerm(e.target.value)}
                    />
                    <button type="submit" disabled={working}>
                      Buscar
                    </button>
                  </form>
                  {found && (
                    <div className="friendsRow82">
                      <div className="friendsName82">
                        <NameLine name={found.name} role={found.badge57} />
                        <small>
                          ID: {found.id} · NV. {found.level ?? 1}
                        </small>
                      </div>
                      <div className="friendsActions82">
                        <button type="button" onClick={() => onInspect(found, 'search')}>
                          Inspeccionar
                        </button>
                        {renderFriendshipBtn(found)}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h3>INVITACIONES DE EQUIPO</h3>
                  {!data?.invites.length && <small>No tienes invitaciones pendientes.</small>}
                  {(data?.invites || []).map((p) => {
                    const invKey = `${p.id}:${p.code}`;
                    const needsConfirm = (activeMatch || inLobby) && confirmInviteKey !== invKey;
                    return (
                      <div key={invKey} className="friendsRow82">
                        <div className="friendsName82">
                          <NameLine name={p.name} role={p.badge57} />
                          <small>
                            {(p.party === 2 ? 'Dúo' : 'Escuadra') +
                              (p.nightmare ? ' · Pesadilla' : '')}
                          </small>
                        </div>
                        <div className="friendsActions82">
                          {confirmInviteKey === invKey ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmInviteKey(null);
                                  onPerform('respond82', {
                                    publicId: p.id,
                                    code: p.code,
                                    accept: true,
                                  });
                                }}
                              >
                                Confirmar cambio
                              </button>
                              <button type="button" onClick={() => setConfirmInviteKey(null)}>
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  if (needsConfirm) {
                                    setConfirmInviteKey(invKey);
                                  } else {
                                    onPerform('respond82', {
                                      publicId: p.id,
                                      code: p.code,
                                      accept: true,
                                    });
                                  }
                                }}
                              >
                                Aceptar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onPerform('respond82', {
                                    publicId: p.id,
                                    code: p.code,
                                    accept: false,
                                  })
                                }
                              >
                                Rechazar
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <h3>SOLICITUDES DE AMISTAD</h3>
                  {!data?.requests.length && <small>No tienes solicitudes pendientes.</small>}
                  {(data?.requests || []).map((p) => (
                    <div key={p.id} className="friendsRow82">
                      <div className="friendsName82">
                        <NameLine name={p.name} role={p.badge57} />
                      </div>
                      <div className="friendsActions82">
                        <button
                          type="button"
                          onClick={() => onPerform('accept52', { publicId: p.id })}
                        >
                          Aceptar
                        </button>
                        <button
                          type="button"
                          onClick={() => onPerform('reject52', { publicId: p.id })}
                        >
                          Rechazar
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
};
