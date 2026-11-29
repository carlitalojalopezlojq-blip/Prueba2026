import React, { useEffect, useRef, useState } from 'react';
import { Game } from '../../game/engine';
import { fruitEffectDescriptions } from '../../game/gameData';
import { getFruitSprites } from '../../game/sprites';

interface FruitBookPanelProps {
  discoveredFruits: number[];
}

const FruitChoiceButton: React.FC<{
  index: number;
  name: string;
  onClick: () => void;
}> = ({ index, name, onClick }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const sprites = getFruitSprites();
    if (ref.current && sprites[index]) {
      const ctx = ref.current.getContext('2d');
      ctx?.clearRect(0, 0, 48, 48);
      ctx?.drawImage(sprites[index], 0, 0);
    }
  }, [index]);
  return (
    <button type="button" className="choice skinpick" onClick={onClick}>
      <canvas ref={ref} width={48} height={48} />
      {name}
    </button>
  );
};

export const FruitBookPanel: React.FC<FruitBookPanelProps> = ({ discoveredFruits }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const selectedFruit = selectedIdx !== null ? Game.fruits[selectedIdx] : null;
  const descText =
    selectedIdx !== null && selectedFruit
      ? `${discoveredFruits.includes(selectedIdx) ? 'Descubierta · ' : 'Por descubrir · '}${
          selectedFruit.name
        } · ${fruitEffectDescriptions[selectedFruit.effect] || 'crecimiento normal'}`
      : '';

  return (
    <div id="fruitbook">
      <h2>COLECCIÓN · {Game.fruits.length} FRUTAS</h2>
      <div id="fruitChoices" className="choices">
        {Game.fruits.map((f, i) => (
          <FruitChoiceButton
            key={f.name}
            index={i}
            name={f.name}
            onClick={() => setSelectedIdx(i)}
          />
        ))}
      </div>
      <p id="fruitDesc">{descText}</p>
    </div>
  );
};
