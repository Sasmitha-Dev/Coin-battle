import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Trophy,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  XCircle,
  Edit3,
  Check,
  Coins,
  Clock,
  Shield,
  Copy,
  Gift,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import AnimatedCounter from '../components/AnimatedCounter';

const Dashboard = () => {
  const { coinBalance, profile, updateProfile, userBets, resolveUserBet, transactions, redeemReferralCode, pushToast, requestConfirm } = useEconomy();
  const navigate = useNavigate();

  useEffect(() => {
    if (profile.role === 'admin') {
      navigate('/admin', { replace: true });
    }
  }, [profile.role, navigate]);
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftBio, setDraftBio] = useState(profile.bio);
  const [referralInput, setReferralInput] = useState('');
  const [redeemingRef, setRedeemingRef] = useState(false);

  const settledBets = userBets.filter((b) => b.status !== 'active');
  const wonBets = userBets.filter((b) => b.status === 'won');
  const activeBets = userBets.filter((b) => b.status === 'active');
  const winRate = settledBets.length > 0 ? Math.round((wonBets.length / settledBets.length) * 100) : 0;

  const totalEarned = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalWagered = Math.abs(
    transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)
  );

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    updateProfile({ name: draftName.trim(), bio: draftBio.trim() });
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', paddingTop: '1rem' }}
    >
      {/* Top Row: Profile + Economy KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.5rem' }}>
        {/* Profile Card */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(255, 107, 0, 0.14)',
                  border: '2px solid #FF6B00',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  overflow: 'hidden',
                }}
              >
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <User size={30} className="text-cyan" />
                )}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.4rem' }}>{profile.name}</h2>
                <span
                  style={{
                    display: 'inline-block',
                    marginTop: '0.25rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.18rem 0.6rem',
                    borderRadius: '999px',
                    background: profile.role === 'admin' ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255, 200, 87, 0.16)',
                    color: '#FFC857',
                  }}
                >
                  {profile.role === 'admin' ? 'Arena Admin' : profile.tier}
                </span>
                {profile.role === 'admin' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: '0.6rem', padding: '0.4rem 0.85rem', fontSize: '0.78rem', display: 'flex' }}
                    onClick={() => navigate('/admin')}
                  >
                    <Shield size={14} /> Open Admin Portal
                  </button>
                )}
              </div>
            </div>

            <button
              className="btn btn-ghost"
              style={{ padding: '0.45rem 0.7rem', fontSize: '0.8rem' }}
              onClick={() => setIsEditing((v) => !v)}
            >
              <Edit3 size={14} /> {isEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <input
                className="cb-input"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Username"
              />
              <input
                className="cb-input"
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                placeholder="Short bio"
              />
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>
                <Check size={15} /> Save
              </button>
            </form>
          ) : (
            <p className="text-text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
              {profile.bio}
            </p>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--color-border)',
              textAlign: 'center',
            }}
          >
            <div>
              <div className="font-mono text-cyan" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                {userBets.length}
              </div>
              <div className="text-text-muted" style={{ fontSize: '0.76rem' }}>Total Bets</div>
            </div>
            <div>
              <div className="font-mono text-emerald" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                {wonBets.length}
              </div>
              <div className="text-text-muted" style={{ fontSize: '0.76rem' }}>Wins</div>
            </div>
            <div>
              <div className="font-mono text-purple" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                {winRate}%
              </div>
              <div className="text-text-muted" style={{ fontSize: '0.76rem' }}>Win Rate</div>
            </div>
          </div>
        </div>

        {/* Economy Overview Card */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={20} className="text-cyan" /> Wallet & Economy
          </h3>

          <div
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div className="text-text-muted" style={{ fontSize: '0.8rem' }}>Available Balance</div>
              <div className="font-mono text-gold" style={{ fontSize: '2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Coins size={24} />
                <AnimatedCounter value={coinBalance} />
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="text-text-muted" style={{ fontSize: '0.8rem' }}>Active Stakes</div>
              <div className="font-mono text-cyan" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {activeBets.length}
              </div>
            </div>
          </div>

          <div className="grid-2-responsive" style={{ gap: '0.9rem' }}>
            <div
              style={{
                padding: '1rem',
                borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.08)',
                borderLeft: '3px solid var(--color-emerald)',
              }}
            >
              <div className="text-text-muted" style={{ fontSize: '0.78rem' }}>Total Inflow</div>
              <div className="font-mono text-emerald" style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '0.25rem' }}>
                +{totalEarned.toLocaleString()}
              </div>
            </div>
            <div
              style={{
                padding: '1rem',
                borderRadius: '10px',
                background: 'rgba(244, 63, 94, 0.08)',
                borderLeft: '3px solid var(--color-rose)',
              }}
            >
              <div className="text-text-muted" style={{ fontSize: '0.78rem' }}>Total Wagered</div>
              <div className="font-mono text-rose" style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '0.25rem' }}>
                -{totalWagered.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Referral Program Card (+20 Cron Coins Each, 1 per user) */}
      <div className="glass-panel" style={{ padding: '1.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: '0 0 0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Gift size={19} className="text-gold" /> Referral Rewards (+20 Cron Coins)
          </h3>
          <p className="text-text-muted" style={{ fontSize: '0.86rem', marginBottom: '0.85rem' }}>
            Paste another player&apos;s Referral ID once to receive <strong>+20 Cron Coins</strong> (1 referral per user). Share yours so friends can claim theirs too!
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <div
              className="font-mono text-gold"
              style={{
                padding: '0.5rem 0.9rem',
                borderRadius: '8px',
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.35)',
                fontWeight: 700,
                fontSize: '0.98rem',
              }}
            >
              {profile.referralCode || 'Sign in for ID'}
            </div>
            {profile.referralCode && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.48rem 0.85rem', fontSize: '0.8rem' }}
                onClick={() => {
                  navigator.clipboard?.writeText(profile.referralCode);
                  pushToast({ type: 'info', title: 'Copied!', message: `Referral ID ${profile.referralCode} copied.` });
                }}
              >
                <Copy size={14} /> Copy ID
              </button>
            )}
          </div>
        </div>

        <div>
          {profile.referredBy ? (
            <div
              style={{
                padding: '1rem 1.2rem',
                borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: 'var(--color-emerald)',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              Referral Redeemed: <strong className="font-mono">{profile.referredBy}</strong> (+20 Cron Coins credited)
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                requestConfirm({
                  message: `Redeem Referral ID "${referralInput.trim().toUpperCase()}"? You can only redeem 1 referral ID per account.`,
                  onConfirm: async () => {
                    setRedeemingRef(true);
                    const res = await redeemReferralCode(referralInput);
                    if (res?.ok) setReferralInput('');
                    setRedeemingRef(false);
                  },
                });
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
            >
              <label style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                Have a friend’s Referral ID? Enter it once for +20 Cron Coins:
              </label>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <input
                  className="cb-input font-mono"
                  placeholder="e.g. CB-A1B2C3"
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value)}
                  style={{ flex: '1 1 160px', textTransform: 'uppercase' }}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={redeemingRef || !referralInput.trim()}>
                  {redeemingRef ? 'Applying...' : 'Apply (+20 Cron)'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* My Bets (with interactive Simulate Settle for demo) */}
      <div className="glass-panel" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trophy size={20} className="text-gold" /> My Active & Settled Bets
          </h3>
          <span className="text-text-muted" style={{ fontSize: '0.8rem' }}>
            Demo controls: settle active bets to test instant coin payouts
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {userBets.map((ub) => {
            const borderCol =
              ub.status === 'won'
                ? 'var(--color-emerald)'
                : ub.status === 'lost'
                ? 'var(--color-rose)'
                : 'var(--color-cyan)';

            return (
              <motion.div
                key={ub.id}
                layout
                style={{
                  padding: '1.1rem 1.25rem',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--color-border)',
                  borderLeft: `4px solid ${borderCol}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{ub.title}</div>
                  <div className="text-text-muted" style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
                    Pick: <strong className="text-cyan">{ub.optionLabel}</strong> • Stake:{' '}
                    <span className="font-mono">{ub.stake}</span> • Est. Payout:{' '}
                    <span className="font-mono text-gold">{ub.potentialPayout}</span> • {ub.placedAt}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  {ub.status === 'active' ? (
                    <>
                      <button
                        className="btn btn-outline"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem', borderColor: 'var(--color-emerald)', color: 'var(--color-emerald)' }}
                        onClick={() => resolveUserBet(ub.id, true)}
                      >
                        <CheckCircle2 size={14} /> Simulate Win
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem', color: 'var(--color-rose)' }}
                        onClick={() => resolveUserBet(ub.id, false)}
                      >
                        <XCircle size={14} /> Simulate Loss
                      </button>
                    </>
                  ) : (
                    <span
                      className="font-mono"
                      style={{
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        color: ub.status === 'won' ? 'var(--color-emerald)' : 'var(--color-rose)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      {ub.status === 'won' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                      {ub.status === 'won' ? `+${ub.potentialPayout} WON` : `-${ub.stake} LOST`}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Transaction History */}
      <div className="glass-panel" style={{ padding: '1.75rem' }}>
        <h3 style={{ margin: '0 0 1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={19} className="text-purple" /> Recent Ledger
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {transactions.slice(0, 8).map((tx) => (
            <div
              key={tx.id}
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.025)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.92rem' }}>{tx.label}</div>
                <div className="text-text-muted" style={{ fontSize: '0.75rem' }}>{tx.time}</div>
              </div>
              <div
                className="font-mono"
                style={{
                  fontWeight: 700,
                  color: tx.amount >= 0 ? 'var(--color-emerald)' : 'var(--color-rose)',
                }}
              >
                {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
