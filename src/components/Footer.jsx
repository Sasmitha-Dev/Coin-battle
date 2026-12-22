import React from 'react';
import { Link } from 'react-router-dom';
import { Coins, Swords, ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        background: '#202534',
        borderTop: '1px solid #323A4F',
        padding: '2.25rem clamp(1rem, 4vw, 5%)',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
          gap: '1.75rem',
          alignItems: 'start',
        }}
      >
        {/* Brand */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.65rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(255, 107, 0, 0.14)',
                border: '1px solid rgba(255, 107, 0, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Coins size={17} style={{ color: '#FF6B00' }} />
            </div>
            <span
              style={{
                fontFamily: 'var(--font-orbitron)',
                fontWeight: 700,
                fontSize: '1.05rem',
                letterSpacing: '0.05em',
                color: '#F1F5F9',
              }}
            >
              COIN BATTLE
            </span>
          </div>
          <p className="text-text-muted" style={{ fontSize: '0.85rem', lineHeight: 1.55, maxWidth: '300px' }}>
            Competitive esports wagering and community prediction pools. Pick your side, back your squad, win the pot.
          </p>
        </div>

        {/* Navigation Links */}
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.88rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#FBBF24',
              marginBottom: '0.7rem',
            }}
          >
            Arena
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.86rem' }}>
            <Link to="/matchmaking" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Bet Arena
            </Link>
            <Link to="/rooms" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Game Rooms
            </Link>
            <Link to="/community" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Community & Leaderboard
            </Link>
            <Link to="/team" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Squad Management
            </Link>
          </div>
        </div>

        {/* Account & Store */}
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.88rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#FBBF24',
              marginBottom: '0.7rem',
            }}
          >
            Account
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.86rem' }}>
            <Link to="/dashboard" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Player Dashboard
            </Link>
            <Link to="/store" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Coin Store
            </Link>
            <Link to="/login" className="text-text-muted" style={{ textDecoration: 'none' }}>
              Sign In / Register
            </Link>
          </div>
        </div>

        {/* Status */}
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.88rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#FBBF24',
              marginBottom: '0.7rem',
            }}
          >
            Fair Play
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }} className="text-text-muted">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <ShieldCheck size={15} style={{ color: '#FF6B00' }} /> Escrow-protected pools
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Swords size={15} style={{ color: '#FFC857' }} /> Admin-verified payouts
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: '1280px',
          margin: '1.75rem auto 0',
          paddingTop: '1.25rem',
          borderTop: '1px solid #323A4F',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontSize: '0.8rem',
          color: '#94A3B8',
        }}
      >
        <span>© {new Date().getFullYear()} Coin Battle Esports Arena. All rights reserved.</span>
        <span>Built for competitive gaming communities.</span>
      </div>
    </footer>
  );
};

export default Footer;
