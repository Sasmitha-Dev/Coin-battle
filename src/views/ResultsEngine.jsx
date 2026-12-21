import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Home, Swords, Loader2 } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const ResultsEngine = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addCoins, pushToast } = useEconomy();

  const [phase, setPhase] = useState('resolving'); // 'resolving' | 'revealed'
  const [isVictory, setIsVictory] = useState(false);

  const match = location.state?.match || { name: 'Quick Arena Duel', prize: 200 };

  useEffect(() => {
    const win = Math.random() > 0.45;
    const timer = setTimeout(() => {
      setIsVictory(win);
      setPhase('revealed');
      if (win) {
        addCoins(match.prize, `Won ${match.name}`, 'bet_won');
        pushToast({
          type: 'success',
          title: `Victory! +${match.prize} Coins`,
          message: `${match.name} payout credited.`,
        });
      }
    }, 1100);

    return () => clearTimeout(timer);
  }, [match.name, match.prize, addCoins, pushToast]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        minHeight: '65vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '1rem',
      }}
    >
      <AnimatePresence mode="wait">
        {phase === 'resolving' ? (
          <motion.div
            key="resolving"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="glass-panel"
            style={{ padding: '3.5rem 2.5rem', width: '100%', maxWidth: '480px' }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              style={{ display: 'inline-flex', color: 'var(--color-cyan)', marginBottom: '1.25rem' }}
            >
              <Loader2 size={48} />
            </motion.div>
            <h2 style={{ marginBottom: '0.4rem' }}>Verifying Match Outcome</h2>
            <p className="text-text-muted">Calculating escrow payout for {match.name}...</p>
          </motion.div>
        ) : (
          <motion.div
            key="revealed"
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="glass-panel"
            style={{
              padding: '3rem 2.25rem',
              width: '100%',
              maxWidth: '560px',
              position: 'relative',
              overflow: 'hidden',
              border: `2px solid ${isVictory ? 'var(--color-cyan)' : 'var(--color-rose)'}`,
              boxShadow: `0 0 60px ${isVictory ? 'rgba(0, 240, 255, 0.22)' : 'rgba(244, 63, 94, 0.16)'}`,
            }}
          >
            <motion.div
              initial={{ rotate: -140, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              style={{
                display: 'inline-flex',
                padding: '1.35rem',
                borderRadius: '50%',
                background: isVictory ? 'rgba(0, 240, 255, 0.12)' : 'rgba(244, 63, 94, 0.12)',
                marginBottom: '1.5rem',
              }}
            >
              <Trophy size={56} color={isVictory ? 'var(--color-cyan)' : 'var(--color-rose)'} />
            </motion.div>

            <h1
              style={{
                fontSize: 'clamp(2.2rem, 5vw, 3.2rem)',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
                color: isVictory ? 'var(--color-cyan)' : 'var(--color-rose)',
              }}
            >
              {isVictory ? 'Victory' : 'Defeat'}
            </h1>

            <p className="text-text-muted" style={{ fontSize: '1.05rem', marginBottom: '2rem' }}>
              {isVictory ? `You dominated ${match.name}!` : `Tough break in ${match.name}.`}
            </p>

            <div
              style={{
                padding: '1.6rem',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '14px',
                marginBottom: '2rem',
              }}
            >
              <div className="text-text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Escrow Payout
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: '2.5rem',
                  fontWeight: 700,
                  marginTop: '0.3rem',
                  color: isVictory ? 'var(--color-emerald)' : 'var(--color-text-muted)',
                }}
              >
                {isVictory ? `+${match.prize}` : '+0'} Coins
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-outline" onClick={() => navigate('/matchmaking')}>
                <Swords size={17} /> Back to Arena
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                <Home size={17} /> Dashboard
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ResultsEngine;
