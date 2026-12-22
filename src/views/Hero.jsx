import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Swords, PlusCircle, Users, Trophy, Flame, ArrowRight, Coins } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import { SUPPORTED_GAMES } from '../data/seedData';
import SpinningCoin from '../components/SpinningCoin';
import CreateBetModal from '../components/CreateBetModal';
import BetSlipModal from '../components/BetSlipModal';
import GameIcon from '../components/GameIcon';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const Hero = () => {
  const navigate = useNavigate();
  const { bets, requireAuth } = useEconomy();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeBet, setActiveBet] = useState(null);

  const totalPool = bets.reduce(
    (sum, b) => sum + b.options.reduce((s, o) => s + o.pool, 0),
    0
  );
  const totalBettors = bets.reduce((sum, b) => sum + b.participants, 0);
  const featuredBets = bets.slice(0, 3);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ paddingTop: '1rem' }}>
      {/* Two-Column Hero with 3D Spinning Coin */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          alignItems: 'center',
          gap: '2rem',
          minHeight: '58vh',
          padding: '1.5rem 0 2.5rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
          <motion.div
            variants={itemVariants}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              background: 'rgba(255, 107, 0, 0.14)',
              border: '1px solid rgba(255, 107, 0, 0.45)',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: '#EA580C',
              marginBottom: '1.25rem',
            }}
          >
            <span className="live-dot" />
            LIVE COMMUNITY BETTING ARENA
          </motion.div>

          <motion.h1
            variants={itemVariants}
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4.4rem)',
              lineHeight: 1.06,
              marginBottom: '1rem',
            }}
          >
            Pick Your Side. <br />
            <span className="text-gradient">Win The Pot.</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-text-muted"
            style={{
              fontSize: '1.1rem',
              maxWidth: '540px',
              lineHeight: 1.6,
              marginBottom: '2rem',
            }}
          >
            Back your favorite teams with Coin Battle coins, organize custom 1v1 or squad wagers,
            and climb the community leaderboard.
          </motion.p>

          <motion.div
            variants={itemVariants}
            style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}
          >
            <button
              className="btn btn-primary"
              style={{ padding: '0.9rem 1.8rem', fontSize: '0.98rem' }}
              onClick={() => navigate('/matchmaking')}
            >
              <Swords size={18} />
              Explore Bet Arena
            </button>

            <button
              className="btn btn-outline"
              style={{ padding: '0.9rem 1.6rem', fontSize: '0.98rem' }}
              onClick={() => requireAuth('organize a bet') && setShowCreateModal(true)}
            >
              <PlusCircle size={18} />
              Organize a Bet
            </button>

            <button
              className="btn btn-ghost"
              style={{ padding: '0.9rem 1.4rem', fontSize: '0.98rem' }}
              onClick={() => navigate('/community')}
            >
              <Users size={18} />
              Leaderboard
            </button>
          </motion.div>
        </div>

        {/* Right: 3D Embossed Spinning Coin */}
        <motion.div variants={itemVariants} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SpinningCoin />
          <span className="text-text-muted" style={{ fontSize: '0.78rem', marginTop: '-0.5rem' }}>
            Click coin to boost spin
          </span>
        </motion.div>
      </section>

      {/* Live Stats Strip */}
      <motion.div
        variants={itemVariants}
        style={{
          marginBottom: '3.25rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1.15rem',
        }}
      >
        <div
          className="glass-panel"
          style={{
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(255, 107, 0, 0.12)',
              border: '1px solid rgba(255, 107, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FF6B00',
              flexShrink: 0,
            }}
          >
            <Swords size={20} />
          </div>
          <div>
            <div className="text-text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Active Matches
            </div>
            <div className="font-mono text-cyan" style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.15 }}>
              {bets.length}
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(255, 200, 87, 0.12)',
              border: '1px solid rgba(255, 200, 87, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFC857',
              flexShrink: 0,
            }}
          >
            <Coins size={20} />
          </div>
          <div>
            <div className="text-text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Coins in Pools
            </div>
            <div className="font-mono text-gold" style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.15 }}>
              {totalPool.toLocaleString()}
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: '#282F42',
              border: '1px solid #323A4F',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#F1F5F9',
              flexShrink: 0,
            }}
          >
            <Users size={20} />
          </div>
          <div>
            <div className="text-text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Community Bettors
            </div>
            <div className="font-mono text-rose" style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.15 }}>
              {totalBettors.toLocaleString()}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Featured Live Matches (Dual-accent .match-card) */}
      <motion.section variants={itemVariants} style={{ marginBottom: '3.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Flame className="text-rose" size={22} />
            <h2 style={{ margin: 0, fontSize: '1.65rem' }}>Featured Matches</h2>
          </div>
          <button
            className="btn btn-ghost"
            onClick={() => navigate('/matchmaking')}
            style={{ fontSize: '0.85rem', padding: '0.55rem 1.1rem' }}
          >
            All Matches <ArrowRight size={15} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
          {featuredBets.map((bet) => {
            const gameMeta = SUPPORTED_GAMES.find((g) => g.id === bet.game) || SUPPORTED_GAMES[0];
            const pool = bet.options.reduce((s, o) => s + o.pool, 0);
            const pctA = pool > 0 ? Math.round((bet.options[0].pool / pool) * 100) : 50;

            return (
              <motion.div
                key={bet.id}
                whileHover={{ y: -5, rotateX: 2, rotateY: -2 }}
                className="glass-card-interactive match-card"
                style={{ padding: '1.25rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.95rem', overflow: 'hidden' }}
                onClick={() => setActiveBet(bet)}
              >
                {gameMeta.image && (
                  <div
                    style={{
                      margin: '-1.25rem -1.25rem 0.15rem',
                      height: '128px',
                      position: 'relative',
                      overflow: 'hidden',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <img
                      src={gameMeta.image}
                      alt={gameMeta.name}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.08) 0%, rgba(15, 23, 42, 0.55) 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.24rem 0.65rem',
                      borderRadius: '6px',
                      background: `${gameMeta.color}18`,
                      color: gameMeta.color,
                      border: `1px solid ${gameMeta.color}45`,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <GameIcon gameId={bet.game} size={20} />
                    {gameMeta.name}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: bet.status === 'live' ? 'var(--color-rose)' : 'var(--color-gold)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    {bet.status === 'live' && <span className="live-dot" />}
                    {bet.startsAt}
                  </span>
                </div>

                <h3 style={{ margin: 0, fontSize: '1.2rem', lineHeight: 1.3 }}>{bet.title}</h3>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    <span className="text-cyan">{bet.options[0].label} ({pctA}%)</span>
                    <span className="text-rose">{bet.options[1].label} ({100 - pctA}%)</span>
                  </div>
                  <div style={{ height: '7px', borderRadius: '999px', background: '#FFC857', overflow: 'hidden' }}>
                    <div style={{ width: `${pctA}%`, height: '100%', background: '#FF6B00' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '0.6rem', borderTop: '1px solid var(--color-border)' }}>
                  <span className="font-mono text-gold" style={{ fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Coins size={14} /> {pool.toLocaleString()} Pool
                  </span>
                  <span className="text-gold" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                    Pick Side →
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section variants={itemVariants}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1.25rem' }}>
          {[
            {
              icon: PlusCircle,
              color: 'var(--color-cyan)',
              title: '1. Organize Any Match',
              desc: 'Spin up a 1v1 wager lobby or community prediction pool in seconds with custom coin stakes.',
            },
            {
              icon: Users,
              color: 'var(--color-rose)',
              title: '2. Back Team A or B',
              desc: 'Pick your side with live pool odds, rally your squad, and debate picks in match threads.',
            },
            {
              icon: Trophy,
              color: 'var(--color-gold)',
              title: '3. Win & Climb Ranks',
              desc: 'Track every wager in your Dashboard and rise up the Coin Battle community leaderboard.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                whileHover={{ y: -4 }}
                className="glass-panel"
                style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: step.color,
                    marginBottom: '0.15rem',
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{step.title}</h3>
                <p className="text-text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      <AnimatePresence>
        {showCreateModal && <CreateBetModal onClose={() => setShowCreateModal(false)} />}
        {activeBet && <BetSlipModal bet={activeBet} onClose={() => setActiveBet(null)} />}
      </AnimatePresence>
    </motion.div>
  );
};

export default Hero;
