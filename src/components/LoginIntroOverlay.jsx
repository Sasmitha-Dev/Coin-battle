import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Swords } from 'lucide-react';

const LoginIntroOverlay = ({ playerName = 'Challenger', onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.();
    }, 1850);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onComplete}
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2500,
        background: 'radial-gradient(circle at 50% 45%, rgba(40, 47, 66, 0.96) 0%, rgba(24, 28, 38, 0.98) 72%)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        textAlign: 'center',
        cursor: 'pointer',
      }}
    >
      {/* Expanding Esports Shockwave Ring */}
      <div style={{ position: 'relative', width: '160px', height: '160px', display: 'grid', placeItems: 'center', marginBottom: '1.75rem' }}>
        <motion.div
          initial={{ scale: 0.4, opacity: 0.9 }}
          animate={{ scale: 2.1, opacity: 0 }}
          transition={{ duration: 1.25, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px solid #FF6B00',
          }}
        />
        <motion.div
          initial={{ scale: 0.5, opacity: 0.8 }}
          animate={{ scale: 1.75, opacity: 0 }}
          transition={{ duration: 1.1, delay: 0.15, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px solid #FBBF24',
          }}
        />

        {/* Spinning Metallic Coin Medallion */}
        <motion.div
          initial={{ scale: 0.3, rotateY: -360 }}
          animate={{ scale: 1, rotateY: 360 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: '124px',
            height: '124px',
            borderRadius: '50%',
            background: 'conic-gradient(from 45deg, #b45309, #fbbf24, #fef08a, #d97706, #f59e0b, #fde047, #b45309)',
            border: '5px solid #92400e',
            boxShadow: 'inset 0 0 0 3px #fef08a, 0 18px 40px -10px rgba(255, 107, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-orbitron)',
              fontWeight: 800,
              fontSize: '2.25rem',
              lineHeight: 1,
              color: '#78350f',
              textShadow: '0 1px 0 rgba(254, 240, 138, 0.8)',
              letterSpacing: '-1px',
            }}
          >
            CB
          </span>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.58rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: '#78350f',
              marginTop: '2px',
            }}
          >
            ARENA
          </span>
        </motion.div>

        {/* Crossed Swords Badge */}
        <motion.div
          initial={{ scale: 0, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.45, type: 'spring', stiffness: 400, damping: 20 }}
          style={{
            position: 'absolute',
            bottom: '4px',
            right: '6px',
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: '#FF6B00',
            border: '3px solid #181C26',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(255, 107, 0, 0.45)',
          }}
        >
          <Swords size={18} />
        </motion.div>
      </div>

      {/* Title & Welcome Text */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28, duration: 0.4 }}
      >
        <div
          style={{
            fontFamily: 'var(--font-orbitron)',
            fontSize: 'clamp(1.6rem, 4.5vw, 2.35rem)',
            fontWeight: 800,
            letterSpacing: '0.08em',
            marginBottom: '0.4rem',
          }}
          className="text-gradient"
        >
          COIN BATTLE
        </div>
        <div style={{ fontSize: '0.95rem', color: 'var(--color-text)', fontWeight: 600, marginBottom: '1.35rem' }}>
          Welcome to the Arena, <span className="text-gold">{playerName}</span>
        </div>
      </motion.div>

      {/* Progress Bar */}
      <div
        style={{
          width: 'min(260px, 80vw)',
          height: '6px',
          borderRadius: '999px',
          background: '#282F42',
          border: '1px solid #323A4F',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: '100%',
            background: 'linear-gradient(90deg, #FF6B00 0%, #FBBF24 100%)',
          }}
        />
      </div>

      <span className="text-text-muted" style={{ fontSize: '0.75rem', marginTop: '0.75rem', letterSpacing: '0.06em' }}>
        LOADING PLAYER DASHBOARD...
      </span>
    </motion.div>
  );
};

export default LoginIntroOverlay;
