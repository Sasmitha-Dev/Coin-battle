import React, { useState } from 'react';

const RIM_LAYERS = Array.from({ length: 13 }, (_, idx) => (idx - 6) * 2);

const SpinningCoin = () => {
  const [fast, setFast] = useState(false);

  const handleSpinBoost = () => {
    setFast(true);
    setTimeout(() => setFast(false), 1200);
  };

  return (
    <div className="coin-stage">
      <div className="coin-glow-backdrop" />
      <div className="coin-3d-wrapper">
        <button
          type="button"
          className={`coin-3d ${fast ? 'fast' : ''}`}
          onClick={handleSpinBoost}
          aria-label="Spin the Coin Battle coin"
          title="Click to spin faster!"
        >
          {RIM_LAYERS.map((z) => (
            <span key={z} className="coin-rim" style={{ '--z': `${z}px` }} />
          ))}

          <span className="coin-face front">
            <span className="coin-inner-ring">
              <span className="coin-monogram">CB</span>
              <span className="coin-subtext">ARENA COIN</span>
              <span className="coin-sheen" />
            </span>
          </span>

          <span className="coin-face back">
            <span className="coin-inner-ring">
              <span className="coin-monogram">CB</span>
              <span className="coin-subtext">100% POT</span>
              <span className="coin-sheen" />
            </span>
          </span>
        </button>
      </div>
      <div className="coin-shadow" />
    </div>
  );
};

export default SpinningCoin;
