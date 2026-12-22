import React from 'react';

const BackgroundFX = () => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        overflow: 'hidden',
        pointerEvents: 'none',
        background:
          'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(45, 55, 82, 0.65) 0%, #181C26 68%) #181C26',
      }}
    >
      {/* Crisp subtle slate grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 25%, black 15%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 25%, black 15%, transparent 100%)',
        }}
      />

      {/* Subtle warm orange accent wash (top right) */}
      <div
        style={{
          position: 'absolute',
          top: '-8%',
          right: '8%',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 107, 0, 0.06) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Subtle slate-gold depth (bottom left) */}
      <div
        style={{
          position: 'absolute',
          bottom: '-6%',
          left: '4%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(251, 191, 36, 0.04) 0%, transparent 70%)',
          filter: 'blur(65px)',
        }}
      />
    </div>
  );
};

export default BackgroundFX;
