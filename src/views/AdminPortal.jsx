import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Swords,
  Users,
  Landmark,
  X,
  Coins,
  Mail,
  Lock,
  AlertCircle,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const AdminPortal = () => {
  const {
    profile,
    loginAdmin,
    paymentRequests,
    verifyPaymentRequest,
    bets,
    adminSettleBet,
    allProfiles,
    adminAdjustCoins,
    adminToggleBan,
  } = useEconomy();

  const [tab, setTab] = useState('payments'); // 'payments' | 'matches' | 'users'
  const [previewReceipt, setPreviewReceipt] = useState(null);

  // Admin Login Card state (login-only, no signup)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await loginAdmin({ email: adminEmail, password: adminPassword });
      if (!res?.ok && res?.error) {
        setAuthError(res.error);
      }
    } finally {
      setLoggingIn(false);
    }
  };

  if (profile.role !== 'admin') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          minHeight: '68vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}
      >
        <div
          className="glass-panel"
          style={{
            maxWidth: '440px',
            width: '100%',
            padding: '2.25rem',
            border: '1px solid rgba(251, 191, 36, 0.35)',
            boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.9)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                margin: '0 auto 0.9rem',
                borderRadius: '14px',
                background: 'rgba(251, 191, 36, 0.12)',
                border: '1px solid rgba(251, 191, 36, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-gold)',
                boxShadow: '0 0 24px rgba(251, 191, 36, 0.2)',
              }}
            >
              <Shield size={26} />
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>Admin Portal Login</h1>
            <p className="text-text-muted" style={{ fontSize: '0.86rem' }}>
              Sign in with an existing Supabase administrator account. New admin accounts cannot be created here.
            </p>
          </div>

          {authError && (
            <div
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
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <Mail size={13} /> Admin Email
              </label>
              <input
                type="email"
                className="cb-input"
                placeholder="admin@yourdomain.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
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
                  placeholder="Enter admin password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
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
              style={{ width: '100%', marginTop: '0.35rem' }}
              disabled={loggingIn}
            >
              <Shield size={16} />
              {loggingIn ? 'Verifying Admin...' : 'Sign In to Admin Portal'}
            </button>
          </form>
        </div>
      </motion.div>
    );
  }

  const pendingCount = paymentRequests.filter((r) => r.status === 'waiting for payment verification').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gold)', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <Shield size={16} /> COIN BATTLE ADMIN PORTAL
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', margin: 0 }}>
            Verification & <span className="text-gradient">Operations</span>
          </h1>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            className={`btn ${tab === 'payments' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('payments')}
          >
            <Landmark size={16} /> Payments ({pendingCount} Pending)
          </button>
          <button
            className={`btn ${tab === 'matches' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('matches')}
          >
            <Swords size={16} /> Matches
          </button>
          <button
            className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('users')}
          >
            <Users size={16} /> Players
          </button>
        </div>
      </div>

      {/* Tab 1: Bank Transfer Payment Verification Queue */}
      {tab === 'payments' && (
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Landmark size={19} className="text-gold" /> Bank Transfer Receipts Queue
          </h3>

          {paymentRequests.length === 0 ? (
            <p className="text-text-muted">No payment requests submitted yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {paymentRequests.map((req) => {
                const isWaiting = req.status === 'waiting for payment verification';
                const isVerified = req.status === 'verified';
                const statusCol = isVerified
                  ? 'var(--color-emerald)'
                  : isWaiting
                  ? 'var(--color-gold)'
                  : 'var(--color-rose)';

                return (
                  <div
                    key={req.id}
                    style={{
                      padding: '1.25rem',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--color-border)',
                      borderLeft: `4px solid ${statusCol}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.05rem' }}>{req.playerName}</strong>
                        <span className="font-mono text-gold" style={{ fontWeight: 700 }}>
                          +{req.coinAmount.toLocaleString()} Coins
                        </span>
                        <span className="text-text-muted">({req.priceLabel})</span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '999px',
                            background: `${statusCol}1f`,
                            color: statusCol,
                          }}
                        >
                          {req.status}
                        </span>
                      </div>
                      <div className="text-text-muted" style={{ fontSize: '0.84rem', marginTop: '0.35rem' }}>
                        Ref: <strong className="font-mono text-cyan">{req.referenceCode}</strong> • Sender Bank: {req.senderBank} • File: {req.receiptName} • {req.createdAt}
                      </div>
                      {req.note && (
                        <div className="text-text-muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                          Note: “{req.note}”
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      {req.receiptData && (
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                          onClick={() => setPreviewReceipt(req)}
                        >
                          <Eye size={15} /> View Receipt
                        </button>
                      )}

                      {isWaiting && (
                        <>
                          <button
                            className="btn btn-primary"
                            style={{ padding: '0.5rem 0.95rem', fontSize: '0.82rem' }}
                            onClick={() => verifyPaymentRequest(req.id, true)}
                          >
                            <CheckCircle2 size={15} /> Verify & Credit Coins
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem', color: 'var(--color-rose)' }}
                            onClick={() => verifyPaymentRequest(req.id, false)}
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Match Settlement */}
      {tab === 'matches' && (
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ margin: '0 0 1.25rem' }}>Settle Active Matches</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {bets.map((b) => (
              <div
                key={b.id}
                className="match-card"
                style={{
                  padding: '1.15rem 1.35rem',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{b.title}</div>
                  <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>
                    Status: <strong style={{ color: b.status === 'settled' ? 'var(--color-emerald)' : 'var(--color-gold)' }}>{b.status.toUpperCase()}</strong> • {b.participants} Bettors
                  </div>
                </div>

                {b.status === 'settled' ? (
                  <span className="text-emerald font-mono" style={{ fontWeight: 700 }}>
                    Settled
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-outline"
                      style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                      onClick={() => adminSettleBet(b.id, b.options[0].id)}
                    >
                      {b.options[0].label} Won
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', color: 'var(--color-rose)' }}
                      onClick={() => adminSettleBet(b.id, b.options[1].id)}
                    >
                      {b.options[1].label} Won
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Players */}
      {tab === 'users' && (
        <div className="glass-panel" style={{ padding: '1.75rem', overflowX: 'auto' }}>
          <h3 style={{ margin: '0 0 1.25rem' }}>Registered Players</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                <th style={{ padding: '0.75rem' }}>Player</th>
                <th style={{ padding: '0.75rem' }}>Role</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Balance</th>
                <th style={{ padding: '0.75rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allProfiles.map((u) => {
                const userStatus = u.status || (u.banned ? 'banned' : 'active');
                const statusColor = userStatus === 'active' ? 'var(--color-emerald)' : 'var(--color-rose)';
                return (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>
                    {u.name}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textTransform: 'uppercase', fontSize: '0.8rem', color: u.role === 'admin' ? 'var(--color-gold)' : 'var(--color-text-muted)' }}>
                    {u.role || 'user'}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textTransform: 'uppercase', fontSize: '0.78rem', fontWeight: 700, color: statusColor }}>
                    {userStatus}
                  </td>
                  <td className="font-mono text-gold" style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>
                    <Coins size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    {(u.coin_balance ?? 0).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-outline"
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                      onClick={() => adminAdjustCoins(u.id, 100)}
                    >
                      +100 Coins
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem', color: u.banned ? 'var(--color-emerald)' : 'var(--color-rose)' }}
                      onClick={() => adminToggleBan(u.id)}
                    >
                      {u.banned ? 'Unban' : 'Ban'}
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Receipt Image Preview Modal */}
      <AnimatePresence>
        {previewReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewReceipt(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(4, 3, 12, 0.88)',
              backdropFilter: 'blur(8px)',
              zIndex: 1200,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel"
              style={{ padding: '1.5rem', maxWidth: '560px', width: '100%', position: 'relative' }}
            >
              <button
                onClick={() => setPreviewReceipt(null)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
              <h3 style={{ marginBottom: '0.75rem' }}>Receipt: {previewReceipt.referenceCode}</h3>
              {previewReceipt.receiptData.startsWith('data:image') ? (
                <img
                  src={previewReceipt.receiptData}
                  alt="Bank Transfer Receipt"
                  style={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: '8px' }}
                />
              ) : (
                <p className="text-text-muted">Uploaded file: {previewReceipt.receiptName}</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminPortal;
