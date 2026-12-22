import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Heart, Send, Trophy, Flame, Crown, Sparkles } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import { LEADERBOARD_PLAYERS, SUPPORTED_GAMES } from '../data/seedData';
import GameIcon from '../components/GameIcon';

const Community = () => {
  const { communityFeed, addCommunityPost, toggleFeedLike, profile } = useEconomy();
  const [message, setMessage] = useState('');
  const [gameTag, setGameTag] = useState('all');

  const handlePost = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    addCommunityPost({ message, game: gameTag });
    setMessage('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-purple-bright)', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
          <Sparkles size={16} /> COMMUNITY LOUNGE & LEADERBOARD
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', margin: 0 }}>
          Connect with <span className="text-gradient">Coin Battlers</span>
        </h1>
        <p className="text-text-muted" style={{ marginTop: '0.35rem', fontSize: '0.95rem' }}>
          Share match predictions, recruit squadmates for wagers, and track top earners.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.75rem',
          alignItems: 'start',
        }}
      >
        {/* Left/Main Column: Community Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', gridColumn: 'span 1' }}>
          {/* Composer */}
          <form onSubmit={handlePost} className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF6B00, #FFC857)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                }}
              >
                {profile.name.slice(0, 2).toUpperCase()}
              </div>
              <span style={{ fontWeight: 600 }}>{profile.name}</span>
              <select
                className="cb-select"
                value={gameTag}
                onChange={(e) => setGameTag(e.target.value)}
                style={{ width: 'auto', marginLeft: 'auto', padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
              >
                {SUPPORTED_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <input
                className="cb-input"
                placeholder="Call out a match, share a pick, or look for a 5v5..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={!message.trim()}>
                <Send size={16} /> Post
              </button>
            </div>
          </form>

          {/* Feed List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <AnimatePresence initial={false}>
              {communityFeed.map((post) => {
                const gameMeta = SUPPORTED_GAMES.find((g) => g.id === post.game) || SUPPORTED_GAMES[0];
                return (
                  <motion.div
                    key={post.id}
                    layout
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-card-interactive"
                    style={{ padding: '1.25rem' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: 'rgba(255, 107, 0, 0.14)',
                            border: '1px solid rgba(255, 107, 0, 0.4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            color: 'var(--color-cyan)',
                          }}
                        >
                          {post.avatar}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <strong style={{ fontSize: '0.95rem' }}>{post.author}</strong>
                            <span
                              style={{
                                fontSize: '0.68rem',
                                padding: '0.12rem 0.45rem',
                                borderRadius: '999px',
                                background: 'rgba(255, 200, 87, 0.16)',
                                color: '#B45309',
                                fontWeight: 600,
                              }}
                            >
                              {post.badge}
                            </span>
                          </div>
                          <span className="text-text-muted" style={{ fontSize: '0.75rem' }}>{post.time}</span>
                        </div>
                      </div>

                      {post.game !== 'all' && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '0.22rem 0.6rem',
                            borderRadius: '999px',
                            background: `${gameMeta.color}18`,
                            color: gameMeta.color,
                            border: `1px solid ${gameMeta.color}40`,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                          }}
                        >
                          <GameIcon gameId={post.game} size={16} />
                          {gameMeta.short}
                        </span>
                      )}
                    </div>

                    <p style={{ color: 'var(--color-text)', lineHeight: 1.5, fontSize: '0.94rem', marginBottom: '0.85rem' }}>
                      {post.message}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <motion.button
                        whileTap={{ scale: 0.88 }}
                        onClick={() => toggleFeedLike(post.id)}
                        style={{
                          background: post.liked ? 'rgba(244, 63, 94, 0.14)' : 'rgba(255,255,255,0.04)',
                          border: `1px solid ${post.liked ? 'rgba(244, 63, 94, 0.45)' : 'var(--color-border)'}`,
                          color: post.liked ? 'var(--color-rose)' : 'var(--color-text-muted)',
                          borderRadius: '999px',
                          padding: '0.32rem 0.75rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <Heart size={14} fill={post.liked ? 'currentColor' : 'none'} />
                        {post.likes}
                      </motion.button>
                      <span className="text-text-muted" style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MessageSquare size={13} /> Community Lounge
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Leaderboard */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Trophy size={20} className="text-gold" /> Top Bettors
            </h3>
            <span className="text-text-muted" style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Flame size={14} className="text-rose" /> Season 1
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {LEADERBOARD_PLAYERS.map((player) => {
              const rankColor =
                player.rank === 1
                  ? 'var(--color-gold)'
                  : player.rank === 2
                  ? '#cbd5e1'
                  : player.rank === 3
                  ? '#d97706'
                  : 'var(--color-text-muted)';

              return (
                <motion.div
                  key={player.rank}
                  whileHover={{ x: 4 }}
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${player.rank === 1 ? 'rgba(251, 191, 36, 0.35)' : 'var(--color-border)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div
                      className="font-mono"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: rankColor,
                      }}
                    >
                      {player.rank === 1 ? <Crown size={15} /> : `#${player.rank}`}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{player.name}</div>
                      <div className="text-text-muted" style={{ fontSize: '0.76rem' }}>
                        {player.tier} • {player.wins} Wins ({player.winRate})
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-emerald" style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    +{player.profit.toLocaleString()}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Community;
