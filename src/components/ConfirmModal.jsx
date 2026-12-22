import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Check, X } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const ConfirmModal = () => {
  const { confirmState, closeConfirm } = useEconomy();

  if (!confirmState) return null;

  const isDanger = confirmState.tone === 'danger';

  const handleConfirm = async () => {
    const fn = confirmState.onConfirm;
    closeConfirm();
    if (typeof fn === 'function') {
      await fn();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeConfirm}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(4, 3, 12, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 1400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 18, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 18, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-panel modal-card"
          style={{
            width: '100%',
            maxWidth: '420px',
            textAlign: 'center',
            position: 'relative',
            border: `1px solid ${isDanger ? 'rgba(251, 59, 127, 0.45)' : 'rgba(251, 191, 36, 0.45)'}`,
          }}
        >
          <button
            type="button"
            onClick={closeConfirm}
            aria-label="Cancel"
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
            <X size={16} />
          </button>

          <div
            style={{
              width: '52px',
              height: '52px',
              margin: '0 auto 0.9rem',
              borderRadius: '14px',
              background: isDanger ? 'rgba(251, 59, 127, 0.14)' : 'rgba(251, 191, 36, 0.14)',
              border: `1px solid ${isDanger ? 'rgba(251, 59, 127, 0.45)' : 'rgba(251, 191, 36, 0.45)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDanger ? 'var(--color-rose)' : 'var(--color-gold)',
            }}
          >
            <AlertTriangle size={24} />
          </div>

          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.45rem' }}>
            {confirmState.title || 'Are you sure you want to confirm?'}
          </h3>
          <p className="text-text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.4rem' }}>
            {confirmState.message || 'Please confirm this action before proceeding.'}
          </p>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={closeConfirm}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{
                flex: 1,
                background: isDanger ? 'linear-gradient(135deg, #fb3b7f, #be123c)' : undefined,
                color: isDanger ? '#ffffff' : undefined,
              }}
              onClick={handleConfirm}
            >
              <Check size={15} /> {confirmState.confirmLabel || 'Yes, Confirm'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ConfirmModal;
