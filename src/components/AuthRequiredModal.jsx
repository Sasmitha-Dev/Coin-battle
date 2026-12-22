import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { UserPlus, LogIn, Lock, X } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const AuthRequiredModal = () => {
  const { authPrompt, setAuthPrompt } = useEconomy();
  const navigate = useNavigate();

  if (!authPrompt) return null;

  const closeAndGo = (path) => {
    setAuthPrompt(null);
    navigate(path);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setAuthPrompt(null)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(4, 3, 12, 0.84)',
          backdropFilter: 'blur(8px)',
          zIndex: 1300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-panel modal-card"
          style={{
            width: '100%',
            maxWidth: '430px',
            textAlign: 'center',
            position: 'relative',
            border: '1px solid rgba(251, 191, 36, 0.45)',
          }}
        >
          <button
            type="button"
            onClick={() => setAuthPrompt(null)}
            aria-label="Close"
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              color: 'var(--color-text-muted)',
              cursor: 'pointer',
              padding: '0.3rem',
            }}
          >
            <X size={17} />
          </button>

          <div
            style={{
              width: '54px',
              height: '54px',
              margin: '0 auto 1rem',
              borderRadius: '14px',
              background: 'rgba(251, 191, 36, 0.14)',
              border: '1px solid rgba(251, 191, 36, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-gold)',
            }}
          >
            <Lock size={24} />
          </div>

          <h3 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Register First to Continue</h3>
          <p className="text-text-muted" style={{ fontSize: '0.92rem', lineHeight: 1.55, marginBottom: '1.5rem' }}>
            You need to register first to <strong style={{ color: '#fff' }}>{authPrompt.actionLabel}</strong>.
            Already have an account? Log in below.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => closeAndGo('/login?mode=signup')}
            >
              <UserPlus size={17} /> Register First (Create Account)
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              onClick={() => closeAndGo('/login?mode=login')}
            >
              <LogIn size={17} /> I Already Have an Account — Log In
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AuthRequiredModal;
