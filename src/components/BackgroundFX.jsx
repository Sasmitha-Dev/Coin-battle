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
          'radial-gradient(ellipse 75% 50% at 72% 0%, rgba(45, 29, 112, 0.55) 0%, #070612 62%) fixed #070612',
      }}
    >
      {/* Crisp dark arena grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.024) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.024) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, black 15%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 30%, black 15%, transparent 100%)',
        }}
      />

      {/* Diagonal cyber scan accent */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'repeating-linear-gradient(-45deg, transparent, transparent 28px, rgba(139, 92, 246, 0.015) 28px, rgba(139, 92, 246, 0.015) 29px)',
        }}
      />

      {/* Ambient Team A Cyan glow */}
      <motion.div
        animate={{
          x: [0, 45, -20, 0],
          y: [0, -30, 20, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '10%',
          left: '4%',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34, 211, 238, 0.09) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />

      {/* Ambient Team B Crimson-Pink glow */}
      <motion.div
        animate={{
          x: [0, -40, 25, 0],
          y: [0, 35, -20, 0],
        }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: '6%',
          right: '5%',
          width: '360px',
          height: '360px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(251, 59, 127, 0.09) 0%, transparent 70%)',
          filter: 'blur(55px)',
        }}
      />
    </div>
  );
};

export default BackgroundFX;
