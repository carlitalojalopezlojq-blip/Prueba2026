import React, { useEffect, useState } from 'react';
import { arenaOptions, roleShort80 } from '../game/gameData';
import type { DifficultyLevel, LobbyState } from '../game/types';
import { NameLine } from './Badges';

interface LobbyModalProps {
  lobby: LobbyState | null;
  playerId: string;
  accountToken: string;
  error: string;
  pendingFriendCount: number;
  onSend: (msg: Record<string, any>) => void;
  onAddFriend: (player: { name: string; publicId?: string | null }) => Promise<boolean>;
  onOpenFriends: () => void;
  onExitRequest: () => void;
}

export const LobbyModal: React.FC<LobbyModalProps> = ({
  lobby,
  playerId,
  accountToken,
  error,
  pendingFriendCount,
  onSend,
  onAddFriend,
  onOpenFriends,
  onExitRequest,
}) => {
  const [arenaVal, setArenaVal] = useState('neon');
  const [modeVal, setModeVal] = useState('survival');
  const [botsVal, setBotsVal] = useState(0);
  const [diffVal, setDiffVal] = useState<DifficultyLevel>('normal');
  const [advVal, setAdvVal] = useState(false);
  const [chatText, setChatText] = useState('');
  const [shareMsg, setShareMsg] = useState('');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [kickConfirmId, setKickConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!lobby) return;
    setArenaVal(lobby.settings.arena);
    setModeVal(lobby.settings.mode);
    setBotsVal(lobby.settings.bots);
    setDiffVal(lobby.settings.difficulty);
    setAdvVal(!!lobby.settings.advanced);
  }, [lobby]);

  if (!lobby) return null;

  const isHost = lobby.host === playerId;
  const exp = !!lobby.settings.party74;
  const myEntry = lobby.players.find((p) => p.id === playerId);
  const ready = !!myEntry?.ready;
  const maxSlots = lobby.settings.party74 || (lobby.settings.mode === 'duel' ? 2 : 10);
  const canStartExp =
    !exp ||
    (lobby.players.length >= 1 &&
      lobby.players.length <= (lobby.settings.party74 || 10) &&
      lobby.players.every((p) => p.ready && p.connected));
  const canLoadCheckpoint =
    lobby.settings.party74 === 1 &&
    isHost &&
    lobby.players.every((p) => p.ready && p.connected) &&
    !!accountToken;
  const canInvite = !!(
    lobby.settings.party74 !== 1 && lobby.players.length < (lobby.settings.party74 || 10)
  );

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: `EVOLUTION SBN 2027 · Sala ${lobby.code}` });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(lobby.code);
        setShareMsg(`Código copiado: ${lobby.code}`);
        return;
      } catch {
        // fallback inline
      }
    }
    setShareMsg(`Código de sala: ${lobby.code}`);
  };

  return (
    <div id="lobby42">
      <section>
        <h2>
          SALA PRIVADA · <span id="lobbyCode42">{lobby.code}</span> ·{' '}
          <span id="lobbyCount42">
            {lobby.players.length} / {maxSlots}
            {lobby.nightmare80 ? ' · PESADILLA' : ''}
            {lobby.tournament ? ' · TORNEO (mín. 3)' : ''}
          </span>
        </h2>
        <p id="lobbyError42" role="status">
          {error || shareMsg}
        </p>
        <div className="lobbyCols">
          <div className="lobbyBox">
            <b>JUGADORES</b>
            <div id="lobbyRoster42">
              {lobby.players.map((p) => (
                <div key={p.id}>
                  <NameLine
                    name={p.name}
                    role={p.badge57}
                    suffix={
                      ' · ' +
                      (roleShort80[p.role80 || ''] || '') +
                      ' · ' +
                      (!p.connected
                        ? 'Reconectando'
                        : (p.id === lobby.host ? 'Líder · ' : '') +
                          (p.ready ? 'Listo' : 'Preparándose'))
                    }
                  />
                  {p.id !== playerId && (
                    <>
                      <button
                        type="button"
                        disabled={!!addedIds[p.id]}
                        onClick={async () => {
                          const ok = await onAddFriend({ name: p.name, publicId: p.publicId });
                          if (ok) setAddedIds((prev) => ({ ...prev, [p.id]: true }));
                        }}
                      >
                        {addedIds[p.id] ? 'Añadido' : '+ Amigo'}
                      </button>
                      {isHost &&
                        (kickConfirmId === p.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setKickConfirmId(null);
                                onSend({ type: 'lobbyKick', id: p.id });
                              }}
                            >
                              Confirmar retirar
                            </button>
                            <button type="button" onClick={() => setKickConfirmId(null)}>
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button type="button" onClick={() => setKickConfirmId(p.id)}>
                            Retirar
                          </button>
                        ))}
                    </>
                  )}
                </div>
              ))}
            </div>
            {canInvite && (
              <button id="lobbyInvite82" type="button" onClick={onOpenFriends}>
                Invitar amigos{pendingFriendCount ? ` · ${pendingFriendCount}` : ''}
              </button>
            )}
            {lobby.settings.party74 !== 1 && (
              <button id="lobbyShare42" type="button" onClick={handleShare}>
                Compartir código
              </button>
            )}
            {!(isHost && !exp) && (
              <button
                id="lobbyReady42"
                type="button"
                onClick={() => onSend({ type: 'lobbyReady', ready: !ready })}
              >
                {ready ? 'No listo' : 'Estoy listo'}
              </button>
            )}
          </div>

          <div className="lobbyBox" id="lobbyConfig74" hidden={exp}>
            <b>CONFIGURACIÓN DEL ANFITRIÓN</b>
            <label>
              Arena{' '}
              <select
                id="lobbyArena42"
                value={arenaVal}
                disabled={!isHost || !!lobby.tournament}
                onChange={(e) => setArenaVal(e.target.value)}
              >
                {arenaOptions.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.lobbyLabel || a.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Modo{' '}
              <select
                id="lobbyMode42"
                value={modeVal}
                disabled={!isHost || !!lobby.tournament}
                onChange={(e) => setModeVal(e.target.value)}
              >
                <option value="survival">Supervivencia</option>
                <option value="invasion">Invasión</option>
                <option value="teams">Equipos</option>
                <option value="royale">Battle Royale</option>
                <option value="duel">Duelo</option>
              </select>
            </label>
            <label>
              Bots{' '}
              <select
                id="lobbyBots42"
                value={String(botsVal)}
                disabled={!isHost || !!lobby.tournament}
                onChange={(e) => setBotsVal(Number(e.target.value))}
              >
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={String(n)}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Dificultad{' '}
              <select
                id="lobbyDifficulty42"
                value={diffVal}
                disabled={!isHost || !!lobby.tournament}
                onChange={(e) => setDiffVal(e.target.value as DifficultyLevel)}
              >
                <option value="easy">Fácil</option>
                <option value="normal">Normal</option>
                <option value="hard">Difícil</option>
                <option value="nightmare">Pesadilla</option>
              </select>
            </label>
            <label>
              <input
                id="lobbyAdvanced42"
                type="checkbox"
                style={{ width: 'auto' }}
                checked={advVal}
                disabled={!isHost || !!lobby.tournament}
                onChange={(e) => setAdvVal(e.target.checked)}
              />{' '}
              Reglas avanzadas (experimental)
            </label>
            <small>
              Supervivencia e invasión: habilidades, titanes y clima. Duelo, equipos y Battle Royale
              no añaden bots en esta beta.
            </small>
            {isHost && !lobby.tournament && (
              <button
                id="lobbySave42"
                type="button"
                onClick={() =>
                  onSend({
                    type: 'lobbySettings',
                    arena: arenaVal,
                    mode: modeVal,
                    bots: botsVal,
                    difficulty: diffVal,
                    advanced: advVal,
                  })
                }
              >
                Aplicar reglas
              </button>
            )}
          </div>

          <div className="lobbyBox">
            <b>CHAT DE SALA</b>
            <div id="lobbyMessages42">
              {lobby.chat.map((x, i) => (
                <div key={i}>
                  <NameLine name={x.name} role={x.badge57} suffix={`: ${x.text}`} />
                </div>
              ))}
            </div>
            <form
              id="lobbyChat42"
              onSubmit={(e) => {
                e.preventDefault();
                if (chatText.trim()) {
                  onSend({ type: 'lobbyChat', text: chatText });
                  setChatText('');
                }
              }}
            >
              <input
                id="lobbyText42"
                maxLength={160}
                placeholder="Mensaje"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
              />
              <button type="submit">Enviar</button>
            </form>
          </div>

          <div className="lobbyBox">
            {isHost && (
              <button
                id="lobbyStart42"
                type="button"
                disabled={!canStartExp}
                onClick={() => onSend({ type: 'lobbyStart' })}
              >
                INICIAR PARTIDA
              </button>
            )}
            {canLoadCheckpoint && (
              <button type="button" onClick={() => onSend({ type: 'loadCheckpoint86' })}>
                Recuperar expedición guardada
              </button>
            )}
            <button id="lobbyExit42" type="button" onClick={onExitRequest}>
              Salir al menú
            </button>
            <p>Todos deben marcar Listo, incluido el líder.</p>
          </div>
        </div>
      </section>
    </div>
  );
};
