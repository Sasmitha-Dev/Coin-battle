import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Coins,
  Swords,
  Trophy,
  Landmark,
  AlertCircle,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import LoginIntroOverlay from '../components/LoginIntroOverlay';

const AuthPage = () => {
  const { loginUser, signupUser } = useEconomy();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isSignup, setIsSignup] = useState(() => searchParams.get('mode') === 'signup');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [introPlayer, setIntroPlayer] = useState('Challenger');

  const switchMode = (signup) => {
    setIsSignup(signup);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = isSignup
        ? await signupUser({ username, email, password })
        : await loginUser({ email, password });
      if (res?.ok) {
        const display = username.trim() || email.split('@')[0] || 'Challenger';
        setIntroPlayer(display);
        setShowIntro(true);
      } else if (res?.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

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
          maxWidth: '920px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          overflow: 'hidden',
          border: '1px solid var(--color-border-bright)',
          boxShadow: '0 24px 60px -15px rgba(0, 0, 0, 0.85)',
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
              { icon: Trophy, color: 'var(--color-rose)', title: '1,250 Starter Coins', desc: 'New player accounts start ready to compete.' },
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

        {/* Right Form Panel */}
        <div className="modal-card">
          {/* Mode Switcher Tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.4rem',
              padding: '0.35rem',
              background: '#181C26',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              marginBottom: '1.75rem',
            }}
          >
            <button
              type="button"
              onClick={() => switchMode(false)}
              style={{
                position: 'relative',
                padding: '0.65rem',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                background: 'transparent',
                color: !isSignup ? '#1c1000' : 'var(--color-text-muted)',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
              }}
            >
              {!isSignup && (
                <motion.span
                  layoutId="auth-tab-pill"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '6px',
                    background: 'var(--color-gold)',
                    zIndex: 0,
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <LogIn size={15} style={{ position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => switchMode(true)}
              style={{
                position: 'relative',
                padding: '0.65rem',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                background: 'transparent',
                color: isSignup ? '#1c1000' : 'var(--color-text-muted)',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
              }}
            >
              {isSignup && (
                <motion.span
                  layoutId="auth-tab-pill"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '6px',
                    background: 'var(--color-gold)',
                    zIndex: 0,
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <UserPlus size={15} style={{ position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>Sign Up</span>
            </button>
          </div>

          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  marginBottom: '1rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '8px',
                  background: 'rgba(251, 59, 127, 0.12)',
                  border: '1px solid rgba(251, 59, 127, 0.4)',
                  color: 'var(--color-rose)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{errorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <AnimatePresence initial={false}>
              {isSignup && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                    <User size={13} /> Gamer Tag
                  </label>
                  <input
                    className="cb-input"
                    placeholder="e.g. NeonSamurai"
                    maxLength={24}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required={isSignup}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <Mail size={13} /> Email Address
              </label>
              <input
                type="email"
                className="cb-input"
                placeholder="player@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <Lock size={13} /> Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="cb-input"
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '2.6rem' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem', padding: '0.9rem' }}
              disabled={submitting}
            >
              {submitting ? 'Authenticating...' : isSignup ? 'Create Player Account' : 'Sign In to Arena'}
            </button>
          </form>
        </div>
      </div>

      <AnimatePresence>
        {showIntro && (
          <LoginIntroOverlay
            playerName={introPlayer}
            onComplete={() => navigate('/dashboard')}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AuthPage;
