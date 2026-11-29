import React, { useState } from 'react';

interface IntroOverlayProps {
  percent: number;
  shot: 'wake' | 'clash' | 'title';
  eyebrow: string;
  tip: string;
  fading: boolean;
  hidden: boolean;
}

export const IntroOverlay: React.FC<IntroOverlayProps> = ({
  percent,
  shot,
  eyebrow,
  tip,
  fading,
  hidden,
}) => {
  const [imgHidden, setImgHidden] = useState(false);

  if (hidden) return null;

  return (
    <div id="intro" data-shot={shot} className={fading ? 'fade' : undefined}>
      <div className="brand">
        {!imgHidden && (
          <img
            className="introCouple89"
            src="/pareja.jpg"
            alt="Fotografía de pareja"
            onError={() => setImgHidden(true)}
          />
        )}
        <div className="eyebrow">{eyebrow}</div>
        <h2>EVOLUTION</h2>
        <strong>SBN 2027</strong>
        <div className="bar">
          <i id="introFill" style={{ width: `${percent}%` }} />
        </div>
        <div id="introText">PREPARANDO ARENA · {percent}%</div>
        <p id="introTip">{tip}</p>
      </div>
    </div>
  );
};
