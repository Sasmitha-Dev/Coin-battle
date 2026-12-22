import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Coins,
  Swords,
  Trophy,
  Landmark,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import LoginIntroOverlay from '../components/LoginIntroOverlay';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const DiscordIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
  </svg>
);

const AuthPage = () => {
  const { isLoggedIn, profile, loginWithOAuth, authError, authLoading } = useEconomy();
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      const timer = setTimeout(() => setShowIntro(true), 0);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      style={{
        minHeight: '72vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem 0.5rem',
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '900px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          overflow: 'hidden',
          border: '1px solid var(--color-border-bright)',
          boxShadow: '0 24px 60px -15px rgba(0, 0, 0, 0.75)',
        }}
      >
        {/* Left Branding & Features Panel */}
        <div
          className="modal-card"
          style={{
            background:
              'linear-gradient(155deg, rgba(255, 107, 0, 0.08) 0%, #222836 55%, #181C26 100%)',
            borderRight: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '2rem',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.35rem 0.85rem',
                borderRadius: '999px',
                background: 'rgba(251, 191, 36, 0.12)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: 'var(--color-gold)',
                fontSize: '0.76rem',
                fontWeight: 700,
                marginBottom: '1.25rem',
              }}
            >
              <Coins size={14} /> COIN BATTLE ARENA
            </div>

            <h2 style={{ fontSize: '2.1rem', lineHeight: 1.12, marginBottom: '0.75rem' }}>
              Enter the <span className="text-gradient">Betting Arena</span>
            </h2>
            <p className="text-text-muted" style={{ fontSize: '0.94rem', lineHeight: 1.6 }}>
              Join thousands of competitive gamers organizing wagers, backing live esports pools, and climbing the seasonal ranks.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { icon: Swords, color: 'var(--color-cyan)', title: 'Host & Join Wagers', desc: 'Create 1v1 or 5v5 community match pools.' },
              { icon: Landmark, color: 'var(--color-gold)', title: 'Verified Bank Top-Ups', desc: 'Upload transfer receipts with live verification status.' },
              { icon: Trophy, color: 'var(--color-rose)', title: 'Claim 80 Free Cron Coins', desc: 'Fresh new accounts start at 0 — claim 80 free Cron Coins daily.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <div
                    style={{
                      padding: '0.55rem',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid var(--color-border)',
                      color: item.color,
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.title}</div>
                    <div className="text-text-muted" style={{ fontSize: '0.8rem' }}>{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right OAuth Panel */}
        <div
          className="modal-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div style={{ marginBottom: '1.75rem' }}>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>Sign In or Register</h1>
            <p className="text-text-muted" style={{ fontSize: '0.9rem' }}>
              Connect with Google or Discord to start betting, commenting, and hosting game rooms instantly.
            </p>
          </div>

          <AnimatePresence>
            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  marginBottom: '1.15rem',
                  padding: '0.8rem 0.95rem',
                  borderRadius: '8px',
                  background: 'rgba(251, 59, 127, 0.12)',
                  border: '1px solid rgba(251, 59, 127, 0.45)',
                  color: 'var(--color-rose)',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{authError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={authLoading}
              onClick={() => loginWithOAuth('google')}
              style={{
                width: '100%',
                padding: '0.95rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: '#ffffff',
                color: '#111827',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.98rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                boxShadow: '0 8px 24px -6px rgba(255, 255, 255, 0.2)',
                transition: 'filter 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <GoogleIcon />
              <span>{authLoading ? 'Redirecting...' : 'Continue with Google'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={authLoading}
              onClick={() => loginWithOAuth('discord')}
              style={{
                width: '100%',
                padding: '0.95rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid rgba(88, 101, 242, 0.7)',
                background: '#5865F2',
                color: '#ffffff',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.98rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                boxShadow: '0 8px 24px -6px rgba(88, 101, 242, 0.45)',
                transition: 'filter 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <DiscordIcon />
              <span>{authLoading ? 'Redirecting...' : 'Continue with Discord'}</span>
            </motion.button>
          </div>

          <div
            className="text-text-muted"
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--color-border)',
              fontSize: '0.78rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <ShieldCheck size={15} className="text-emerald" style={{ flexShrink: 0 }} />
            <span>Secured by Supabase OAuth. One-click sign in with no email rate limits.</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showIntro && (
          <LoginIntroOverlay
            playerName={profile.name || 'Challenger'}
            onComplete={() => navigate(profile.role === 'admin' ? '/admin' : '/dashboard')}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AuthPage;
