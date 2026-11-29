import React, { useEffect, useState } from 'react';
import type { CloudProfile } from '../../game/types';
import { BadgeIcon, NameLine } from '../Badges';
import { RubyPortrait } from '../RubyPortrait';

type UniverseTab = 'coleccion' | 'pareja' | 'clanes' | 'chat' | 'pase' | 'eventos' | 'fama';

interface UniversePanelProps {
  accountToken: string;
  cloudProfile: CloudProfile | null;
  onCloudAction: (action: string, data?: Record<string, any>) => Promise<any>;
  onCloudRequest: <T = any>(action: string, data?: Record<string, any>) => Promise<T>;
  onUpdateCloudProfile: (p: CloudProfile) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const UniversePanel: React.FC<UniversePanelProps> = ({
  accountToken,
  cloudProfile,
  onCloudAction,
  onCloudRequest,
  onUpdateCloudProfile,
  onOpenAuth,
}) => {
  const [tab, setTab] = useState<UniverseTab>('coleccion');
  const [status, setStatus] = useState('');
  const [uData, setUData] = useState<any>({});
  const [giftTarget, setGiftTarget] = useState('');
  const [buyConfirmId, setBuyConfirmId] = useState<string | null>(null);
  const [giftItemId, setGiftItemId] = useState<string | null>(null);
  const [pairTarget, setPairTarget] = useState('');
  const [confirmLeavePair, setConfirmLeavePair] = useState(false);
  const [visitedPair, setVisitedPair] = useState<any>(null);
  const [clanTag, setClanTag] = useState('');
  const [clanName, setClanName] = useState('');
  const [confirmLeaveClan, setConfirmLeaveClan] = useState(false);
  const [chatText, setChatText] = useState('');
  const [chatTo, setChatTo] = useState('');
  const [redeemCode, setRedeemCode] = useState('');
  const [founderCodeText, setFounderCodeText] = useState('');
  const [founderCodeReward, setFounderCodeReward] = useState('200');
  const [founderEventMsg, setFounderEventMsg] = useState('');

  const isFounder = !!cloudProfile && (cloudProfile.founder53 || cloudProfile.badge57 === 'F');

  const refreshUniverse = async () => {
    try {
      const res = await onCloudRequest<any>('universe70', { token: accountToken });
      if (res) setUData(res);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshUniverse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountToken, tab]);

  const items: { id: string; name: string; kind: string; color: string; price: number; icon?: string }[] =
    uData.catalog || [];
  const ownedIds: string[] = uData.owned || [];
  const equipped: Record<string, string | null> = uData.equipped || cloudProfile?.equipped70 || {};

  return (
    <div id="universe70" className="universe70">
      <h2>UNIVERSO EVOLUTION</h2>
      <div className="uTabs70">
        {(
          [
            ['coleccion', 'Colección'],
            ['pareja', 'Pareja'],
            ['clanes', 'Clanes'],
            ['chat', 'Chat'],
            ['pase', 'Pase'],
            ['eventos', 'Eventos'],
            ['fama', 'Fama'],
          ] as [UniverseTab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={tab === k ? 'selected' : undefined}
            onClick={() => {
              setStatus('');
              setTab(k);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {status && <p className="uStatus70">{status}</p>}

      {!accountToken ? (
        <div className="uSection70">
          <p>Inicia sesión con tu cuenta online para acceder a Colección, Pareja, Clanes y Chat.</p>
          <button type="button" onClick={() => onOpenAuth('login')}>
            Iniciar sesión
          </button>
        </div>
      ) : (
        <>
          {tab === 'coleccion' && (
            <div className="uSection70">
              <h3>Marcos, estelas, mascotas y fondos</h3>
              <p>Monedas disponibles: {cloudProfile?.coins ?? 0}</p>
              <div className="uGrid70">
                {items.map((it) => {
                  const has = ownedIds.includes(it.id);
                  const isEq = equipped[it.kind] === it.id;
                  return (
                    <div
                      key={it.id}
                      className="uItem70"
                      style={{ '--uColor': it.color || '#c7a4ff' } as React.CSSProperties}
                    >
                      <span className="uIcon70">{it.icon || '✦'}</span>
                      <strong>{it.name}</strong>
                      <small>{it.kind}</small>
                      {has ? (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await onCloudAction('equip70', {
                                id: isEq ? null : it.id,
                                kind: it.kind,
                              });
                              if (res?.profile) onUpdateCloudProfile(res.profile);
                              setStatus(isEq ? 'Desequipado.' : `${it.name} equipado.`);
                              refreshUniverse();
                            } catch (e) {
                              setStatus(e instanceof Error ? e.message : 'Error');
                            }
                          }}
                        >
                          {isEq ? 'Quitar' : 'Equipar'}
                        </button>
                      ) : buyConfirmId === it.id ? (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              setBuyConfirmId(null);
                              try {
                                const res = await onCloudAction('buy70', { id: it.id });
                                if (res?.profile) onUpdateCloudProfile(res.profile);
                                setStatus(`${it.name} adquirido.`);
                                refreshUniverse();
                              } catch (e) {
                                setStatus(e instanceof Error ? e.message : 'Error');
                              }
                            }}
                          >
                            Confirmar
                          </button>
                          <button type="button" onClick={() => setBuyConfirmId(null)}>
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => setBuyConfirmId(it.id)}>
                          Comprar ({it.price})
                        </button>
                      )}
                      {giftItemId === it.id ? (
                        <div>
                          <input
                            placeholder="Destinatario"
                            value={giftTarget}
                            onChange={(e) => setGiftTarget(e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              if (!giftTarget.trim()) return;
                              try {
                                const res = await onCloudAction('giftItem70', {
                                  id: it.id,
                                  to: giftTarget.trim(),
                                });
                                setGiftItemId(null);
                                setStatus(res?.message || 'Regalo enviado.');
                                refreshUniverse();
                              } catch (e) {
                                setStatus(e instanceof Error ? e.message : 'Error');
                              }
                            }}
                          >
                            Enviar
                          </button>
                          <button type="button" onClick={() => setGiftItemId(null)}>
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setGiftItemId(it.id)}>
                          Regalar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'pareja' && (
            <div className="uSection70">
              <h3>Vínculo de pareja</h3>
              {uData.pair ? (
                <>
                  <p>
                    Pareja actual: <NameLine name={uData.pair.partner} role={uData.pair.badge57} /> ·
                    Afinidad: {uData.pair.bond || 0}
                  </p>
                  <div className="uTabs70">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await onCloudAction('pairHeart70');
                          setStatus(res?.message || 'Corazón diario enviado.');
                          refreshUniverse();
                        } catch (e) {
                          setStatus(e instanceof Error ? e.message : 'Ya enviado hoy');
                        }
                      }}
                    >
                      ♥ Enviar corazón diario
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await onCloudAction('visit70', { target: uData.pair.partner });
                          setVisitedPair(res?.profile || null);
                        } catch (e) {
                          setStatus(e instanceof Error ? e.message : 'Error');
                        }
                      }}
                    >
                      Visitar perfil
                    </button>
                    {confirmLeavePair ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            setConfirmLeavePair(false);
                            try {
                              await onCloudAction('pairLeave70');
                              setStatus('Vínculo disuelto.');
                              refreshUniverse();
                            } catch (e) {
                              setStatus(e instanceof Error ? e.message : 'Error');
                            }
                          }}
                        >
                          Confirmar separación
                        </button>
                        <button type="button" onClick={() => setConfirmLeavePair(false)}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setConfirmLeavePair(true)}>
                        Terminar vínculo
                      </button>
                    )}
                  </div>
                  {visitedPair && (
                    <div className="playerCard54" style={{ marginTop: 8 }}>
                      {visitedPair.founder53 ? (
                        <RubyPortrait className="playerPortrait54 rubyPortrait72 rubyVisit72" />
                      ) : (
                        <div className="playerPortrait54">
                          <img src="/logo.png" alt={visitedPair.name} />
                        </div>
                      )}
                      <div className="playerDetails54">
                        <NameLine name={visitedPair.name} role={visitedPair.badge57} />
                        <p>
                          Mejor masa: {visitedPair.best} · Victorias: {visitedPair.wins}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <input
                    placeholder="Nombre del jugador para proponer pareja"
                    value={pairTarget}
                    onChange={(e) => setPairTarget(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!pairTarget.trim()) return;
                      try {
                        const res = await onCloudAction('pairAsk70', { to: pairTarget.trim() });
                        setStatus(res?.message || 'Propuesta enviada.');
                        refreshUniverse();
                      } catch (e) {
                        setStatus(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Proponer pareja
                  </button>
                  {(uData.pairRequests || []).map((req: any) => (
                    <div key={req.from} className="friendsRow82">
                      <span>
                        Propuesta de <NameLine name={req.from} role={req.badge57} />
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await onCloudAction('pairAccept70', { from: req.from });
                            setStatus(`¡Vínculo aceptado con ${req.from}!`);
                            refreshUniverse();
                          } catch (e) {
                            setStatus(e instanceof Error ? e.message : 'Error');
                          }
                        }}
                      >
                        Aceptar
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {tab === 'clanes' && (
            <div className="uSection70">
              <h3>Clanes</h3>
              {uData.clan ? (
                <>
                  <p>
                    Clan: [{uData.clan.tag}] {uData.clan.name} · Miembros:{' '}
                    {(uData.clan.members || []).length}
                  </p>
                  {confirmLeaveClan ? (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          setConfirmLeaveClan(false);
                          try {
                            await onCloudAction('clanLeave70');
                            setStatus('Saliste del clan.');
                            refreshUniverse();
                          } catch (e) {
                            setStatus(e instanceof Error ? e.message : 'Error');
                          }
                        }}
                      >
                        Confirmar salida
                      </button>
                      <button type="button" onClick={() => setConfirmLeaveClan(false)}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setConfirmLeaveClan(true)}>
                      Abandonar clan
                    </button>
                  )}
                </>
              ) : (
                <>
                  <input
                    placeholder="Etiqueta del clan (3-5 letras)"
                    maxLength={5}
                    value={clanTag}
                    onChange={(e) => setClanTag(e.target.value.toUpperCase())}
                  />
                  <input
                    placeholder="Nombre del clan (para crear)"
                    value={clanName}
                    onChange={(e) => setClanName(e.target.value)}
                  />
                  <div className="uTabs70">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!clanTag.trim() || !clanName.trim()) return;
                        try {
                          const res = await onCloudAction('clanCreate70', {
                            tag: clanTag.trim(),
                            name: clanName.trim(),
                          });
                          setStatus(res?.message || 'Clan creado.');
                          refreshUniverse();
                        } catch (e) {
                          setStatus(e instanceof Error ? e.message : 'Error');
                        }
                      }}
                    >
                      Crear clan
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!clanTag.trim()) return;
                        try {
                          const res = await onCloudAction('clanJoin70', { tag: clanTag.trim() });
                          setStatus(res?.message || 'Te uniste al clan.');
                          refreshUniverse();
                        } catch (e) {
                          setStatus(e instanceof Error ? e.message : 'Error');
                        }
                      }}
                    >
                      Unirse por etiqueta
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === 'chat' && (
            <div className="uSection70">
              <h3>Chat global y privado</h3>
              <div className="premiumData51" style={{ maxHeight: 190, overflow: 'auto', marginBottom: 8 }}>
                {(uData.chat || []).length ? (
                  (uData.chat || []).map((c: any, idx: number) => (
                    <div key={idx}>
                      <NameLine
                        name={c.from}
                        role={c.badge57}
                        suffix={`${c.to ? ` → ${c.to}` : ''}: ${c.text}`}
                      />
                    </div>
                  ))
                ) : (
                  'Sin mensajes recientes.'
                )}
              </div>
              <input
                placeholder="Destinatario opcional (privado)"
                value={chatTo}
                onChange={(e) => setChatTo(e.target.value)}
              />
              <input
                placeholder="Escribe un mensaje…"
                maxLength={180}
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
              />
              <button
                type="button"
                onClick={async () => {
                  if (!chatText.trim()) return;
                  try {
                    await onCloudAction('chat70', { text: chatText.trim(), to: chatTo.trim() || undefined });
                    setChatText('');
                    refreshUniverse();
                  } catch (e) {
                    setStatus(e instanceof Error ? e.message : 'Error al enviar');
                  }
                }}
              >
                Enviar
              </button>
            </div>
          )}

          {tab === 'pase' && (
            <div className="uSection70">
              <h3>Pase Evolution</h3>
              <progress max={50} value={Math.min(50, cloudProfile?.level60 || 1)} />
              <p>
                Nivel actual: {cloudProfile?.level60 || 1}/50 · Completa expediciones y misiones para
                desbloquear cosméticos del pase.
              </p>
            </div>
          )}

          {tab === 'eventos' && (
            <div className="uSection70">
              <h3>Códigos y eventos</h3>
              <input
                placeholder="Código promocional"
                value={redeemCode}
                onChange={(e) => setRedeemCode(e.target.value)}
              />
              <button
                type="button"
                onClick={async () => {
                  if (!redeemCode.trim()) return;
                  try {
                    const res = await onCloudAction('redeem70', { code: redeemCode.trim() });
                    if (res?.profile) onUpdateCloudProfile(res.profile);
                    setRedeemCode('');
                    setStatus(res?.message || 'Código canjeado.');
                  } catch (e) {
                    setStatus(e instanceof Error ? e.message : 'Código inválido');
                  }
                }}
              >
                Canjear código
              </button>
              {isFounder && (
                <div className="admin60">
                  <h4>Acciones del Fundador</h4>
                  <input
                    placeholder="Nuevo código"
                    value={founderCodeText}
                    onChange={(e) => setFounderCodeText(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Recompensa (monedas)"
                    value={founderCodeReward}
                    onChange={(e) => setFounderCodeReward(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!founderCodeText.trim()) return;
                      try {
                        const res = await onCloudAction('code70', {
                          code: founderCodeText.trim(),
                          coins: Number(founderCodeReward) || 200,
                        });
                        setFounderCodeText('');
                        setStatus(res?.message || 'Código creado.');
                      } catch (e) {
                        setStatus(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Crear código
                  </button>
                  <input
                    placeholder="Mensaje de evento global"
                    value={founderEventMsg}
                    onChange={(e) => setFounderEventMsg(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!founderEventMsg.trim()) return;
                      try {
                        const res = await onCloudAction('event70', { text: founderEventMsg.trim() });
                        setFounderEventMsg('');
                        setStatus(res?.message || 'Evento activado.');
                      } catch (e) {
                        setStatus(e instanceof Error ? e.message : 'Error');
                      }
                    }}
                  >
                    Publicar evento
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'fama' && (
            <div className="uSection70">
              <img src="/founder-beast56.svg" alt="Bestia fundadora" className="uFounder70" />
              <h3 style={{ textAlign: 'center' }}>
                SABINO~GIAN <BadgeIcon role="F" />
              </h3>
              <p style={{ textAlign: 'center' }}>
                Creador supremo y origen de EVOLUTION SBN 2027.
              </p>
              <div className="premiumData51">
                {(uData.fame || []).map((f: any, idx: number) => (
                  <div key={idx}>
                    #{idx + 1} <NameLine name={f.name} role={f.badge57} suffix={` · ${f.best} masa`} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
