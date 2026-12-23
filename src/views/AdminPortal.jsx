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
  Gamepad2,
  Edit3,
  Clock,
  Check,
  Tv,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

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
    updateBet,
    postponeBet,
    deleteBet,
    gameRooms,
    updateGameRoom,
    postponeGameRoom,
    cancelGameRoom,
    deleteGameRoom,
    updateRoomPost,
    deleteRoomPost,
    allProfiles,
    adminAddUser,
    adminRemoveUser,
    adminAdjustCoins,
    adminGive80All,
    adminResetFreeCoins,
    adminResetAllFreeCoins,
    adminToggleBan,
    games,
    addGame,
    events,
    createEvent,
    updateEvent,
    postponeEvent,
    cancelEvent,
    deleteEvent,
    notifications,
    sendNotification,
    updateNotification,
    deleteNotification,
    pushToast,
    requestConfirm,
  } = useEconomy();

  const [tab, setTab] = useState('payments'); // 'payments' | 'matches' | 'events' | 'games' | 'users' | 'notices'
  const [editingItem, setEditingItem] = useState(null); // { kind: 'match'|'event'|'notice', id, title, sub, extra }
  const [customCoinInputs, setCustomCoinInputs] = useState({});
  const [newGameName, setNewGameName] = useState('');
  const [newGameShort, setNewGameShort] = useState('');
  const [newGameColor, setNewGameColor] = useState('#22d3ee');
  const [newGameImage, setNewGameImage] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewReceipt, setPreviewReceipt] = useState(null);

  // Admin Login Card state (login-only, no signup)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Add User Form (normal users only; admins are added from Supabase database)
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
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

  const selectableGames = games.filter((g) => g.id !== 'all');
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

  const filteredRooms = useMemo(
    () =>
      gameRooms.filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.game.toLowerCase().includes(q) ||
          (r.organizer || '').toLowerCase().includes(q) ||
          (r.posts || []).some(
            (p) =>
              (p.title || '').toLowerCase().includes(q) ||
              (p.details || '').toLowerCase().includes(q) ||
              (p.author || '').toLowerCase().includes(q)
          )
      ),
    [gameRooms, q]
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
    requestConfirm({
      message: `Add user "${newUserName.trim()}" (${newUserEmail.trim()}) with ${newUserCoins} Free Cron Coins?`,
      onConfirm: () => {
        adminAddUser({
          name: newUserName,
          email: newUserEmail,
          coinBalance: newUserCoins,
        });
        setNewUserName('');
        setNewUserEmail('');
        setNewUserCoins(0);
      },
    });
  };

  const handleOrganizeMatch = (e) => {
    e.preventDefault();
    if (!matchTitle.trim() || !matchSideA.trim() || !matchSideB.trim()) return;
    requestConfirm({
      message: `Publish match "${matchTitle.trim()}" (${matchSideA.trim()} vs ${matchSideB.trim()}) and notify all users?`,
      onConfirm: () => {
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
      },
    });
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    requestConfirm({
      message: `Publish event "${evtTitle.trim()}" and notify all users?`,
      onConfirm: () => {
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
      },
    });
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
      requestConfirm({
        message: `Send private notification "${notifTitle.trim()}" to ${target.name}?`,
        onConfirm: () => {
          sendNotification({
            targetPlayerId: target.id,
            targetPlayerName: target.name,
            title: notifTitle,
            message: notifMessage,
            type: 'private',
          });
          pushToast({ type: 'success', title: 'Private Notice Sent', message: `Sent to ${target.name}.` });
          setNotifTitle('');
          setNotifMessage('');
        },
      });
    } else {
      requestConfirm({
        message: `Broadcast global notice "${notifTitle.trim()}" to all users?`,
        onConfirm: () => {
          sendNotification({
            title: notifTitle,
            message: notifMessage,
            type: 'global',
          });
          pushToast({ type: 'success', title: 'Global Notice Sent', message: 'All users have been notified.' });
          setNotifTitle('');
          setNotifMessage('');
        },
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      {/* Header & Admin Status */}
      <div
        className="glass-panel"
        style={{
          padding: '1.75rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1.25rem',
          border: '1px solid rgba(251, 191, 36, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-gold)', fontSize: '0.8rem', fontWeight: 700 }}>
              <Shield size={15} /> COIN BATTLE ADMIN PORTAL
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.2rem 0.65rem',
                borderRadius: '999px',
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                fontSize: '0.74rem',
                fontWeight: 600,
                color: 'var(--color-emerald)',
              }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--color-emerald)' }} />
              1 admin online
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', margin: 0 }}>
            Admin <span className="text-gradient">Operations</span>
          </h1>
          <p className="text-text-muted" style={{ fontSize: '0.88rem', marginTop: '0.3rem' }}>
            Signed in as <strong style={{ color: '#fff' }}>{profile.email || profile.name}</strong> (Admin)
          </p>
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
        <button className={`btn ${tab === 'rooms' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('rooms')}>
          <Tv size={16} /> Rooms &amp; Posts ({filteredRooms.length})
        </button>
        <button className={`btn ${tab === 'games' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('games')}>
          <Gamepad2 size={16} /> Games ({selectableGames.length})
        </button>
        <button className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('users')}>
          <Users size={16} /> Users ({filteredUsers.length})
        </button>
        <button className={`btn ${tab === 'notices' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('notices')}>
          <Bell size={16} /> Notices ({notifications.length})
        </button>
      </div>

      {/* Tab 1: Payments (Filter Pills + 2-Column Master-Detail in Dark UI) */}
      {tab === 'payments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'waiting for payment verification', label: 'Pending' },
              { id: 'verified', label: 'Verified' },
              { id: 'rejected', label: 'Rejected' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`btn ${paymentFilter === pill.id ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem' }}
                onClick={() => setPaymentFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
            {/* Left List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredPayments.length === 0 ? (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <p className="text-text-muted">No payment requests in this filter.</p>
                </div>
              ) : (
                filteredPayments.map((req) => {
                  const isSel = selectedPayment?.id === req.id;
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
                      onClick={() => setSelectedPaymentId(req.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedPaymentId(req.id)}
                      className="glass-card-interactive"
                      style={{
                        padding: '1rem 1.2rem',
                        cursor: 'pointer',
                        borderColor: isSel ? 'var(--color-gold)' : 'var(--color-border)',
                        borderLeft: `4px solid ${statusCol}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                        <strong>{req.playerName}</strong>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            padding: '0.18rem 0.55rem',
                            borderRadius: '999px',
                            background: `${statusCol}20`,
                            color: statusCol,
                          }}
                        >
                          {isWaiting ? 'Pending' : req.status}
                        </span>
                      </div>
                      <div className="text-text-muted" style={{ fontSize: '0.84rem' }}>
                        +{req.coinAmount.toLocaleString()} Cron Coins • Ref: <strong className="font-mono text-cyan">{req.referenceCode}</strong>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Detail Panel */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              {!selectedPayment ? (
                <p className="text-text-muted">Select a payment receipt to inspect and verify.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                    <div>
                      <h3 style={{ margin: 0 }}>{selectedPayment.playerName}</h3>
                      <span className="text-text-muted" style={{ fontSize: '0.82rem' }}>
                        Ref: {selectedPayment.referenceCode} • {selectedPayment.createdAt}
                      </span>
                    </div>
                    <strong className="font-mono text-gold" style={{ fontSize: '1.2rem' }}>
                      +{selectedPayment.coinAmount.toLocaleString()} Cron
                    </strong>
                  </div>

                  <div className="text-text-muted" style={{ fontSize: '0.88rem', display: 'grid', gap: '0.4rem' }}>
                    <div><strong style={{ color: '#fff' }}>Package:</strong> {selectedPayment.packageName} ({selectedPayment.priceLabel})</div>
                    <div><strong style={{ color: '#fff' }}>Sender Bank:</strong> {selectedPayment.senderBank}</div>
                    <div><strong style={{ color: '#fff' }}>Receipt File:</strong> {selectedPayment.receiptName}</div>
                    {selectedPayment.note && <div><strong style={{ color: '#fff' }}>Note:</strong> “{selectedPayment.note}”</div>}
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
                    {selectedPayment.receiptData && (
                      <button className="btn btn-ghost" onClick={() => setPreviewReceipt(selectedPayment)}>
                        <Eye size={15} /> View Receipt
                      </button>
                    )}
                    {selectedPayment.status === 'waiting for payment verification' && (
                      <>
                        <button
                          className="btn btn-primary"
                          onClick={() =>
                            requestConfirm({
                              message: `Verify payment ${selectedPayment.referenceCode} and credit +${selectedPayment.coinAmount.toLocaleString()} Paid Cron Coins to ${selectedPayment.playerName}?`,
                              onConfirm: () => verifyPaymentRequest(selectedPayment.id, true),
                            })
                          }
                        >
                          <CheckCircle2 size={15} /> Verify & Credit Cron Coins
                        </button>
                        <button
                          className="btn btn-ghost"
                          style={{ color: 'var(--color-rose)' }}
                          onClick={() =>
                            requestConfirm({
                              tone: 'danger',
                              message: `Reject payment request ${selectedPayment.referenceCode} from ${selectedPayment.playerName}?`,
                              onConfirm: () => verifyPaymentRequest(selectedPayment.id, false),
                            })
                          }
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

      {/* Tab 2: Organize, Settle & Cancel Matches */}
      {tab === 'matches' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form onSubmit={handleOrganizeMatch} className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlusCircle size={18} className="text-cyan" /> Organize Official Match (Min 100 Cron Coins • Notifies All Users)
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
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className="font-mono" style={{ fontWeight: 700, color: b.status === 'settled' ? 'var(--color-emerald)' : 'var(--color-rose)' }}>
                        {b.status.toUpperCase()}
                      </span>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem', color: 'var(--color-rose)' }}
                        onClick={() => requestConfirm({ tone: 'danger', message: `Permanently delete match "${b.title}"?`, onConfirm: () => deleteBet(b.id) })}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button className="btn btn-outline" style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem' }} onClick={() => requestConfirm({ message: `Settle "${b.title}" with ${b.options[0].label} as Winner?`, onConfirm: () => adminSettleBet(b.id, b.options[0].id) })}>
                        {b.options[0].label} Won
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem', color: 'var(--color-cyan)' }} onClick={() => requestConfirm({ message: `Settle "${b.title}" with ${b.options[1].label} as Winner?`, onConfirm: () => adminSettleBet(b.id, b.options[1].id) })}>
                        {b.options[1].label} Won
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem' }} onClick={() => setEditingItem({ kind: 'match', id: b.id, title: b.title, sub: b.startsAt, extra: b.liveUrl || '' })}>
                        <Edit3 size={13} /> Edit
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem', color: 'var(--color-gold)' }} onClick={() => requestConfirm({ message: `Postpone "${b.title}" and notify all users?`, onConfirm: () => postponeBet(b.id) })}>
                        <Clock size={13} /> Postpone
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Cancel "${b.title}", refund active bets, and notify all users?`, onConfirm: () => adminCancelBet(b.id) })}>
                        <Ban size={13} /> Cancel
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Permanently delete match "${b.title}"?`, onConfirm: () => deleteBet(b.id) })}>
                        <Trash2 size={13} />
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
              <input className="cb-input font-mono" type="number" min={0} placeholder="Prize Pool (Cron Coins)" value={evtPrize} onChange={(e) => setEvtPrize(e.target.value)} />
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
                  <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>{ev.startsAt} • Prize: {ev.prizePool.toLocaleString()} Cron Coins</div>
                  <p className="text-text-muted" style={{ fontSize: '0.84rem' }}>{ev.description}</p>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                    <button className="btn btn-ghost" style={{ fontSize: '0.76rem', padding: '0.35rem 0.65rem' }} onClick={() => setEditingItem({ kind: 'event', id: ev.id, title: ev.title, sub: ev.startsAt, extra: ev.description })}>
                      <Edit3 size={13} /> Edit
                    </button>
                    {ev.status !== 'cancelled' && (
                      <>
                        <button className="btn btn-ghost" style={{ color: 'var(--color-gold)', fontSize: '0.76rem', padding: '0.35rem 0.65rem' }} onClick={() => requestConfirm({ message: `Postpone event "${ev.title}" and notify all users?`, onConfirm: () => postponeEvent(ev.id) })}>
                          <Clock size={13} /> Postpone
                        </button>
                        <button className="btn btn-ghost" style={{ color: 'var(--color-rose)', fontSize: '0.76rem', padding: '0.35rem 0.65rem' }} onClick={() => requestConfirm({ tone: 'danger', message: `Cancel event "${ev.title}" and notify all users?`, onConfirm: () => cancelEvent(ev.id) })}>
                          <Ban size={13} /> Cancel
                        </button>
                      </>
                    )}
                    <button className="btn btn-ghost" style={{ color: 'var(--color-rose)', fontSize: '0.76rem', padding: '0.35rem 0.65rem' }} onClick={() => requestConfirm({ tone: 'danger', message: `Permanently delete event "${ev.title}"?`, onConfirm: () => deleteEvent(ev.id) })}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3a: Manage Game Rooms & Room Posts */}
      {tab === 'rooms' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 style={{ margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Tv size={18} className="text-cyan" /> Manage All Game Rooms &amp; Posts
            </h3>
            {filteredRooms.length === 0 ? (
              <p className="text-text-muted">No game rooms match your search.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {filteredRooms.map((room) => (
                  <div
                    key={room.id}
                    style={{
                      padding: '1.2rem',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.85rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{room.name}</div>
                        <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>
                          Host: <strong style={{ color: '#fff' }}>{room.organizer}</strong> • Game: {room.game.toUpperCase()} • Status:{' '}
                          <strong style={{ color: room.status === 'cancelled' ? 'var(--color-rose)' : room.status === 'postponed' ? 'var(--color-gold)' : 'var(--color-emerald)' }}>
                            {(room.status || 'active').toUpperCase()}
                          </strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem' }}
                          onClick={() => setEditingItem({ kind: 'room', id: room.id, title: room.name, sub: room.liveUrl || '', extra: room.description || '' })}
                        >
                          <Edit3 size={13} /> Edit Room
                        </button>
                        {room.status !== 'cancelled' && (
                          <>
                            <button
                              className="btn btn-ghost"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem', color: 'var(--color-gold)' }}
                              onClick={() => requestConfirm({ message: `Postpone room "${room.name}" and notify all users?`, onConfirm: () => postponeGameRoom(room.id) })}
                            >
                              <Clock size={13} /> Postpone
                            </button>
                            <button
                              className="btn btn-ghost"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem', color: 'var(--color-rose)' }}
                              onClick={() => requestConfirm({ tone: 'danger', message: `Cancel room "${room.name}" and notify all users?`, onConfirm: () => cancelGameRoom(room.id) })}
                            >
                              <Ban size={13} /> Cancel
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem', color: 'var(--color-rose)' }}
                          onClick={() => requestConfirm({ tone: 'danger', message: `Permanently delete room "${room.name}"?`, onConfirm: () => deleteGameRoom(room.id) })}
                        >
                          <Trash2 size={13} /> Delete Room
                        </button>
                      </div>
                    </div>

                    {room.posts && room.posts.length > 0 && (
                      <div style={{ paddingTop: '0.65rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        <div className="text-text-muted" style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                          ROOM POSTS ({room.posts.length})
                        </div>
                        {room.posts.map((post) => (
                          <div
                            key={post.id}
                            style={{
                              padding: '0.7rem 0.9rem',
                              borderRadius: '8px',
                              background: 'rgba(0,0,0,0.22)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.75rem',
                              flexWrap: 'wrap',
                            }}
                          >
                            <div style={{ flex: '1 1 260px' }}>
                              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{post.title}</div>
                              <div className="text-text-muted" style={{ fontSize: '0.78rem' }}>
                                By {post.author} • {post.time}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                className="btn btn-ghost"
                                style={{ padding: '0.3rem 0.6rem', fontSize: '0.74rem' }}
                                onClick={() => setEditingItem({ kind: 'post', id: post.id, roomId: room.id, title: post.title || '', sub: post.posterUrl || '', extra: post.details || '' })}
                              >
                                <Edit3 size={12} /> Edit Post
                              </button>
                              <button
                                className="btn btn-ghost"
                                style={{ padding: '0.3rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-rose)' }}
                                onClick={() => requestConfirm({ tone: 'danger', message: `Permanently delete post "${post.title}"?`, onConfirm: () => deleteRoomPost(room.id, post.id) })}
                              >
                                <Trash2 size={12} /> Delete Post
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3b: Add & Manage Games */}
      {tab === 'games' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGameName.trim()) return;
              requestConfirm({
                message: `Add new game "${newGameName.trim()}" and notify all users?`,
                onConfirm: () => {
                  addGame({
                    name: newGameName,
                    short: newGameShort,
                    color: newGameColor,
                    image: newGameImage,
                  });
                  setNewGameName('');
                  setNewGameShort('');
                  setNewGameImage('');
                },
              });
            }}
            className="glass-panel"
            style={{ padding: '1.5rem' }}
          >
            <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Gamepad2 size={18} className="text-cyan" /> Add New Game (Notifies All Users)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <input className="cb-input" placeholder="Game Name (e.g. Dota 2)" value={newGameName} onChange={(e) => setNewGameName(e.target.value)} required />
              <input className="cb-input" placeholder="Short Tag (e.g. DOTA)" maxLength={8} value={newGameShort} onChange={(e) => setNewGameShort(e.target.value)} />
              <input className="cb-input" type="color" value={newGameColor} onChange={(e) => setNewGameColor(e.target.value)} title="Accent Color" style={{ height: '44px', padding: '4px' }} />
              <input className="cb-input" placeholder="Banner Image URL (optional)" value={newGameImage} onChange={(e) => setNewGameImage(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">
              <PlusCircle size={16} /> Add Game & Notify All Users
            </button>
          </form>

          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 style={{ margin: '0 0 1.25rem' }}>Active Games ({selectableGames.length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
              {selectableGames.map((g) => (
                <div key={g.id} className="glass-card-interactive" style={{ padding: '1.1rem', borderLeft: `4px solid ${g.color}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{g.name}</strong>
                    <span className="font-mono" style={{ fontSize: '0.76rem', color: g.color, fontWeight: 700 }}>{g.short}</span>
                  </div>
                  <div className="text-text-muted" style={{ fontSize: '0.76rem', marginTop: '0.3rem' }}>ID: {g.id}</div>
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
              <input className="cb-input font-mono" type="number" min={0} placeholder="Starting Free Cron Coins (0)" value={newUserCoins} onChange={(e) => setNewUserCoins(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">
              <UserPlus size={16} /> Add User
            </button>
          </form>

          <div className="glass-panel" style={{ padding: '1.75rem', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0 }}>Registered Users (Free vs Paid Cron Coins)</h3>
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }} onClick={() => requestConfirm({ message: 'Grant +80 Free Cron Coins to ALL registered users?', onConfirm: adminGive80All })}>
                  <Coins size={14} /> Give All +80 Free
                </button>
                <button type="button" className="btn btn-ghost" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: 'Reset ALL users’ Free Cron Coins to 0? (Paid Cron Coins will remain untouched.)', onConfirm: adminResetAllFreeCoins })}>
                  Reset All Free Coins
                </button>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                  <th style={{ padding: '0.75rem' }}>Player</th>
                  <th style={{ padding: '0.75rem' }}>Email</th>
                  <th style={{ padding: '0.75rem' }}>Role</th>
                  <th style={{ padding: '0.75rem' }}>Free Cron</th>
                  <th style={{ padding: '0.75rem' }}>Paid Cron</th>
                  <th style={{ padding: '0.75rem' }}>Total</th>
                  <th style={{ padding: '0.75rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const paidAmt = u.paid_coins ?? 0;
                  const totalAmt = u.coin_balance ?? 0;
                  const freeAmt =
                    typeof u.free_coins === 'number' && u.free_coins + paidAmt === totalAmt
                      ? u.free_coins
                      : Math.max(0, totalAmt - paidAmt);
                  const customAmt = customCoinInputs[u.id] ?? '';
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>{u.name}</td>
                      <td className="text-text-muted" style={{ padding: '0.85rem 0.75rem', fontSize: '0.84rem' }}>{u.email || '—'}</td>
                      <td style={{ padding: '0.85rem 0.75rem', textTransform: 'uppercase', fontSize: '0.8rem', color: u.role === 'admin' ? 'var(--color-gold)' : 'var(--color-text-muted)' }}>
                        {u.role || 'user'}
                      </td>
                      <td className="font-mono text-cyan" style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>
                        {freeAmt.toLocaleString()}
                      </td>
                      <td className="font-mono text-emerald" style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>
                        {paidAmt.toLocaleString()}
                      </td>
                      <td className="font-mono text-gold" style={{ padding: '0.85rem 0.75rem', fontWeight: 700 }}>
                        <Coins size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                        {totalAmt.toLocaleString()}
                      </td>
                      <td style={{ padding: '0.85rem 0.75rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                          type="number"
                          className="cb-input font-mono"
                          placeholder="Amt"
                          value={customAmt}
                          onChange={(e) => setCustomCoinInputs((prev) => ({ ...prev, [u.id]: e.target.value }))}
                          style={{ width: '74px', padding: '0.32rem 0.45rem', fontSize: '0.78rem' }}
                        />
                        <button
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                          disabled={!customAmt || Number(customAmt) === 0}
                          onClick={() =>
                            requestConfirm({
                              message: `Grant ${Number(customAmt) > 0 ? `+${customAmt}` : customAmt} Free Cron Coins to ${u.name}?`,
                              onConfirm: () => {
                                adminAdjustCoins(u.id, Number(customAmt));
                                setCustomCoinInputs((prev) => ({ ...prev, [u.id]: '' }));
                              },
                            })
                          }
                        >
                          Give
                        </button>
                        <button className="btn btn-outline" style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }} onClick={() => requestConfirm({ message: `Grant +80 Free Cron Coins to ${u.name}?`, onConfirm: () => adminAdjustCoins(u.id, 80) })}>
                          +80
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', color: 'var(--color-gold)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Reset Free Cron Coins to 0 for ${u.name}? (Paid coins stay untouched.)`, onConfirm: () => adminResetFreeCoins(u.id) })}>
                          Reset Free
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', color: u.banned ? 'var(--color-emerald)' : 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `${u.banned ? 'Unban' : 'Ban'} user ${u.name}?`, onConfirm: () => adminToggleBan(u.id) })}>
                          {u.banned ? 'Unban' : 'Ban'}
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Permanently remove user ${u.name}?`, onConfirm: () => adminRemoveUser(u.id) })}>
                          <Trash2 size={13} />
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', marginBottom: '0.2rem', gap: '0.5rem' }}>
                    <strong>{n.title}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="text-text-muted">{n.targetPlayerName}</span>
                      <button type="button" onClick={() => setEditingItem({ kind: 'notice', id: n.id, title: n.title, sub: n.message, extra: '' })} style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer' }} title="Edit Notice">
                        <Edit3 size={13} />
                      </button>
                      <button type="button" onClick={() => requestConfirm({ tone: 'danger', message: `Delete notice "${n.title}"?`, onConfirm: () => deleteNotification(n.id) })} style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer' }} title="Delete Notice">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="text-text-muted" style={{ fontSize: '0.8rem' }}>{n.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Match / Event / Notice Modal */}
      <AnimatePresence>
        {editingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingItem(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(4, 3, 12, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 1200,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel modal-card"
              style={{ width: '100%', maxWidth: '540px', position: 'relative' }}
            >
              <button onClick={() => setEditingItem(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
              <h3 style={{ marginBottom: '1rem', textTransform: 'capitalize' }}>Edit {editingItem.kind}</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (editingItem.kind === 'match') {
                    updateBet(editingItem.id, { title: editingItem.title, startsAt: editingItem.sub, liveUrl: editingItem.extra });
                  } else if (editingItem.kind === 'event') {
                    updateEvent(editingItem.id, { title: editingItem.title, startsAt: editingItem.sub, description: editingItem.extra });
                  } else if (editingItem.kind === 'notice') {
                    updateNotification(editingItem.id, { title: editingItem.title, message: editingItem.sub });
                  } else if (editingItem.kind === 'room') {
                    updateGameRoom(editingItem.id, { name: editingItem.title, liveUrl: editingItem.sub, description: editingItem.extra });
                  } else if (editingItem.kind === 'post') {
                    updateRoomPost(editingItem.roomId, editingItem.id, { title: editingItem.title, posterUrl: editingItem.sub, details: editingItem.extra });
                  }
                  setEditingItem(null);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
                    {editingItem.kind === 'match'
                      ? 'Match Title'
                      : editingItem.kind === 'event'
                      ? 'Event Title'
                      : editingItem.kind === 'room'
                      ? 'Room Name'
                      : editingItem.kind === 'post'
                      ? 'Post Title'
                      : 'Notice Title'}
                  </label>
                  <input className="cb-input" value={editingItem.title} onChange={(e) => setEditingItem((p) => ({ ...p, title: e.target.value }))} placeholder="Enter title" required />
                </div>

                {editingItem.kind === 'notice' ? (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
                      Notice Message / Description
                    </label>
                    <textarea
                      className="cb-textarea"
                      rows={5}
                      style={{ minHeight: '130px', resize: 'vertical' }}
                      value={editingItem.sub}
                      onChange={(e) => setEditingItem((p) => ({ ...p, sub: e.target.value }))}
                      placeholder="Write full notice details..."
                      required
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
                        {editingItem.kind === 'room'
                          ? 'Live Stream Link (optional)'
                          : editingItem.kind === 'post'
                          ? 'Poster Image URL (optional)'
                          : 'Schedule / Date & Time'}
                      </label>
                      <input
                        className="cb-input"
                        value={editingItem.sub}
                        onChange={(e) => setEditingItem((p) => ({ ...p, sub: e.target.value }))}
                        placeholder={
                          editingItem.kind === 'room' || editingItem.kind === 'post'
                            ? 'https://...'
                            : 'e.g. Saturday 8:00 PM or LIVE NOW'
                        }
                        required={editingItem.kind === 'match' || editingItem.kind === 'event'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
                        {editingItem.kind === 'match'
                          ? 'Live Stream Link (YouTube, Facebook Live, Twitch)'
                          : editingItem.kind === 'room'
                          ? 'Room Description'
                          : editingItem.kind === 'post'
                          ? 'Post Details'
                          : 'Event Description & Rules'}
                      </label>
                      {editingItem.kind === 'match' ? (
                        <input className="cb-input" type="url" value={editingItem.extra} onChange={(e) => setEditingItem((p) => ({ ...p, extra: e.target.value }))} placeholder="https://youtube.com/live/..." />
                      ) : (
                        <textarea
                          className="cb-textarea"
                          rows={5}
                          style={{ minHeight: '130px', resize: 'vertical' }}
                          value={editingItem.extra}
                          onChange={(e) => setEditingItem((p) => ({ ...p, extra: e.target.value }))}
                          placeholder="Write full description and details..."
                        />
                      )}
                    </div>
                  </>
                )}

                <button type="submit" className="btn btn-primary" style={{ marginTop: '0.25rem' }}>
                  <Check size={15} /> Save Changes
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
