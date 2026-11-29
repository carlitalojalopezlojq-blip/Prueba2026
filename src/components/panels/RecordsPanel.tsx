import React from 'react';
import { modeNames } from '../../game/gameData';
import type { LocalProfile } from '../../game/types';

interface RecordsPanelProps {
  bestMass: number;
  profile: LocalProfile;
}

export const RecordsPanel: React.FC<RecordsPanelProps> = ({ bestMass, profile }) => {
  const historyStr = profile.history
    .map((r) => `${modeNames[r.mode] || r.mode}: ${r.mass} (${r.seconds}s)`)
    .join(' | ');

  return (
    <div id="records">
      <h2>TUS RÉCORDS LOCALES</h2>
      <p id="recordText">
        Mejor masa: {bestMass}
        {historyStr ? ` · ${historyStr}` : ''}
      </p>
    </div>
  );
};
