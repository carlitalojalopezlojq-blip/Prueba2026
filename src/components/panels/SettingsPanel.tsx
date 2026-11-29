import React, { useState } from 'react';
import { qualityCards51 } from '../../game/gameData';
import type {
  BetaPreset,
  ControlTheme,
  DifficultyLevel,
  GraphicsMode,
  LangCode,
  QualityLevel,
} from '../../game/types';

export interface SettingsState {
  lang: LangCode;
  betaPreset: BetaPreset;
  diagEnabled: boolean;
  graphics30: GraphicsMode;
  cinema33: boolean;
  quality: QualityLevel;
  musicVol: number;
  fxVol: number;
  vibration: boolean;
  controlSize: number;
  controlTheme: ControlTheme;
  controlOpacity: number;
  leftHanded: boolean;
  fpsLimit: 30 | 60;
  difficulty: DifficultyLevel;
  batterySaver: boolean;
  originClean: boolean;
  sensitivity: number;
  soundOn: boolean;
}

interface SettingsPanelProps {
  settings: SettingsState;
  onUpdate: (patch: Partial<SettingsState>) => void;
  onOpenControlEditor: () => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdate,
  onOpenControlEditor,
  onExportBackup,
  onImportBackup,
}) => {
  const [showBackup, setShowBackup] = useState(false);
  const [backupText, setBackupText] = useState('');
  const [backupStatus, setBackupStatus] = useState('');

  return (
    <div id="settings">
      <h2>AJUSTES</h2>

      <div className="premiumGrid51">
        {qualityCards51.map((card) => {
          const active =
            settings.graphics30 === card.g &&
            settings.betaPreset === card.preset &&
            settings.quality === card.q &&
            settings.fpsLimit === card.fps;
          return (
            <button
              key={card.label}
              type="button"
              className={active ? 'selected' : undefined}
              onClick={() =>
                onUpdate({
                  graphics30: card.g,
                  betaPreset: card.preset,
                  quality: card.q,
                  fpsLimit: card.fps,
                })
              }
            >
              <strong>{card.label}</strong>
              <small>
                {card.g.toUpperCase()} · {card.fps} FPS
              </small>
            </button>
          );
        })}
      </div>

      <div className="premiumTabs51">
        {(
          [
            ['es', 'Español'],
            ['en', 'English'],
            ['pt', 'Português'],
          ] as [LangCode, string][]
        ).map(([code, label]) => (
          <button
            key={code}
            type="button"
            data-lang25={code}
            className={settings.lang === code ? 'selected' : undefined}
            onClick={() => onUpdate({ lang: code })}
          >
            {label}
          </button>
        ))}
      </div>

      <label>
        Rendimiento general{' '}
        <select
          id="betaPreset"
          value={settings.betaPreset}
          onChange={(e) => onUpdate({ betaPreset: e.target.value as BetaPreset })}
        >
          <option value="performance">Rendimiento</option>
          <option value="balanced">Equilibrado</option>
          <option value="high">Calidad alta</option>
          <option value="ultra">Ultra 3D</option>
        </select>
      </label>

      <label>
        Motor gráfico{' '}
        <select
          id="graphics30"
          value={settings.graphics30}
          onChange={(e) => onUpdate({ graphics30: e.target.value as GraphicsMode })}
        >
          <option value="auto">Automático</option>
          <option value="3d">3D WebGL</option>
          <option value="2d">2D Clásico</option>
        </select>
      </label>

      <label>
        Calidad de detalle{' '}
        <select
          id="quality"
          value={settings.quality}
          onChange={(e) => onUpdate({ quality: e.target.value as QualityLevel })}
        >
          <option value="auto">Automática</option>
          <option value="low">Baja</option>
          <option value="medium">Media</option>
          <option value="high">Alta</option>
        </select>
      </label>

      <label>
        Dificultad offline{' '}
        <select
          id="difficulty23"
          value={settings.difficulty}
          onChange={(e) => onUpdate({ difficulty: e.target.value as DifficultyLevel })}
        >
          <option value="easy">Fácil</option>
          <option value="normal">Normal</option>
          <option value="hard">Difícil</option>
          <option value="nightmare">Pesadilla</option>
        </select>
      </label>

      <label>
        Límite de FPS{' '}
        <select
          id="fpsChoice"
          value={String(settings.fpsLimit)}
          onChange={(e) => onUpdate({ fpsLimit: Number(e.target.value) === 30 ? 30 : 60 })}
        >
          <option value="60">60 FPS</option>
          <option value="30">30 FPS</option>
        </select>
      </label>

      <label>
        Estilo de controles{' '}
        <select
          id="controlTheme"
          value={settings.controlTheme}
          onChange={(e) => onUpdate({ controlTheme: e.target.value as ControlTheme })}
        >
          <option value="bio">Orgánico</option>
          <option value="tech">Futurista</option>
          <option value="min">Minimal</option>
        </select>
      </label>

      <label>
        Volumen música ({Math.round(settings.musicVol * 100)}%){' '}
        <input
          id="musicVol"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.musicVol}
          onChange={(e) => onUpdate({ musicVol: Number(e.target.value) })}
        />
      </label>

      <label>
        Efectos ({Math.round(settings.fxVol * 100)}%){' '}
        <input
          id="fxVol"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.fxVol}
          onChange={(e) => onUpdate({ fxVol: Number(e.target.value) })}
        />
      </label>

      <label>
        Tamaño de joystick ({Math.round(settings.controlSize * 100)}%){' '}
        <input
          id="controlSize"
          type="range"
          min={0.75}
          max={1.35}
          step={0.05}
          value={settings.controlSize}
          onChange={(e) => onUpdate({ controlSize: Number(e.target.value) })}
        />
      </label>

      <label>
        Opacidad de controles ({Math.round(settings.controlOpacity * 100)}%){' '}
        <input
          id="controlOpacity"
          type="range"
          min={0.3}
          max={1}
          step={0.05}
          value={settings.controlOpacity}
          onChange={(e) => onUpdate({ controlOpacity: Number(e.target.value) })}
        />
      </label>

      <label>
        Sensibilidad ({Math.round(settings.sensitivity * 100)}%){' '}
        <input
          id="sensitivity"
          type="range"
          min={0.5}
          max={1.5}
          step={0.05}
          value={settings.sensitivity}
          onChange={(e) => onUpdate({ sensitivity: Number(e.target.value) })}
        />
      </label>

      <div className="premiumTabs51">
        <label>
          <input
            id="vib"
            type="checkbox"
            checked={settings.vibration}
            onChange={(e) => onUpdate({ vibration: e.target.checked })}
          />{' '}
          Vibración háptica
        </label>
        <label>
          <input
            id="hand"
            type="checkbox"
            checked={settings.leftHanded}
            onChange={(e) => onUpdate({ leftHanded: e.target.checked })}
          />{' '}
          Modo zurdo
        </label>
        <label>
          <input
            id="battery23"
            type="checkbox"
            checked={settings.batterySaver}
            onChange={(e) => onUpdate({ batterySaver: e.target.checked })}
          />{' '}
          Ahorro de batería
        </label>
        <label>
          <input
            id="cinema33Setting"
            type="checkbox"
            checked={settings.cinema33}
            onChange={(e) => onUpdate({ cinema33: e.target.checked })}
          />{' '}
          Cinemáticas de jefes
        </label>
        <label>
          <input
            id="diagToggle38"
            type="checkbox"
            checked={settings.diagEnabled}
            onChange={(e) => onUpdate({ diagEnabled: e.target.checked })}
          />{' '}
          Diagnóstico en pantalla
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.originClean}
            onChange={(e) => onUpdate({ originClean: e.target.checked })}
          />{' '}
          HUD limpio
        </label>
      </div>

      <div className="premiumTabs51">
        <button id="edit23" type="button" onClick={onOpenControlEditor}>
          Reubicar controles táctiles
        </button>
        <button
          type="button"
          onClick={() => onUpdate({ soundOn: !settings.soundOn })}
        >
          Música: {settings.soundOn ? 'activada' : 'desactivada'}
        </button>
        <button
          id="backup23"
          type="button"
          onClick={() => {
            setShowBackup((v) => !v);
            setBackupText(onExportBackup());
            setBackupStatus('');
          }}
        >
          Copia de seguridad local
        </button>
      </div>

      {showBackup && (
        <div id="backupBox23" className="forbidden80">
          <h3>Respaldo JSON local</h3>
          <textarea
            id="backupText23"
            rows={4}
            style={{ width: '100%' }}
            value={backupText}
            onChange={(e) => setBackupText(e.target.value)}
          />
          <div className="premiumTabs51">
            <button
              type="button"
              onClick={() => {
                const payload = onExportBackup();
                setBackupText(payload);
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(payload).catch(() => {});
                }
                setBackupStatus('Copia generada.');
              }}
            >
              Exportar
            </button>
            <button
              type="button"
              onClick={() => {
                const ok = onImportBackup(backupText);
                setBackupStatus(ok ? 'Copia restaurada.' : 'Formato inválido.');
              }}
            >
              Restaurar copia
            </button>
          </div>
          {backupStatus && <p>{backupStatus}</p>}
        </div>
      )}

      <div className="progress60">
        <h3>Guía rápida</h3>
        <p>
          • Usa 2D fluido en dispositivos lentos o 3D equilibrado/alto para disfrutar sombras,
          efectos metálicos y jefes 3D.
          {'\n'}• En PC también puedes dirigir con el ratón o teclas W/A/S/D y pulsar Espacio para
          turbo.
        </p>
      </div>
    </div>
  );
};
