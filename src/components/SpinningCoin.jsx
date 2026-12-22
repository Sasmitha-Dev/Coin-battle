import React, { useState } from 'react';

const Z_LAYERS = [-9, -6, -3, 0, 3, 6, 9];

const SpinningCoin = () => {
  const [fast, setFast] = useState(false);

  const handleSpinBoost = () => {
    setFast(true);
    setTimeout(() => setFast(false), 1200);
  };

  return (
    <div className="coin-stage">
      <button
        type="button"
        className={`coin-3d ${fast ? 'fast' : ''}`}
        onClick={handleSpinBoost}
        aria-label="Spin the Coin Battle coin"
        title="Click to boost spin!"
      >
        {Z_LAYERS.map((z) => (
          <i key={z} style={{ '--z': `${z}px` }} />
        ))}
        <i className="face" style={{ '--z': '12px' }}>
          CB
        </i>
        <i className="face back">CB</i>
      </button>
    </div>
  );
};

export default SpinningCoin;
