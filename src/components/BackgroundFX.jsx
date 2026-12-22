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
        background: 'radial-gradient(circle at 70% 0, #3b2a8c 0%, #17123a 60%) fixed #17123a',
      }}
    >
      {/* Subtle arena grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(242, 239, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(242, 239, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 75% 75% at 50% 35%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 75% at 50% 35%, black 20%, transparent 100%)',
        }}
      />

      {/* Ambient Team A Cyan glow */}
      <motion.div
        animate={{
          x: [0, 50, -25, 0],
          y: [0, -35, 25, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '12%',
          left: '6%',
          width: '340px',
          height: '340px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(52, 216, 255, 0.12) 0%, transparent 70%)',
          filter: 'blur(45px)',
        }}
      />

      {/* Ambient Team B Pink glow */}
      <motion.div
        animate={{
          x: [0, -45, 30, 0],
          y: [0, 40, -20, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: '8%',
          right: '6%',
          width: '380px',
          height: '380px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 79, 139, 0.13) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
    </div>
  );
};

export default BackgroundFX;
