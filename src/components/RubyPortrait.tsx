import React, { useEffect, useRef, useState } from 'react';

interface RubyPortraitProps {
  className?: string;
  fxVol?: number;
  muted?: boolean;
  autoPlayOnVisible?: boolean;
  label?: string;
}

export const RubyPortrait: React.FC<RubyPortraitProps> = ({
  className = 'playerPortrait54',
  fxVol = 0.7,
  muted = false,
  autoPlayOnVisible = false,
}) => {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const autoPlayedRef = useRef(false);

  const startPlay = () => {
    setPlaying(true);
  };

  useEffect(() => {
    if (autoPlayOnVisible && !autoPlayedRef.current && !document.hidden) {
      autoPlayedRef.current = true;
      setPlaying(true);
    }
  }, [autoPlayOnVisible]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !playing) return;
    v.volume = Math.max(0, Math.min(1, fxVol));
    v.muted = muted || v.volume === 0;
    v.play().catch(() => {
      if (!v.muted) {
        v.muted = true;
        v.play().catch(() => setPlaying(false));
      } else {
        setPlaying(false);
      }
    });
  }, [playing, fxVol, muted]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <div className={`${className} rubyPortrait72${playing ? ' rubyPlaying72' : ''}`}>
      <img src="/ruby72/portrait.jpg" alt="RUBY ORIGIN · Dragón Rubí Supremo" />
      {playing && (
        <video
          ref={videoRef}
          className="rubyVideo72"
          playsInline
          preload="none"
          poster="/ruby72/portrait.jpg"
          disablePictureInPicture
          aria-hidden="true"
          src="/ruby72/arrival.mp4"
          onEnded={() => setPlaying(false)}
          onError={() => setPlaying(false)}
        />
      )}
      <button
        type="button"
        className="rubyReplay72"
        aria-label="Reproducir rugido del dragón"
        title="Reproducir rugido"
        onClick={startPlay}
      >
        ↻
      </button>
    </div>
  );
};
