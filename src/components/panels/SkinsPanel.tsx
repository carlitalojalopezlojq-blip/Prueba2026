import React, { useEffect, useRef } from 'react';
import { Legends } from '../../game/engine';
import { baseSkinOptions } from '../../game/gameData';
import type { Renderer3D } from '../../game/render3d';
import { drawSkinPreviewCanvas, drawSkinThumbnail } from '../../game/sprites';
import type { Appearance25, QualityLevel } from '../../game/types';

interface SkinsPanelProps {
  skin: string;
  goldUnlocked: boolean;
  ownedColors: string[];
  customColor?: string;
  selectedColor: string;
  quality: QualityLevel;
  graphics30: string;
  battery23: boolean;
  appearance25: Appearance25;
  render30: Renderer3D;
  onSelectSkin: (value: string) => void;
  onOpenLab: () => void;
  onOpenDom: () => void;
}

const SkinChoiceThumb: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) drawSkinThumbnail(ref.current, value);
  }, [value]);
  return <canvas ref={ref} width={144} height={72} />;
};

export const SkinsPanel: React.FC<SkinsPanelProps> = ({
  skin,
  goldUnlocked,
  ownedColors,
  customColor,
  selectedColor,
  quality,
  graphics30,
  battery23,
  appearance25,
  render30,
  onSelectSkin,
  onOpenLab,
  onOpenDom,
}) => {
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const loop = (t: number) => {
      if (previewRef.current) {
        drawSkinPreviewCanvas(
          previewRef.current,
          render30,
          selectedColor || '#70ffd6',
          quality,
          graphics30,
          battery23,
          appearance25,
          t,
        );
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [render30, selectedColor, quality, graphics30, battery23, appearance25]);

  const ownedExtras = Legends.shop
    .filter(([, color]) => ownedColors.includes(color))
    .map(([name, color]) => ({ value: color, label: name, requiresGold: false }));

  const allSkins = [
    ...baseSkinOptions,
    ...ownedExtras.filter((e) => !baseSkinOptions.some((b) => b.value === e.value)),
  ];

  return (
    <div id="skins">
      <h2>COLECCIÓN DE PIELES</h2>
      <canvas id="preview" ref={previewRef} width={320} height={128} />
      <div id="skinChoices" className="choices">
        {allSkins.map((s) => {
          const disabled = !!(s.requiresGold && !goldUnlocked);
          const selected = s.value === skin && !customColor;
          return (
            <button
              key={s.value}
              type="button"
              disabled={disabled}
              className={`choice skinpick${selected ? ' selected' : ''}`}
              onClick={() => onSelectSkin(s.value)}
            >
              <SkinChoiceThumb value={s.value} />
              {s.label}
            </button>
          );
        })}
      </div>
      <select id="skin" value={skin} onChange={(e) => onSelectSkin(e.target.value)}>
        {allSkins.map((s) => (
          <option key={s.value} value={s.value} disabled={!!(s.requiresGold && !goldUnlocked)}>
            {s.label}
          </option>
        ))}
      </select>
      <button type="button" onClick={onOpenLab}>
        Laboratorio genético
      </button>
      <button type="button" onClick={onOpenDom}>
        Especies y editor
      </button>
    </div>
  );
};
