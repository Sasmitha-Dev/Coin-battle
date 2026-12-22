import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useEconomy } from '../context/useEconomy';
import AnimatedCounter from './AnimatedCounter';
import {
  Coins,
  Menu,
  X,
  Home,
  LayoutDashboard,
  ShoppingCart,
  Swords,
  Users,
  MessageSquare,
  Gift,
  Shield,
  LogIn,
  LogOut,
  Bell,
  Tv,
  CheckCheck,
} from 'lucide-react';
import './Navigation.css';

const Navigation = () => {
  const {
    coinBalance,
    lastDelta,
    claimDailyBonus,
    canClaimDaily,
    profile,
    playerId,
    isLoggedIn,
    logoutUser,
    notifications,
    readNotificationIds,
    markAllNotificationsRead,
  } = useEconomy();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const myNotifications = notifications.filter(
    (n) => !n.targetPlayerId || n.targetPlayerId === playerId || n.targetPlayerName === profile.name
  );
  const unreadCount = myNotifications.filter((n) => !readNotificationIds.includes(n.id)).length;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { path: '/', name: 'Home', icon: Home },
    { path: '/matchmaking', name: 'Bet Arena', icon: Swords },
    { path: '/rooms', name: 'Game Rooms', icon: Tv },
    { path: '/community', name: 'Community', icon: MessageSquare },
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/team', name: 'Squads', icon: Users },
    { path: '/store', name: 'Store', icon: ShoppingCart },
    ...(profile.role === 'admin' ? [{ path: '/admin', name: 'Admin', icon: Shield }] : []),
  ];

  return (
    <header className={`glass-panel nav-header ${isScrolled ? 'scrolled' : ''}`}>
      <div
        className="nav-logo"
        onClick={() => navigate('/')}
        style={{ cursor: 'pointer' }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
      >
        <div className="logo-icon-wrap">
          <Coins className="text-gold" size={22} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span className="logo-text">COIN BATTLE</span>
          <span className="logo-sub">ARENA & COMMUNITY</span>
        </div>
      </div>

      <nav className="nav-menu-desktop">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              title={link.name}
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
              <Icon size={16} style={{ position: 'relative', zIndex: 1 }} />
              <span className="nav-link-text" style={{ position: 'relative', zIndex: 1 }}>
                {link.name}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="nav-actions">
        {/* Notification Bell */}
        <div style={{ position: 'relative', overflow: 'visible' }}>
          <button
            type="button"
            onClick={() => setIsNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="notif-bell-btn"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="notif-badge">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {isNotifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="glass-panel"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 0.6rem)',
                  right: 0,
                  width: 'min(340px, 88vw)',
                  maxHeight: '380px',
                  overflowY: 'auto',
                  padding: '1rem',
                  zIndex: 300,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <strong style={{ fontSize: '0.92rem' }}>Notifications ({myNotifications.length})</strong>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-cyan)',
                        fontSize: '0.76rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <CheckCheck size={14} /> Mark all read
                    </button>
                  )}
                </div>

                {myNotifications.length === 0 ? (
                  <p className="text-text-muted" style={{ fontSize: '0.82rem' }}>No notifications yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {myNotifications.slice(0, 12).map((n) => {
                      const isUnread = !readNotificationIds.includes(n.id);
                      const isPrivate = n.type === 'private';
                      return (
                        <div
                          key={n.id}
                          style={{
                            padding: '0.65rem 0.75rem',
                            borderRadius: '8px',
                            background: isUnread ? 'rgba(34, 211, 238, 0.08)' : 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--color-border)',
                            borderLeft: `3px solid ${isPrivate ? 'var(--color-rose)' : 'var(--color-gold)'}`,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                            <strong style={{ fontSize: '0.82rem' }}>{n.title}</strong>
                            <span
                              style={{
                                fontSize: '0.65rem',
                                textTransform: 'uppercase',
                                padding: '0.1rem 0.4rem',
                                borderRadius: '4px',
                                background: isPrivate ? 'rgba(251, 59, 127, 0.2)' : 'rgba(251, 191, 36, 0.2)',
                                color: isPrivate ? 'var(--color-rose)' : 'var(--color-gold)',
                                fontWeight: 700,
                              }}
                            >
                              {isPrivate ? 'Private' : 'Notice'}
                            </span>
                          </div>
                          <div className="text-text-muted" style={{ fontSize: '0.78rem', lineHeight: 1.4 }}>{n.message}</div>
                          <div className="text-text-muted" style={{ fontSize: '0.68rem', marginTop: '0.25rem' }}>
                            From {n.sender} • {n.time}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={claimDailyBonus}
          className={`daily-btn ${canClaimDaily ? 'available' : 'claimed'}`}
          title={canClaimDaily ? 'Claim +80 Free Welcome Cron Coins (Once per account)' : 'Welcome Bonus Claimed'}
        >
          <Gift size={15} />
          <span className="daily-btn-text">{canClaimDaily ? 'Free +80' : 'Claimed'}</span>
          {canClaimDaily && <span className="daily-dot" />}
        </motion.button>

        <div
          className="balance-badge"
          onClick={() => navigate('/store')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/store')}
          title="Open Coin Store"
        >
          <Coins className="text-gold" size={18} />
          <span className="balance-text font-mono">
            <AnimatedCounter value={coinBalance} />
          </span>

          <AnimatePresence>
            {lastDelta && (
              <motion.span
                key={lastDelta.key}
                initial={{ opacity: 0, y: 8, scale: 0.85 }}
                animate={{ opacity: 1, y: -22, scale: 1 }}
                exit={{ opacity: 0, y: -36 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className={`delta-float font-mono ${lastDelta.amount >= 0 ? 'pos' : 'neg'}`}
              >
                {lastDelta.amount >= 0 ? `+${lastDelta.amount}` : lastDelta.amount}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {isLoggedIn ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <div
              onClick={() => navigate('/dashboard')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/dashboard')}
              title={`Signed in as ${profile.name}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.25rem 0.65rem 0.25rem 0.25rem',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--color-border)',
                cursor: 'pointer',
              }}
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'rgba(251, 191, 36, 0.2)',
                    color: 'var(--color-gold)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="daily-btn-text" style={{ fontSize: '0.8rem', fontWeight: 600, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.name}
              </span>
            </div>

            <button
              className="btn btn-ghost nav-auth-btn"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.78rem' }}
              onClick={logoutUser}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary nav-auth-btn"
            style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
            onClick={() => navigate('/login')}
          >
            <LogIn size={15} />
            <span className="daily-btn-text">Login</span>
          </button>
        )}

        <button
          className="mobile-toggle"
          onClick={() => setIsMenuOpen((v) => !v)}
          aria-label="Toggle Menu"
        >
          {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="nav-menu-mobile glass-panel"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) => `nav-mobile-link ${isActive ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Icon size={18} />
                  <span>{link.name}</span>
                </NavLink>
              );
            })}
            <NavLink
              to="/login"
              className="nav-mobile-link"
              onClick={() => setIsMenuOpen(false)}
            >
              <LogIn size={18} />
              <span>{isLoggedIn ? 'Switch Account' : 'Login / Sign Up'}</span>
            </NavLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navigation;
