import React, { useState } from 'react';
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
} from 'lucide-react';
import './Navigation.css';

const Navigation = () => {
  const { coinBalance, lastDelta, claimDailyBonus, canClaimDaily } = useEconomy();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { path: '/', name: 'Home', icon: Home },
    { path: '/matchmaking', name: 'Bet Arena', icon: Swords },
    { path: '/community', name: 'Community', icon: MessageSquare },
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/team', name: 'Squads', icon: Users },
    { path: '/store', name: 'Store', icon: ShoppingCart },
  ];

  return (
    <header className="glass-panel nav-header">
      <div
        className="nav-logo"
        onClick={() => navigate('/')}
        style={{ cursor: 'pointer' }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
      >
        <div className="logo-icon-wrap">
          <Coins className="text-cyan" size={24} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span className="text-gradient logo-text">COIN BATTLE</span>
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
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
              <Icon size={17} style={{ position: 'relative', zIndex: 1 }} />
              <span className="nav-link-text" style={{ position: 'relative', zIndex: 1 }}>
                {link.name}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="nav-actions">
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={claimDailyBonus}
          className={`daily-btn ${canClaimDaily ? 'available' : 'claimed'}`}
          title={canClaimDaily ? 'Claim +250 Daily Free Coins' : 'Daily Drop Claimed'}
        >
          <Gift size={15} />
          <span className="daily-btn-text">{canClaimDaily ? 'Free +250' : 'Claimed'}</span>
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
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navigation;
