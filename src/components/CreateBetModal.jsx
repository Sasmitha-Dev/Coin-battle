import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, PlusCircle, Swords, Users, Coins, AlertTriangle } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import GameIcon from './GameIcon';

const CreateBetModal = ({ onClose }) => {
  const { createBet, coinBalance, games, profile, requestConfirm } = useEconomy();
  const insufficientForCreate = profile.role !== 'admin' && coinBalance < 100;
  const [title, setTitle] = useState('');
  const [game, setGame] = useState('valorant');
  const [type, setType] = useState('pool');
  const [sideA, setSideA] = useState('');
  const [sideB, setSideB] = useState('');
  const [minBet, setMinBet] = useState(100);
  const [maxBet, setMaxBet] = useState(1500);
  const [startsAt, setStartsAt] = useState('Starts in 15m');
  const [description, setDescription] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [initialStake, setInitialStake] = useState(0);

  const selectableGames = games.filter((g) => g.id !== 'all');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !sideA.trim() || !sideB.trim()) return;
    requestConfirm({
      message: `Publish "${title.trim()}" (${sideA.trim()} vs ${sideB.trim()}) with minimum bet ${minBet} Cron Coins?`,
      onConfirm: () => {
        const created = createBet({
          title,
          game,
          type,
          sideA,
          sideB,
          minBet,
          maxBet,
          startsAt,
          description,
          liveUrl,
          initialStake: Number(initialStake) || 0,
        });
        if (created) {
          onClose();
        }
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(4, 6, 12, 0.82)',
        backdropFilter: 'blur(8px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <motion.div
        initial={{ scale: 0.92, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 24, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel modal-card"
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          border: '1px solid var(--color-border-bright)',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: '1.2rem',
            right: '1.2rem',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--color-border)',
            borderRadius: '8px',
            color: 'var(--color-text-muted)',
            cursor: 'pointer',
            padding: '0.35rem',
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div
            style={{
              padding: '0.6rem',
              borderRadius: '12px',
              background: 'rgba(255, 107, 0, 0.14)',
              color: '#FF6B00',
            }}
          >
            <PlusCircle size={22} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.35rem' }}>Organize a Community Bet</h3>
            <p className="text-text-muted" style={{ fontSize: '0.85rem' }}>
              Launch a prediction pool or head-to-head wager for the community.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Bet Type Switcher */}
          <div className="grid-2-responsive" style={{ gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setType('pool')}
              className="glass-panel"
              style={{
                padding: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                borderColor: type === 'pool' ? 'var(--color-orange)' : 'var(--color-border)',
                background: type === 'pool' ? 'rgba(255, 107, 0, 0.14)' : 'transparent',
                color: type === 'pool' ? 'var(--color-text)' : 'var(--color-text-muted)',
                fontWeight: 600,
              }}
            >
              <Users size={16} className={type === 'pool' ? 'text-cyan' : ''} />
              Prediction Pool
            </button>
            <button
              type="button"
              onClick={() => setType('wager')}
              className="glass-panel"
              style={{
                padding: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                borderColor: type === 'wager' ? 'var(--color-gold)' : 'var(--color-border)',
                background: type === 'wager' ? 'rgba(255, 200, 87, 0.14)' : 'transparent',
                color: type === 'wager' ? 'var(--color-text)' : 'var(--color-text-muted)',
                fontWeight: 600,
              }}
            >
              <Swords size={16} className={type === 'wager' ? 'text-purple' : ''} />
              1v1 / Squad Wager
            </button>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
              Match / Event Title
            </label>
            <input
              className="cb-input"
              placeholder="e.g. Valorant Ascent 5v5 — Community Showmatch"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid-2-responsive" style={{ gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                <GameIcon gameId={game} size={18} />
                Game Title
              </label>
              <select className="cb-select" value={game} onChange={(e) => setGame(e.target.value)}>
                {selectableGames.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                Schedule / Status
              </label>
              <input
                className="cb-input"
                placeholder="e.g. LIVE NOW or Starts in 20m"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2-responsive" style={{ gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                Side A (Team / Player 1)
              </label>
              <input
                className="cb-input"
                placeholder="e.g. Team Alpha"
                value={sideA}
                onChange={(e) => setSideA(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                Side B (Team / Player 2)
              </label>
              <input
                className="cb-input"
                placeholder="e.g. Team Omega"
                value={sideB}
                onChange={(e) => setSideB(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-3-responsive" style={{ gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                Min Bet
              </label>
              <input
                type="number"
                min={100}
                className="cb-input font-mono"
                value={minBet}
                onChange={(e) => setMinBet(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                Max Bet
              </label>
              <input
                type="number"
                min={25}
                className="cb-input font-mono"
                value={maxBet}
                onChange={(e) => setMaxBet(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-gold)', marginBottom: '0.35rem' }}>
                Seed Side A (Coins)
              </label>
              <input
                type="number"
                min={0}
                max={coinBalance}
                className="cb-input font-mono"
                value={initialStake}
                onChange={(e) => setInitialStake(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
              Live Stream Link (YouTube Live, Facebook Live, Twitch — Optional)
            </label>
            <input
              type="url"
              className="cb-input"
              placeholder="https://youtube.com/live/... or https://facebook.com/..."
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
              Rules / Match Details
            </label>
            <textarea
              className="cb-textarea"
              rows={2}
              placeholder="Best of 3, server region, stream link, or settlement rules..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Minimum 100 Cron Coins Rule Notice */}
          <div
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: '8px',
              background: insufficientForCreate || Number(minBet) < 100 ? 'rgba(251, 59, 127, 0.12)' : 'rgba(251, 191, 36, 0.1)',
              border: `1px solid ${insufficientForCreate || Number(minBet) < 100 ? 'rgba(251, 59, 127, 0.45)' : 'rgba(251, 191, 36, 0.35)'}`,
              fontSize: '0.82rem',
              color: insufficientForCreate || Number(minBet) < 100 ? 'var(--color-rose)' : 'var(--color-gold)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>
              Minimum bet is <strong>100 Cron Coins</strong> (and you must have at least <strong>100 Cron Coins</strong> in your wallet to create a bet).
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', gap: '1rem' }}>
            <span className="text-text-muted" style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Coins size={15} className="text-gold" /> Balance: <strong className="font-mono text-gold">{coinBalance.toLocaleString()}</strong>
            </span>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={insufficientForCreate || Number(minBet) < 100}>
                Publish Bet
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default CreateBetModal;
