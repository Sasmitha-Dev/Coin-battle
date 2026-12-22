import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, PlusCircle, Users, MessageSquare, Coins, Swords, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEconomy } from '../context/useEconomy';
import { SUPPORTED_GAMES } from '../data/seedData';
import CreateBetModal from '../components/CreateBetModal';
import BetSlipModal from '../components/BetSlipModal';
import GameIcon from '../components/GameIcon';

const Matchmaking = () => {
  const { bets, requireAuth } = useEconomy();
  const navigate = useNavigate();

  const [selectedGame, setSelectedGame] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeBet, setActiveBet] = useState(null);

  const filteredBets = useMemo(() => {
    return bets.filter((bet) => {
      const matchesGame = selectedGame === 'all' || bet.game === selectedGame;
      const matchesStatus = statusFilter === 'all' || bet.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        bet.title.toLowerCase().includes(q) ||
        bet.creator.toLowerCase().includes(q) ||
        bet.options.some((o) => o.label.toLowerCase().includes(q));
      return matchesGame && matchesStatus && matchesSearch;
    });
  }, [bets, selectedGame, statusFilter, searchQuery]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-cyan)', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <Swords size={16} /> COMMUNITY BETTING ARENA
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', margin: 0 }}>
            Live Pools & <span className="text-gradient">Open Wagers</span>
          </h1>
          <p className="text-text-muted" style={{ marginTop: '0.35rem', fontSize: '0.95rem' }}>
            Pick a side, check live community odds, or organize your own match bet.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline"
            onClick={() => navigate('/results', { state: { match: { name: 'Quick Arena Duel', prize: 200 } } })}
          >
            <Zap size={16} /> Quick Duel Demo
          </button>
          <button className="btn btn-primary" onClick={() => requireAuth('organize a bet') && setShowCreateModal(true)}>
            <PlusCircle size={17} /> Organize Bet
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '400px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              className="cb-input"
              placeholder="Search teams, games, or organizers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'live', label: 'Live Now' },
              { id: 'open', label: 'Open Wagers' },
              { id: 'upcoming', label: 'Upcoming' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className="btn"
                style={{
                  padding: '0.45rem 0.9rem',
                  fontSize: '0.82rem',
                  borderRadius: '999px',
                  background: statusFilter === st.id ? 'rgba(255, 107, 0, 0.16)' : 'var(--color-bg)',
                  border: `1px solid ${statusFilter === st.id ? 'var(--color-orange)' : 'var(--color-border)'}`,
                  color: statusFilter === st.id ? '#FF8533' : 'var(--color-text-muted)',
                }}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Game Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.2rem' }}>
          {SUPPORTED_GAMES.map((g) => {
            const active = selectedGame === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGame(g.id)}
                style={{
                  position: 'relative',
                  padding: '0.45rem 0.95rem',
                  borderRadius: '999px',
                  border: `1px solid ${active ? g.color : 'var(--color-border)'}`,
                  background: active ? `${g.color}18` : 'transparent',
                  color: active ? 'var(--color-text)' : 'var(--color-text-muted)',
                  fontFamily: 'var(--font-main)',
                  fontSize: '0.82rem',
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <GameIcon gameId={g.id} size={18} />
                {g.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bets Grid */}
      {filteredBets.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>No matching bets found</h3>
          <p className="text-text-muted" style={{ marginBottom: '1.5rem' }}>
            Try clearing your filters or organize a brand-new bet for the community!
          </p>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <PlusCircle size={17} /> Create New Bet
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '1.35rem' }}>
          <AnimatePresence mode="popLayout">
            {filteredBets.map((bet, index) => {
              const gameMeta = SUPPORTED_GAMES.find((g) => g.id === bet.game) || SUPPORTED_GAMES[0];
              const totalPool = bet.options.reduce((s, o) => s + o.pool, 0);
              const optA = bet.options[0];
              const optB = bet.options[1];
              const pctA = totalPool > 0 ? Math.round((optA.pool / totalPool) * 100) : 50;
              const pctB = 100 - pctA;

              return (
                <motion.div
                  key={bet.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.25) }}
                  whileHover={{ y: -5, rotateX: 2, rotateY: -2 }}
                  className="glass-card-interactive match-card"
                  onClick={() => setActiveBet(bet)}
                  style={{
                    padding: '1.25rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.95rem',
                    overflow: 'hidden',
                  }}
                >
                  {gameMeta.image && (
                    <div
                      style={{
                        margin: '-1.25rem -1.25rem 0.15rem',
                        height: '124px',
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
                          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.08) 0%, rgba(15, 23, 42, 0.5) 100%)',
                          pointerEvents: 'none',
                        }}
                      />
                    </div>
                  )}

                  {/* Top Badges */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.24rem 0.65rem',
                          borderRadius: '999px',
                          background: `${gameMeta.color}18`,
                          color: gameMeta.color,
                          border: `1px solid ${gameMeta.color}45`,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <GameIcon gameId={bet.game} size={18} />
                        {gameMeta.short}
                      </span>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          padding: '0.2rem 0.55rem',
                          borderRadius: '999px',
                          background: 'rgba(255,255,255,0.05)',
                          color: 'var(--color-text-muted)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {bet.type === 'wager' ? 'Wager' : 'Pool'}
                      </span>
                    </div>

                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        color: bet.status === 'live' ? 'var(--color-rose)' : 'var(--color-cyan)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      {bet.status === 'live' && <span className="live-dot" />}
                      {bet.startsAt}
                    </span>
                  </div>

                  {/* Title & Host */}
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.14rem', lineHeight: 1.3 }}>{bet.title}</h3>
                    <div className="text-text-muted" style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      Hosted by <strong style={{ color: '#e2e8f0' }}>{bet.creator}</strong> • Min {bet.minBet} Coins
                    </div>
                  </div>

                  {/* Sides & Animated Pool Bar */}
                  <div
                    style={{
                      background: 'rgba(9, 11, 18, 0.55)',
                      padding: '0.85rem',
                      borderRadius: '10px',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                      <span className="text-cyan">{optA.label}</span>
                      <span className="text-rose">{optB.label}</span>
                    </div>
                    <div style={{ height: '7px', borderRadius: '999px', background: 'var(--color-rose)', overflow: 'hidden', marginBottom: '0.4rem' }}>
                      <div style={{ width: `${pctA}%`, height: '100%', background: 'var(--color-cyan)' }} />
                    </div>
                    <div className="font-mono text-text-muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                      <span>{pctA}% ({optA.pool.toLocaleString()})</span>
                      <span>{pctB}% ({optB.pool.toLocaleString()})</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 'auto',
                      paddingTop: '0.5rem',
                      borderTop: '1px solid var(--color-border)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Users size={14} /> {bet.participants}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MessageSquare size={14} /> {bet.comments.length}
                      </span>
                    </div>

                    <span className="font-mono text-gold" style={{ fontSize: '0.86rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Coins size={14} /> {totalPool.toLocaleString()}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showCreateModal && <CreateBetModal onClose={() => setShowCreateModal(false)} />}
        {activeBet && <BetSlipModal bet={activeBet} onClose={() => setActiveBet(null)} />}
      </AnimatePresence>
    </motion.div>
  );
};

export default Matchmaking;
