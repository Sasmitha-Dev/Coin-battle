import React, { useMemo, useState } from 'react';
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
  Search,
  Calendar,
  Bell,
  UserPlus,
  Trash2,
  PlusCircle,
  Send,
  Ban,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import { SUPPORTED_GAMES } from '../data/seedData';

const AdminPortal = () => {
  const {
    profile,
    loginAdmin,
    paymentRequests,
    verifyPaymentRequest,
    bets,
    adminSettleBet,
    adminOrganizeMatch,
    adminCancelBet,
    allProfiles,
    adminAddUser,
    adminRemoveUser,
    adminAdjustCoins,
    adminToggleBan,
    events,
    createEvent,
    cancelEvent,
    notifications,
    sendNotification,
    pushToast,
  } = useEconomy();

  const [tab, setTab] = useState('payments'); // 'payments' | 'matches' | 'events' | 'users' | 'notices'
  const [searchQuery, setSearchQuery] = useState('');
  const [previewReceipt, setPreviewReceipt] = useState(null);

  // Admin Login Card state (login-only, no signup)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Add User Form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');
  const [newUserCoins, setNewUserCoins] = useState(1250);

  // Organize Match Form
  const [matchTitle, setMatchTitle] = useState('');
  const [matchGame, setMatchGame] = useState('valorant');
  const [matchSideA, setMatchSideA] = useState('');
  const [matchSideB, setMatchSideB] = useState('');
  const [matchStartsAt, setMatchStartsAt] = useState('LIVE NOW');
  const [matchLiveUrl, setMatchLiveUrl] = useState('');

  // Organize Event Form
  const [evtTitle, setEvtTitle] = useState('');
  const [evtGame, setEvtGame] = useState('valorant');
  const [evtStartsAt, setEvtStartsAt] = useState('Saturday 8:00 PM');
  const [evtPrize, setEvtPrize] = useState(5000);
  const [evtPosterUrl, setEvtPosterUrl] = useState('');
  const [evtDesc, setEvtDesc] = useState('');

  // Send Notice / Private Notification Form
  const [notifMode, setNotifMode] = useState('global'); // 'global' | 'private'
  const [notifTargetId, setNotifTargetId] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');

  const selectableGames = SUPPORTED_GAMES.filter((g) => g.id !== 'all');
  const q = searchQuery.trim().toLowerCase();

  const filteredMatches = useMemo(
    () =>
      bets.filter(
        (b) =>
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.game.toLowerCase().includes(q) ||
          b.creator.toLowerCase().includes(q)
      ),
    [bets, q]
  );

  const filteredEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.game.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
      ),
    [events, q]
  );

  const filteredUsers = useMemo(
    () =>
      allProfiles.filter(
        (u) =>
          !q ||
          (u.name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.role || '').toLowerCase().includes(q)
      ),
    [allProfiles, q]
  );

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
          className="glass-panel modal-card"
          style={{
            maxWidth: '440px',
            width: '100%',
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

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    adminAddUser({
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      coinBalance: newUserCoins,
    });
    setNewUserName('');
    setNewUserEmail('');
  };

  const handleOrganizeMatch = (e) => {
    e.preventDefault();
    if (!matchTitle.trim() || !matchSideA.trim() || !matchSideB.trim()) return;
    adminOrganizeMatch({
      title: matchTitle,
      game: matchGame,
      type: 'pool',
      sideA: matchSideA,
      sideB: matchSideB,
      minBet: 25,
      maxBet: 2500,
      startsAt: matchStartsAt,
      liveUrl: matchLiveUrl,
      initialStake: 0,
    });
    setMatchTitle('');
    setMatchSideA('');
    setMatchSideB('');
    setMatchLiveUrl('');
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    createEvent({
      title: evtTitle,
      game: evtGame,
      startsAt: evtStartsAt,
      prizePool: evtPrize,
      posterUrl: evtPosterUrl,
      description: evtDesc,
    });
    setEvtTitle('');
    setEvtPosterUrl('');
    setEvtDesc('');
  };

  const handleSendNotice = (e) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    if (notifMode === 'private') {
      const target = allProfiles.find((u) => u.id === notifTargetId);
      if (!target) {
        pushToast({ type: 'error', title: 'Select User', message: 'Choose a recipient for private notice.' });
        return;
      }
      sendNotification({
        targetPlayerId: target.id,
        targetPlayerName: target.name,
        title: notifTitle,
        message: notifMessage,
        type: 'private',
      });
      pushToast({ type: 'success', title: 'Private Notice Sent', message: `Sent to ${target.name}.` });
    } else {
      sendNotification({
        title: notifTitle,
        message: notifMessage,
        type: 'global',
      });
      pushToast({ type: 'success', title: 'Global Notice Sent', message: 'All users have been notified.' });
    }
    setNotifTitle('');
    setNotifMessage('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      {/* Header & Global Admin Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gold)', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <Shield size={16} /> COIN BATTLE ADMIN PORTAL
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', margin: 0 }}>
            Verification & <span className="text-gradient">Operations</span>
          </h1>
        </div>

        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '360px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="cb-input"
            placeholder="Search matches, users, or events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
      </div>

      {/* Tab Switcher */}
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
        <button className={`btn ${tab === 'payments' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('payments')}>
          <Landmark size={16} /> Payments ({pendingCount})
        </button>
        <button className={`btn ${tab === 'matches' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('matches')}>
          <Swords size={16} /> Matches ({filteredMatches.length})
        </button>
        <button className={`btn ${tab === 'events' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('events')}>
          <Calendar size={16} /> Events ({filteredEvents.length})
        </button>
        <button className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('users')}>
          <Users size={16} /> Users ({filteredUsers.length})
        </button>
        <button className={`btn ${tab === 'notices' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('notices')}>
          <Bell size={16} /> Notices ({notifications.length})
        </button>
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

      {/* Tab 2: Organize, Settle & Cancel Matches */}
      {tab === 'matches' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form onSubmit={handleOrganizeMatch} className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlusCircle size={18} className="text-cyan" /> Organize Official Match (Notifies All Users)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <input className="cb-input" placeholder="Match Title" value={matchTitle} onChange={(e) => setMatchTitle(e.target.value)} required />
              <select className="cb-select" value={matchGame} onChange={(e) => setMatchGame(e.target.value)}>
                {selectableGames.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
              <input className="cb-input" placeholder="Side A" value={matchSideA} onChange={(e) => setMatchSideA(e.target.value)} required />
              <input className="cb-input" placeholder="Side B" value={matchSideB} onChange={(e) => setMatchSideB(e.target.value)} required />
              <input className="cb-input" placeholder="Starts At (e.g. LIVE NOW)" value={matchStartsAt} onChange={(e) => setMatchStartsAt(e.target.value)} />
              <input className="cb-input" type="url" placeholder="Live Link (YouTube/FB Live)" value={matchLiveUrl} onChange={(e) => setMatchLiveUrl(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">
              <PlusCircle size={16} /> Publish Match & Notify All
            </button>
          </form>

          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 style={{ margin: '0 0 1.25rem' }}>Manage Matches</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {filteredMatches.map((b) => (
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
                      Status:{' '}
                      <strong style={{ color: b.status === 'settled' ? 'var(--color-emerald)' : b.status === 'cancelled' ? 'var(--color-rose)' : 'var(--color-gold)' }}>
                        {b.status.toUpperCase()}
                      </strong>{' '}
                      • {b.participants} Bettors • Host: {b.creator}
                    </div>
                  </div>

                  {b.status === 'settled' || b.status === 'cancelled' ? (
                    <span className="font-mono" style={{ fontWeight: 700, color: b.status === 'settled' ? 'var(--color-emerald)' : 'var(--color-rose)' }}>
                      {b.status.toUpperCase()}
                    </span>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button className="btn btn-outline" style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }} onClick={() => adminSettleBet(b.id, b.options[0].id)}>
                        {b.options[0].label} Won
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem', color: 'var(--color-cyan)' }} onClick={() => adminSettleBet(b.id, b.options[1].id)}>
                        {b.options[1].label} Won
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem', color: 'var(--color-rose)' }} onClick={() => adminCancelBet(b.id)}>
                        <Ban size={14} /> Cancel Match
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Organize & Cancel Events */}
      {tab === 'events' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form onSubmit={handleCreateEvent} className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} className="text-gold" /> Organize Community Event (Notifies All Users)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <input className="cb-input" placeholder="Event Title" value={evtTitle} onChange={(e) => setEvtTitle(e.target.value)} required />
              <select className="cb-select" value={evtGame} onChange={(e) => setEvtGame(e.target.value)}>
                {selectableGames.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
              <input className="cb-input" placeholder="Date / Time" value={evtStartsAt} onChange={(e) => setEvtStartsAt(e.target.value)} />
              <input className="cb-input font-mono" type="number" min={0} placeholder="Prize Pool" value={evtPrize} onChange={(e) => setEvtPrize(e.target.value)} />
              <input className="cb-input" placeholder="Poster Image URL (optional)" value={evtPosterUrl} onChange={(e) => setEvtPosterUrl(e.target.value)} />
            </div>
            <textarea className="cb-textarea" rows={2} placeholder="Event rules & details..." value={evtDesc} onChange={(e) => setEvtDesc(e.target.value)} style={{ marginBottom: '0.75rem' }} />
            <button type="submit" className="btn btn-primary">
              <PlusCircle size={16} /> Publish Event & Notify All
            </button>
          </form>

          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 style={{ margin: '0 0 1.25rem' }}>Active & Scheduled Events</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {filteredEvents.map((ev) => (
                <div key={ev.id} className="glass-card-interactive" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {ev.posterUrl && (
                    <img src={ev.posterUrl} alt={ev.title} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '1.02rem' }}>{ev.title}</strong>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: ev.status === 'cancelled' ? 'var(--color-rose)' : 'var(--color-emerald)' }}>
                      {ev.status}
                    </span>
                  </div>
                  <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>{ev.startsAt} • Prize: {ev.prizePool.toLocaleString()} Coins</div>
                  <p className="text-text-muted" style={{ fontSize: '0.84rem' }}>{ev.description}</p>
                  {ev.status !== 'cancelled' && (
                    <button className="btn btn-ghost" style={{ marginTop: 'auto', color: 'var(--color-rose)', fontSize: '0.8rem' }} onClick={() => cancelEvent(ev.id)}>
                      <Ban size={14} /> Cancel Event
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Add, Remove & Manage Users */}
      {tab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form onSubmit={handleAddUser} className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserPlus size={18} className="text-cyan" /> Add User
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <input className="cb-input" placeholder="Username" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} required />
              <input className="cb-input" type="email" placeholder="Email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} required />
              <select className="cb-select" value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)}>
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
              </select>
              <input className="cb-input font-mono" type="number" min={0} placeholder="Starting Coins" value={newUserCoins} onChange={(e) => setNewUserCoins(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">
              <UserPlus size={16} /> Add User
            </button>
          </form>

          <div className="glass-panel" style={{ padding: '1.75rem', overflowX: 'auto' }}>
            <h3 style={{ margin: '0 0 1.25rem' }}>Registered Users</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                  <th style={{ padding: '0.75rem' }}>Player</th>
                  <th style={{ padding: '0.75rem' }}>Email</th>
                  <th style={{ padding: '0.75rem' }}>Role</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Balance</th>
                  <th style={{ padding: '0.75rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const userStatus = u.status || (u.banned ? 'banned' : 'active');
                  const statusColor = userStatus === 'active' ? 'var(--color-emerald)' : 'var(--color-rose)';
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>{u.name}</td>
                      <td className="text-text-muted" style={{ padding: '0.85rem 0.75rem', fontSize: '0.84rem' }}>{u.email || '—'}</td>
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
                      <td style={{ padding: '0.85rem 0.75rem', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-outline" style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem' }} onClick={() => adminAdjustCoins(u.id, 100)}>
                          +100
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem', color: u.banned ? 'var(--color-emerald)' : 'var(--color-gold)' }} onClick={() => adminToggleBan(u.id)}>
                          {u.banned ? 'Unban' : 'Ban'}
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem', color: 'var(--color-rose)' }} onClick={() => adminRemoveUser(u.id)}>
                          <Trash2 size={13} /> Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Global Notices & Private Notifications */}
      {tab === 'notices' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.5rem' }}>
          <form onSubmit={handleSendNotice} className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={18} className="text-gold" /> Send Notice / Private Message
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <button type="button" className={`btn ${notifMode === 'global' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setNotifMode('global')}>
                All Users (Notice)
              </button>
              <button type="button" className={`btn ${notifMode === 'private' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setNotifMode('private')}>
                Private User
              </button>
            </div>

            {notifMode === 'private' && (
              <select className="cb-select" value={notifTargetId} onChange={(e) => setNotifTargetId(e.target.value)} required>
                <option value="">Select a player...</option>
                {allProfiles.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email || u.role})
                  </option>
                ))}
              </select>
            )}

            <input className="cb-input" placeholder="Notification Title" value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} required />
            <textarea className="cb-textarea" rows={3} placeholder="Write announcement or private message..." value={notifMessage} onChange={(e) => setNotifMessage(e.target.value)} required />
            <button type="submit" className="btn btn-primary">
              <Send size={16} /> {notifMode === 'private' ? 'Send Private Notification' : 'Broadcast to All Users'}
            </button>
          </form>

          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 style={{ margin: '0 0 1rem' }}>Sent Notifications Log</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', maxHeight: '380px', overflowY: 'auto' }}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--color-border)',
                    borderLeft: `3px solid ${n.type === 'private' ? 'var(--color-rose)' : 'var(--color-gold)'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.2rem' }}>
                    <strong>{n.title}</strong>
                    <span className="text-text-muted">{n.targetPlayerName}</span>
                  </div>
                  <div className="text-text-muted" style={{ fontSize: '0.8rem' }}>{n.message}</div>
                </div>
              ))}
            </div>
          </div>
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
