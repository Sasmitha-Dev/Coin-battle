import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Shield, Mail, Lock, User } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const AuthPage = () => {
  const { loginUser, signupUser } = useEconomy();
  const navigate = useNavigate();

  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = isSignup
        ? await signupUser({ username, email, password })
        : await loginUser({ email, password });
      if (res?.ok) {
        navigate('/dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAdminDemo = async () => {
    setSubmitting(true);
    await loginUser({ email: 'admin@coinbattle.gg', password: 'admin-demo-login' });
    setSubmitting(false);
    navigate('/admin');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '430px',
          padding: '2.25rem',
          border: '1px solid rgba(251, 191, 36, 0.3)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              margin: '0 auto 0.9rem',
              borderRadius: '12px',
              background: 'rgba(251, 191, 36, 0.12)',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-gold)',
            }}
          >
            {isSignup ? <UserPlus size={24} /> : <LogIn size={24} />}
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
            {isSignup ? 'Create Arena Account' : 'Player Login'}
          </h1>
          <p className="text-text-muted" style={{ fontSize: '0.88rem' }}>
            {isSignup
              ? 'Join Coin Battle to organize bets, buy coins, and climb the ranks.'
              : 'Sign in to access your wallet, active bets, and payment requests.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {isSignup && (
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <User size={13} /> Gamer Tag
              </label>
              <input
                className="cb-input"
                placeholder="e.g. NeonSamurai"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          )}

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
            <input
              type="password"
              className="cb-input"
              placeholder="Minimum 6 characters"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.4rem' }} disabled={submitting}>
            {submitting ? 'Authenticating...' : isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.88rem' }}>
          <button
            type="button"
            onClick={() => setIsSignup((v) => !v)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-cyan)',
              cursor: 'pointer',
              fontFamily: 'var(--font-main)',
              fontWeight: 600,
            }}
          >
            {isSignup ? 'Already have an account? Log in' : 'New to Coin Battle? Create an account'}
          </button>
        </div>

        {/* Admin Demo Access */}
        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--color-border)',
            textAlign: 'center',
          }}
        >
          <p className="text-text-muted" style={{ fontSize: '0.76rem', marginBottom: '0.65rem' }}>
            Testing payment verification or match settlement?
          </p>
          <button
            type="button"
            className="btn btn-outline"
            style={{ width: '100%', fontSize: '0.84rem' }}
            onClick={handleQuickAdminDemo}
            disabled={submitting}
          >
            <Shield size={15} /> Sign In as Admin (Demo)
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default AuthPage;
