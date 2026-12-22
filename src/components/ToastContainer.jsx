import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const ICON_MAP = {
  success: { icon: CheckCircle2, color: 'var(--color-emerald)', bg: 'rgba(16, 185, 129, 0.12)' },
  error: { icon: XCircle, color: 'var(--color-rose)', bg: 'rgba(244, 63, 94, 0.12)' },
  warning: { icon: AlertTriangle, color: 'var(--color-gold)', bg: 'rgba(255, 200, 87, 0.12)' },
  info: { icon: Info, color: 'var(--color-orange)', bg: 'rgba(255, 107, 0, 0.12)' },
};

const ToastContainer = () => {
  const { toasts, dismissToast } = useEconomy();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        maxWidth: '360px',
        width: 'calc(100vw - 2rem)',
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const cfg = ICON_MAP[toast.type] || ICON_MAP.info;
          const Icon = cfg.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 50, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="glass-panel"
              style={{
                pointerEvents: 'auto',
                padding: '0.9rem 1rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                borderLeft: `3px solid ${cfg.color}`,
                background: 'var(--color-surface-solid)',
              }}
            >
              <div
                style={{
                  padding: '0.4rem',
                  borderRadius: '8px',
                  background: cfg.bg,
                  color: cfg.color,
                  display: 'flex',
                  flexShrink: 0,
                }}
              >
                <Icon size={18} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--color-text)' }}>
                  {toast.title}
                </div>
                {toast.message && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>
                    {toast.message}
                  </div>
                )}
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  padding: '2px',
                }}
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
