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
    loginWithOAuth,
    authLoading,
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
  const [paymentFilter, setPaymentFilter] = useState('all'); // 'all' | 'waiting for payment verification' | 'verified' | 'rejected'
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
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
  const [newUserCoins, setNewUserCoins] = useState(0);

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
  const [notifMode, setNotifMode] = useState('global');
  const [notifTargetId, setNotifTargetId] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');

  const selectableGames = SUPPORTED_GAMES.filter((g) => g.id !== 'all');
  const q = searchQuery.trim().toLowerCase();

  const filteredPayments = useMemo(
    () =>
      paymentRequests.filter((r) => {
        const matchesFilter = paymentFilter === 'all' || r.status === paymentFilter;
        const matchesSearch =
          !q ||
          (r.playerName || '').toLowerCase().includes(q) ||
          (r.referenceCode || '').toLowerCase().includes(q) ||
          (r.senderBank || '').toLowerCase().includes(q);
        return matchesFilter && matchesSearch;
      }),
    [paymentRequests, paymentFilter, q]
  );

  const selectedPayment =
    filteredPayments.find((r) => r.id === selectedPaymentId) || filteredPayments[0] || null;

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
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                margin: '0 auto 0.9rem',
                borderRadius: '14px',
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-emerald)',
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

          <button
            type="button"
            disabled={authLoading}
            onClick={() => loginWithOAuth('google')}
            style={{
              width: '100%',
              padding: '0.85rem 1rem',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: '#ffffff',
              color: '#111827',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.92rem',
              cursor: 'pointer',
              marginBottom: '1.15rem',
            }}
          >
            {authLoading ? 'Redirecting...' : 'Continue with Google (Admin Email)'}
          </button>

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loggingIn}>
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
    setNewUserCoins(0);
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
      minBet: 100,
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

  const adminTabs = [
    { id: 'payments', label: `Payments (${pendingCount})`, icon: Landmark },
    { id: 'matches', label: `Matches (${filteredMatches.length})`, icon: Swords },
    { id: 'events', label: `Events (${filteredEvents.length})`, icon: Calendar },
    { id: 'users', label: `Users (${filteredUsers.length})`, icon: Users },
    { id: 'notices', label: `Notifications (${notifications.length})`, icon: Bell },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        marginTop: '0.5rem',
        borderRadius: '14px',
        overflow: 'hidden',
        boxShadow: '0 24px 60px -15px rgba(0, 0, 0, 0.7)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
      }}
    >
      {/* Top Emerald-Gold Admin Banner (matching attached screenshot) */}
      <div
        style={{
          background: 'linear-gradient(125deg, #093529 0%, #144332 52%, #473d17 100%)',
          padding: '2.5rem 2rem 2rem',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.1rem)', fontWeight: 700, margin: '0 0 0.45rem', color: '#ffffff' }}>
            Admin Portal
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.96rem', marginBottom: '0.85rem' }}>
            Signed in as <strong>{profile.email || profile.name}</strong> (Admin)
          </p>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.32rem 0.85rem',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(52, 211, 153, 0.4)',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#a7f3d0',
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
            1 admin online
          </span>
        </div>

        {/* Search bar */}
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '340px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.65)' }} />
          <input
            placeholder="Search matches, users, or events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.7rem 0.95rem 0.7rem 2.45rem',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.22)',
              background: 'rgba(9, 28, 22, 0.55)',
              color: '#ffffff',
              fontFamily: 'var(--font-main)',
              fontSize: '0.9rem',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Warm Cream Admin Workspace Body (matching attached screenshot) */}
      <div style={{ background: '#f8f6ef', color: '#14261f', padding: '1.75rem 2rem 2.5rem', minHeight: '55vh' }}>
        {/* Horizontal Underline Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '1.5rem',
            flexWrap: 'wrap',
            borderBottom: '1px solid #e2ddd0',
            marginBottom: '1.5rem',
            paddingBottom: '0.1rem',
          }}
        >
          {adminTabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: active ? '2px solid #8a6d1b' : '2px solid transparent',
                  padding: '0.55rem 0.15rem',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-main)',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.92rem',
                  color: active ? '#0f291e' : '#5f6b65',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  marginBottom: '-1px',
                }}
              >
                <Icon size={15} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Payments (Filter Pills + 2-Column Master-Detail like Screenshot) */}
        {tab === 'payments' && (
          <div>
            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'waiting for payment verification', label: 'Pending' },
                { id: 'verified', label: 'Verified' },
                { id: 'rejected', label: 'Rejected' },
              ].map((pill) => {
                const active = paymentFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setPaymentFilter(pill.id)}
                    style={{
                      padding: '0.42rem 1rem',
                      borderRadius: '999px',
                      border: `1px solid ${active ? '#0d3b2e' : '#d8d2c5'}`,
                      background: active ? '#0d3b2e' : '#ffffff',
                      color: active ? '#ffffff' : '#32423b',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
              {/* Left List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {filteredPayments.length === 0 ? (
                  <p style={{ color: '#5f6b65', fontSize: '0.92rem' }}>No payment requests in this filter.</p>
                ) : (
                  filteredPayments.map((req) => {
                    const isSel = selectedPayment?.id === req.id;
                    const isWaiting = req.status === 'waiting for payment verification';
                    const isVerified = req.status === 'verified';
                    return (
                      <div
                        key={req.id}
                        onClick={() => setSelectedPaymentId(req.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setSelectedPaymentId(req.id)}
                        style={{
                          background: '#ffffff',
                          borderRadius: '12px',
                          padding: '1rem 1.15rem',
                          border: `1px solid ${isSel ? '#0d3b2e' : '#e5e0d5'}`,
                          boxShadow: isSel ? '0 8px 20px -8px rgba(13, 59, 46, 0.25)' : '0 2px 6px rgba(0,0,0,0.03)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                          <strong style={{ color: '#0f291e' }}>{req.playerName}</strong>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '0.18rem 0.55rem',
                              borderRadius: '999px',
                              background: isVerified ? '#dcfce7' : isWaiting ? '#fef3c7' : '#ffe4e6',
                              color: isVerified ? '#166534' : isWaiting ? '#92400e' : '#9f1239',
                            }}
                          >
                            {isWaiting ? 'Pending' : req.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#4b5563' }}>
                          +{req.coinAmount.toLocaleString()} Cron Coins • Ref: <strong className="font-mono">{req.referenceCode}</strong>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right Detail Panel */}
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '1.35rem',
                  border: '1px solid #e5e0d5',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
                }}
              >
                {!selectedPayment ? (
                  <p style={{ color: '#5f6b65', fontSize: '0.92rem' }}>Select a payment receipt to inspect and verify.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee9de', paddingBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ margin: 0, color: '#0f291e' }}>{selectedPayment.playerName}</h3>
                        <span style={{ fontSize: '0.82rem', color: '#5f6b65' }}>Ref: {selectedPayment.referenceCode} • {selectedPayment.createdAt}</span>
                      </div>
                      <strong className="font-mono" style={{ fontSize: '1.15rem', color: '#92400e' }}>
                        +{selectedPayment.coinAmount.toLocaleString()} Cron
                      </strong>
                    </div>

                    <div style={{ fontSize: '0.88rem', color: '#374151', display: 'grid', gap: '0.35rem' }}>
                      <div><strong>Package:</strong> {selectedPayment.packageName} ({selectedPayment.priceLabel})</div>
                      <div><strong>Sender Bank:</strong> {selectedPayment.senderBank}</div>
                      <div><strong>Receipt File:</strong> {selectedPayment.receiptName}</div>
                      {selectedPayment.note && <div><strong>Note:</strong> {selectedPayment.note}</div>}
                    </div>

                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
                      {selectedPayment.receiptData && (
                        <button
                          type="button"
                          onClick={() => setPreviewReceipt(selectedPayment)}
                          style={{
                            padding: '0.55rem 1rem',
                            borderRadius: '8px',
                            border: '1px solid #d1d5db',
                            background: '#f9fafb',
                            color: '#111827',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                          }}
                        >
                          <Eye size={15} /> View Receipt
                        </button>
                      )}
                      {selectedPayment.status === 'waiting for payment verification' && (
                        <>
                          <button
                            type="button"
                            onClick={() => verifyPaymentRequest(selectedPayment.id, true)}
                            style={{
                              padding: '0.55rem 1rem',
                              borderRadius: '8px',
                              border: 'none',
                              background: '#0d3b2e',
                              color: '#ffffff',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                            }}
                          >
                            <CheckCircle2 size={15} /> Verify & Credit Cron Coins
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyPaymentRequest(selectedPayment.id, false)}
                            style={{
                              padding: '0.55rem 1rem',
                              borderRadius: '8px',
                              border: '1px solid #fecdd3',
                              background: '#fff1f2',
                              color: '#be123c',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                            }}
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Matches */}
        {tab === 'matches' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <form onSubmit={handleOrganizeMatch} style={{ background: '#ffffff', padding: '1.35rem', borderRadius: '12px', border: '1px solid #e5e0d5' }}>
              <h3 style={{ margin: '0 0 1rem', color: '#0f291e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={18} /> Organize Official Match (Min 100 Cron Coins • Notifies All Users)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.7rem', marginBottom: '0.85rem' }}>
                <input style={lightInputStyle} placeholder="Match Title" value={matchTitle} onChange={(e) => setMatchTitle(e.target.value)} required />
                <select style={lightInputStyle} value={matchGame} onChange={(e) => setMatchGame(e.target.value)}>
                  {selectableGames.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
                <input style={lightInputStyle} placeholder="Side A" value={matchSideA} onChange={(e) => setMatchSideA(e.target.value)} required />
                <input style={lightInputStyle} placeholder="Side B" value={matchSideB} onChange={(e) => setMatchSideB(e.target.value)} required />
                <input style={lightInputStyle} placeholder="Starts At" value={matchStartsAt} onChange={(e) => setMatchStartsAt(e.target.value)} />
                <input style={lightInputStyle} type="url" placeholder="Live Link (YouTube/FB Live)" value={matchLiveUrl} onChange={(e) => setMatchLiveUrl(e.target.value)} />
              </div>
              <button type="submit" style={primaryAdminBtn}>
                <PlusCircle size={15} /> Publish Match & Notify All
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredMatches.map((b) => (
                <div
                  key={b.id}
                  style={{
                    background: '#ffffff',
                    padding: '1.1rem 1.25rem',
                    borderRadius: '10px',
                    border: '1px solid #e5e0d5',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: '#0f291e' }}>{b.title}</div>
                    <div style={{ fontSize: '0.82rem', color: '#5f6b65' }}>
                      Status: <strong>{b.status.toUpperCase()}</strong> • {b.participants} Bettors • Host: {b.creator}
                    </div>
                  </div>

                  {b.status === 'settled' || b.status === 'cancelled' ? (
                    <span className="font-mono" style={{ fontWeight: 700, color: b.status === 'settled' ? '#166534' : '#be123c' }}>
                      {b.status.toUpperCase()}
                    </span>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button type="button" style={secondaryAdminBtn} onClick={() => adminSettleBet(b.id, b.options[0].id)}>
                        {b.options[0].label} Won
                      </button>
                      <button type="button" style={secondaryAdminBtn} onClick={() => adminSettleBet(b.id, b.options[1].id)}>
                        {b.options[1].label} Won
                      </button>
                      <button type="button" style={dangerAdminBtn} onClick={() => adminCancelBet(b.id)}>
                        <Ban size={13} /> Cancel Match
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Events */}
        {tab === 'events' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <form onSubmit={handleCreateEvent} style={{ background: '#ffffff', padding: '1.35rem', borderRadius: '12px', border: '1px solid #e5e0d5' }}>
              <h3 style={{ margin: '0 0 1rem', color: '#0f291e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={18} /> Organize Community Event (Notifies All Users)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem', marginBottom: '0.7rem' }}>
                <input style={lightInputStyle} placeholder="Event Title" value={evtTitle} onChange={(e) => setEvtTitle(e.target.value)} required />
                <select style={lightInputStyle} value={evtGame} onChange={(e) => setEvtGame(e.target.value)}>
                  {selectableGames.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
                <input style={lightInputStyle} placeholder="Date / Time" value={evtStartsAt} onChange={(e) => setEvtStartsAt(e.target.value)} />
                <input style={lightInputStyle} type="number" min={0} placeholder="Prize Pool (Cron Coins)" value={evtPrize} onChange={(e) => setEvtPrize(e.target.value)} />
                <input style={lightInputStyle} placeholder="Poster Image URL (optional)" value={evtPosterUrl} onChange={(e) => setEvtPosterUrl(e.target.value)} />
              </div>
              <textarea style={{ ...lightInputStyle, marginBottom: '0.75rem' }} rows={2} placeholder="Event rules & details..." value={evtDesc} onChange={(e) => setEvtDesc(e.target.value)} />
              <button type="submit" style={primaryAdminBtn}>
                <PlusCircle size={15} /> Publish Event & Notify All
              </button>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1rem' }}>
              {filteredEvents.map((ev) => (
                <div key={ev.id} style={{ background: '#ffffff', padding: '1.1rem', borderRadius: '12px', border: '1px solid #e5e0d5', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {ev.posterUrl && (
                    <img src={ev.posterUrl} alt={ev.title} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: '#0f291e' }}>{ev.title}</strong>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: ev.status === 'cancelled' ? '#be123c' : '#166534' }}>
                      {ev.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#5f6b65' }}>{ev.startsAt} • Prize: {ev.prizePool.toLocaleString()} Cron Coins</div>
                  <p style={{ fontSize: '0.84rem', color: '#374151' }}>{ev.description}</p>
                  {ev.status !== 'cancelled' && (
                    <button type="button" style={{ ...dangerAdminBtn, marginTop: 'auto', alignSelf: 'flex-start' }} onClick={() => cancelEvent(ev.id)}>
                      <Ban size={13} /> Cancel Event
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Users */}
        {tab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <form onSubmit={handleAddUser} style={{ background: '#ffffff', padding: '1.35rem', borderRadius: '12px', border: '1px solid #e5e0d5' }}>
              <h3 style={{ margin: '0 0 1rem', color: '#0f291e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserPlus size={18} /> Add User
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.7rem', marginBottom: '0.75rem' }}>
                <input style={lightInputStyle} placeholder="Username" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} required />
                <input style={lightInputStyle} type="email" placeholder="Email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} required />
                <select style={lightInputStyle} value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)}>
                  <option value="user">Normal User</option>
                  <option value="admin">Admin</option>
                </select>
                <input style={lightInputStyle} type="number" min={0} placeholder="Starting Cron Coins (0)" value={newUserCoins} onChange={(e) => setNewUserCoins(e.target.value)} />
              </div>
              <button type="submit" style={primaryAdminBtn}>
                <UserPlus size={15} /> Add User
              </button>
            </form>

            <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e5e0d5', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e5e0d5', textAlign: 'left', color: '#5f6b65', fontSize: '0.82rem' }}>
                    <th style={{ padding: '0.7rem' }}>Player</th>
                    <th style={{ padding: '0.7rem' }}>Email</th>
                    <th style={{ padding: '0.7rem' }}>Role</th>
                    <th style={{ padding: '0.7rem' }}>Status</th>
                    <th style={{ padding: '0.7rem' }}>Cron Coins</th>
                    <th style={{ padding: '0.7rem' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const userStatus = u.status || (u.banned ? 'banned' : 'active');
                    return (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f1ede4' }}>
                        <td style={{ padding: '0.75rem 0.7rem', fontWeight: 700 }}>{u.name}</td>
                        <td style={{ padding: '0.75rem 0.7rem', fontSize: '0.84rem', color: '#5f6b65' }}>{u.email || '—'}</td>
                        <td style={{ padding: '0.75rem 0.7rem', textTransform: 'uppercase', fontSize: '0.78rem', fontWeight: 700, color: u.role === 'admin' ? '#92400e' : '#4b5563' }}>
                          {u.role || 'user'}
                        </td>
                        <td style={{ padding: '0.75rem 0.7rem', textTransform: 'uppercase', fontSize: '0.78rem', fontWeight: 700, color: userStatus === 'active' ? '#166534' : '#be123c' }}>
                          {userStatus}
                        </td>
                        <td className="font-mono" style={{ padding: '0.75rem 0.7rem', fontWeight: 700, color: '#92400e' }}>
                          <Coins size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                          {(u.coin_balance ?? 0).toLocaleString()}
                        </td>
                        <td style={{ padding: '0.75rem 0.7rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button type="button" style={secondaryAdminBtn} onClick={() => adminAdjustCoins(u.id, 100)}>+100</button>
                          <button type="button" style={secondaryAdminBtn} onClick={() => adminToggleBan(u.id)}>{u.banned ? 'Unban' : 'Ban'}</button>
                          <button type="button" style={dangerAdminBtn} onClick={() => adminRemoveUser(u.id)}>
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

        {/* Tab 5: Notifications */}
        {tab === 'notices' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
            <form onSubmit={handleSendNotice} style={{ background: '#ffffff', padding: '1.35rem', borderRadius: '12px', border: '1px solid #e5e0d5', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <h3 style={{ margin: 0, color: '#0f291e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={18} /> Send Notice / Private Message
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button type="button" style={notifMode === 'global' ? primaryAdminBtn : secondaryAdminBtn} onClick={() => setNotifMode('global')}>
                  All Users (Notice)
                </button>
                <button type="button" style={notifMode === 'private' ? primaryAdminBtn : secondaryAdminBtn} onClick={() => setNotifMode('private')}>
                  Private User
                </button>
              </div>

              {notifMode === 'private' && (
                <select style={lightInputStyle} value={notifTargetId} onChange={(e) => setNotifTargetId(e.target.value)} required>
                  <option value="">Select a player...</option>
                  {allProfiles.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email || u.role})</option>
                  ))}
                </select>
              )}

              <input style={lightInputStyle} placeholder="Notification Title" value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} required />
              <textarea style={lightInputStyle} rows={3} placeholder="Write announcement or private message..." value={notifMessage} onChange={(e) => setNotifMessage(e.target.value)} required />
              <button type="submit" style={primaryAdminBtn}>
                <Send size={15} /> {notifMode === 'private' ? 'Send Private Notification' : 'Broadcast to All Users'}
              </button>
            </form>

            <div style={{ background: '#ffffff', padding: '1.35rem', borderRadius: '12px', border: '1px solid #e5e0d5' }}>
              <h3 style={{ margin: '0 0 1rem', color: '#0f291e' }}>Sent Notifications Log</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '360px', overflowY: 'auto' }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: '0.8rem 0.95rem',
                      borderRadius: '8px',
                      background: '#faf8f2',
                      border: '1px solid #e5e0d5',
                      borderLeft: `4px solid ${n.type === 'private' ? '#be123c' : '#0d3b2e'}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.2rem' }}>
                      <strong style={{ color: '#0f291e' }}>{n.title}</strong>
                      <span style={{ color: '#5f6b65', fontSize: '0.75rem' }}>{n.targetPlayerName}</span>
                    </div>
                    <div style={{ color: '#4b5563', fontSize: '0.8rem' }}>{n.message}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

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

const lightInputStyle = {
  width: '100%',
  padding: '0.68rem 0.85rem',
  borderRadius: '8px',
  border: '1px solid #d5cfc0',
  background: '#faf8f3',
  color: '#14261f',
  fontFamily: 'var(--font-main)',
  fontSize: '0.88rem',
  outline: 'none',
};

const primaryAdminBtn = {
  padding: '0.6rem 1.05rem',
  borderRadius: '8px',
  border: 'none',
  background: '#0d3b2e',
  color: '#ffffff',
  fontFamily: 'var(--font-main)',
  fontWeight: 600,
  fontSize: '0.84rem',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.45rem',
};

const secondaryAdminBtn = {
  padding: '0.45rem 0.8rem',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  background: '#f9fafb',
  color: '#14261f',
  fontFamily: 'var(--font-main)',
  fontWeight: 600,
  fontSize: '0.8rem',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
};

const dangerAdminBtn = {
  padding: '0.45rem 0.8rem',
  borderRadius: '8px',
  border: '1px solid #fecdd3',
  background: '#fff1f2',
  color: '#be123c',
  fontFamily: 'var(--font-main)',
  fontWeight: 600,
  fontSize: '0.8rem',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
};

export default AdminPortal;
