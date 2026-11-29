import React, { useState } from 'react';
import { roles80 } from '../../game/gameData';

interface OnlinePanelProps {
  role80: string;
  nightmare80: boolean;
  party74: number;
  onlineStatus: string;
  connecting: boolean;
  roomCode: string;
  serverUrl: string;
  officialServer: boolean;
  savedFriends: string[];
  onRole80Change: (r: string) => void;
  onNightmare80Change: (n: boolean) => void;
  onParty74Change: (p: number) => void;
  onRoomCodeChange: (c: string) => void;
  onServerUrlChange: (s: string) => void;
  onPublicRoom: () => void;
  onCreateRoom: () => void;
  onCreateTournament: () => void;
  onJoinRoom: () => void;
  onCancelConnect: () => void;
  onOpenFriendsOverlay: () => void;
  onRemoveSavedFriend: (name: string) => void;
}

export const OnlinePanel: React.FC<OnlinePanelProps> = ({
  role80,
  nightmare80,
  party74,
  onlineStatus,
  connecting,
  roomCode,
  serverUrl,
  officialServer,
  savedFriends,
  onRole80Change,
  onNightmare80Change,
  onParty74Change,
  onRoomCodeChange,
  onServerUrlChange,
  onPublicRoom,
  onCreateRoom,
  onCreateTournament,
  onJoinRoom,
  onCancelConnect,
  onOpenFriendsOverlay,
  onRemoveSavedFriend,
}) => {
  const [showFriends42, setShowFriends42] = useState(false);
  const [showConnection, setShowConnection] = useState(false);
  const solo84 = party74 === 1;

  return (
    <div id="online">
      <div className="forbidden80">
        <h3>ROL DE EXPEDICIÓN</h3>
        <select value={role80} onChange={(e) => onRole80Change(e.target.value)}>
          {Object.entries(roles80).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <label>
          Modo pesadilla · reyes +60% vida{' '}
          <input
            type="checkbox"
            checked={nightmare80}
            onChange={(e) => onNightmare80Change(e.target.checked)}
          />
        </label>
      </div>

      <h2>EXPEDICIÓN ONLINE</h2>
      <label>
        Equipo{' '}
        <select
          id="party74"
          value={String(party74)}
          onChange={(e) => onParty74Change(Number(e.target.value))}
        >
          <option value="1">Solitario · 1 jugador</option>
          <option value="2">Dúo · 1–2 jugadores</option>
          <option value="4">Escuadra · 1–4 jugadores</option>
        </select>
      </label>
      <p>No necesitas llenar el equipo. Los presentes marcan Listo y el líder inicia.</p>
      <p id="onlineStatus" role="status">
        {onlineStatus}
      </p>
      <button id="cancelConnect" type="button" hidden={!connecting} onClick={onCancelConnect}>
        Cancelar conexión
      </button>

      <input
        id="code"
        maxLength={12}
        placeholder="Código de sala"
        hidden={solo84}
        value={roomCode}
        onChange={(e) => onRoomCodeChange(e.target.value)}
      />
      <button id="publicRoom" type="button" disabled={connecting} onClick={onPublicRoom}>
        {solo84 ? 'Jugar solo online' : 'Buscar equipo'}
      </button>
      <button
        id="create"
        type="button"
        disabled={connecting}
        hidden={solo84}
        onClick={onCreateRoom}
      >
        Crear sala
      </button>
      <button
        id="tournament50"
        type="button"
        disabled={connecting}
        hidden
        onClick={onCreateTournament}
      >
        Crear torneo
      </button>
      <button id="join" type="button" disabled={connecting} hidden={solo84} onClick={onJoinRoom}>
        Unirse
      </button>

      <button
        id="friendsToggle42"
        type="button"
        onClick={() => {
          setShowFriends42((v) => !v);
          onOpenFriendsOverlay();
        }}
      >
        Amigos guardados
      </button>
      <div id="friendsPane42" hidden={!showFriends42}>
        <small>Contactos locales por nombre, no cuentas ni presencia global.</small>
        <div id="friendsList42">
          {!savedFriends.length ? (
            <p>Agrega amigos desde la sala.</p>
          ) : (
            savedFriends.map((n) => (
              <div key={n}>
                {n}{' '}
                <button type="button" onClick={() => onRemoveSavedFriend(n)}>
                  Quitar
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <button
        id="advanced"
        type="button"
        hidden={officialServer}
        onClick={() => setShowConnection((v) => !v)}
      >
        Configuración de servidor (desarrollo)
      </button>
      <div id="connection" hidden={!showConnection}>
        <input
          id="server"
          placeholder="Servidor wss://..."
          disabled={officialServer}
          value={serverUrl}
          onChange={(e) => onServerUrlChange(e.target.value)}
        />
      </div>
    </div>
  );
};
