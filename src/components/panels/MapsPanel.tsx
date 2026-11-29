import React from 'react';
import { arenaOptions, route74Worlds } from '../../game/gameData';

interface MapsPanelProps {
  arena: string;
  onSelectArena: (v: string) => void;
}

export const MapsPanel: React.FC<MapsPanelProps> = ({ arena, onSelectArena }) => {
  return (
    <div id="maps">
      <h2>LOS DIEZ MUNDOS</h2>
      <p>
        Desbloquea cada mundo derrotando a sus reyes y atravesando la puerta con todo tu equipo.
      </p>
      <ol id="route74" className="route74">
        {route74Worlds.map(([name, count], i) => (
          <li key={name}>
            {`${i + 1}. ${name} · ${count} ${count === 1 ? 'rey' : 'reyes'}`}
          </li>
        ))}
      </ol>
      <div id="mapChoices" className="choices">
        {arenaOptions.map((a, i) => (
          <button
            key={a.value}
            type="button"
            className={`choice arenaPick${a.value === arena ? ' selected' : ''}`}
            onClick={() => onSelectArena(a.value)}
          >
            <img loading="lazy" alt="" src={`/premium-art/arena-${i}.svg`} />
            {a.label}
          </button>
        ))}
      </div>
      <select id="arena" value={arena} onChange={(e) => onSelectArena(e.target.value)}>
        {arenaOptions.map((a) => (
          <option key={a.value} value={a.value}>
            {a.label}
          </option>
        ))}
      </select>
    </div>
  );
};
