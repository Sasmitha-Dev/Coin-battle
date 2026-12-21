import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Swords, PlusCircle, Users, Trophy, Flame, ArrowRight, ShieldCheck, Coins } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import { SUPPORTED_GAMES } from '../data/seedData';
import CreateBetModal from '../components/CreateBetModal';
import BetSlipModal from '../components/BetSlipModal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const Hero = () => {
  const navigate = useNavigate();
  const { bets } = useEconomy();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeBet, setActiveBet] = useState(null);

  const totalPool = bets.reduce(
    (sum, b) => sum + b.options.reduce((s, o) => s + o.pool, 0),
    0
  );
  const totalBettors = bets.reduce((sum, b) => sum + b.participants, 0);
  const featuredBets = bets.slice(0, 3);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ paddingTop: '1.5rem' }}>
      {/* Hero Banner */}
      <section
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '2.5rem 1rem 3.5rem',
          position: 'relative',
        }}
      >
        <motion.div
          variants={itemVariants}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.55rem',
            padding: '0.4rem 1rem',
            borderRadius: '999px',
            background: 'rgba(0, 240, 255, 0.08)',
            border: '1px solid rgba(0, 240, 255, 0.32)',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--color-cyan)',
            marginBottom: '1.5rem',
          }}
        >
          <span className="live-dot" />
          LIVE COMMUNITY BETTING & WAGER ARENA
        </motion.div>

        <motion.h1
          variants={itemVariants}
          style={{
            fontSize: 'clamp(2.6rem, 6vw, 4.6rem)',
            lineHeight: 1.06,
            maxWidth: '900px',
            marginBottom: '1.25rem',
          }}
        >
          Organize Bets. <br />
          <span className="text-gradient">Unite the Gaming Community.</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-text-muted"
          style={{
            fontSize: 'clamp(1rem, 1.8vw, 1.2rem)',
            maxWidth: '660px',
            lineHeight: 1.6,
            marginBottom: '2.25rem',
          }}
        >
          Host custom 1v1 wagers, launch community prediction pools for esports matches,
          and climb the Coin Battle leaderboard with your squad.
        </motion.p>

        <motion.div
          variants={itemVariants}
          style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <button
            className="btn btn-primary"
            style={{ padding: '0.95rem 2rem', fontSize: '1rem' }}
            onClick={() => navigate('/matchmaking')}
          >
            <Swords size={19} />
            Explore Bet Arena
          </button>

          <button
            className="btn btn-outline"
            style={{ padding: '0.95rem 1.8rem', fontSize: '1rem' }}
            onClick={() => setShowCreateModal(true)}
          >
            <PlusCircle size={19} />
            Organize a Bet
          </button>

          <button
            className="btn btn-ghost"
            style={{ padding: '0.95rem 1.6rem', fontSize: '1rem' }}
            onClick={() => navigate('/community')}
          >
            <Users size={19} />
            Community Lounge
          </button>
        </motion.div>

        {/* Live Stats Strip */}
        <motion.div
          variants={itemVariants}
          className="glass-panel"
          style={{
            marginTop: '3rem',
            padding: '1.25rem 2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '1.5rem',
            width: '100%',
            maxWidth: '820px',
          }}
        >
          <div>
            <div className="text-text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Active Markets
            </div>
            <div className="font-mono text-cyan" style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.2rem' }}>
              {bets.length}
            </div>
          </div>
          <div>
            <div className="text-text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Coins in Pools
            </div>
            <div className="font-mono text-gold" style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.2rem' }}>
              {totalPool.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Community Bettors
            </div>
            <div className="font-mono text-purple" style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.2rem' }}>
              {totalBettors.toLocaleString()}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Featured Live Markets */}
      <motion.section variants={itemVariants} style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Flame className="text-rose" size={22} />
            <h2 style={{ margin: 0, fontSize: '1.6rem' }}>Trending Community Bets</h2>
          </div>
          <button
            className="btn btn-ghost"
            onClick={() => navigate('/matchmaking')}
            style={{ fontSize: '0.85rem', padding: '0.55rem 1rem' }}
          >
            View All Markets <ArrowRight size={15} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {featuredBets.map((bet) => {
            const gameMeta = SUPPORTED_GAMES.find((g) => g.id === bet.game) || SUPPORTED_GAMES[0];
            const pool = bet.options.reduce((s, o) => s + o.pool, 0);
            const pctA = pool > 0 ? Math.round((bet.options[0].pool / pool) * 100) : 50;

            return (
              <motion.div
                key={bet.id}
                whileHover={{ y: -6 }}
                className="glass-card-interactive"
                style={{ padding: '1.5rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '1rem' }}
                onClick={() => setActiveBet(bet)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      background: `${gameMeta.color}22`,
                      color: gameMeta.color,
                      border: `1px solid ${gameMeta.color}55`,
                    }}
                  >
                    {gameMeta.name}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: bet.status === 'live' ? 'var(--color-rose)' : 'var(--color-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    {bet.status === 'live' && <span className="live-dot" />}
                    {bet.startsAt}
                  </span>
                </div>

                <h3 style={{ margin: 0, fontSize: '1.12rem', lineHeight: 1.3 }}>{bet.title}</h3>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                    <span className="text-cyan">{bet.options[0].label} ({pctA}%)</span>
                    <span className="text-purple">{bet.options[1].label} ({100 - pctA}%)</span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(168,85,247,0.3)', overflow: 'hidden' }}>
                    <div style={{ width: `${pctA}%`, height: '100%', background: 'linear-gradient(90deg, #00f0ff, #38bdf8)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                  <span className="font-mono text-gold" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Coins size={14} /> {pool.toLocaleString()} Pool
                  </span>
                  <span className="text-cyan" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    Back a Side →
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section variants={itemVariants}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>Built for Competitive Communities</h2>
          <p className="text-text-muted">Everything you need to host, wager, and celebrate wins together.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
          {[
            {
              icon: PlusCircle,
              color: 'var(--color-cyan)',
              title: '1. Organize Any Match',
              desc: 'Spin up a 1v1 wager lobby or community prediction pool in seconds with custom coin stakes.',
            },
            {
              icon: Users,
              color: 'var(--color-purple-bright)',
              title: '2. Rally Your Squad',
              desc: 'Share picks, debate odds in match threads, and team up in Squads for bigger prize pools.',
            },
            {
              icon: Trophy,
              color: 'var(--color-gold)',
              title: '3. Win & Climb Ranks',
              desc: 'Track every wager in your Dashboard, settle outcomes, and rise up the community leaderboard.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                whileHover={{ y: -4 }}
                className="glass-panel"
                style={{ padding: '1.6rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: step.color,
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{step.title}</h3>
                <p className="text-text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <span className="text-text-muted" style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShieldCheck size={15} className="text-emerald" /> Powered by local escrow state — ready for Supabase Auth & Realtime sync.
          </span>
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
