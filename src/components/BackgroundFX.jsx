import React from 'react';
import { motion } from 'framer-motion';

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
          'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0, 240, 255, 0.09), transparent 70%), radial-gradient(ellipse 60% 45% at 90% 90%, rgba(138, 43, 226, 0.09), transparent 70%), #07080d',
      }}
    >
      {/* Subtle cyber perspective grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 75% 75% at 50% 35%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 75% at 50% 35%, black 20%, transparent 100%)',
        }}
      />

      {/* Ambient drifting orb 1 (Cyan) */}
      <motion.div
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -40, 30, 0],
          scale: [1, 1.12, 0.94, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '8%',
          left: '12%',
          width: '360px',
          height: '360px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 240, 255, 0.12) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Ambient drifting orb 2 (Purple) */}
      <motion.div
        animate={{
          x: [0, -55, 35, 0],
          y: [0, 50, -25, 0],
          scale: [1, 0.92, 1.15, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: '6%',
          right: '8%',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(138, 43, 226, 0.14) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
    </div>
  );
};

export default BackgroundFX;
