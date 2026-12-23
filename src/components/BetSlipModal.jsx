import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Coins, MessageSquare, Send, Flame, ShieldCheck, Users, Tv, Eye, EyeOff, Trash2, Edit3, Clock, Ban, Check } from 'lucide-react';
import { SUPPORTED_GAMES } from '../data/seedData';
import { useEconomy } from '../context/useEconomy';
import GameIcon from './GameIcon';

const BetSlipModal = ({ bet, onClose }) => {
  const {
    coinBalance,
    placeBet,
    addBetComment,
    moderateBetComment,
    updateBet,
    postponeBet,
    adminCancelBet,
    deleteBet,
    isEntityHost,
    canManageEntity,
    addEntityManager,
    removeEntityManager,
    bets,
    requestConfirm,
  } = useEconomy();
  // Always read latest version of this bet from context so comments & pools update live
  const liveBet = bets.find((b) => b.id === bet.id) || bet;
  const isHost = isEntityHost(liveBet);
  const canModerate = canManageEntity(liveBet);
  const visibleComments = liveBet.comments.filter((c) => canModerate || !c.isHidden);

  const [isEditingBet, setIsEditingBet] = useState(false);
  const [draftTitle, setDraftTitle] = useState(liveBet.title);
  const [draftStartsAt, setDraftStartsAt] = useState(liveBet.startsAt);
  const [draftLiveUrl, setDraftLiveUrl] = useState(liveBet.liveUrl || '');
  const [managerInput, setManagerInput] = useState('');

  const [selectedOptionId, setSelectedOptionId] = useState(liveBet.options[0]?.id || 'opt-a');
  const effectiveMin = Math.max(100, liveBet.minBet || 100);
  const [stake, setStake] = useState(Math.min(effectiveMin, liveBet.maxBet));
  const [commentText, setCommentText] = useState('');

  const gameMeta = SUPPORTED_GAMES.find((g) => g.id === liveBet.game) || SUPPORTED_GAMES[0];
  const totalPool = liveBet.options.reduce((sum, o) => sum + o.pool, 0);
  const optA = liveBet.options[0];
  const optB = liveBet.options[1];
  const pctA = totalPool > 0 ? Math.round((optA.pool / totalPool) * 100) : 50;
  const pctB = 100 - pctA;

  const selectedOpt = liveBet.options.find((o) => o.id === selectedOptionId) || optA;
  const numericStake = Math.max(0, Number(stake) || 0);
  const poolAfter = totalPool + numericStake;
  const optAfter = selectedOpt.pool + numericStake;
  const multiplier = optAfter > 0 ? Math.max(1.15, Number(((poolAfter * 0.95) / optAfter).toFixed(2))) : 1.9;
  const estimatedPayout = Math.round(numericStake * multiplier);

  const handleConfirmBet = () => {
    requestConfirm({
      message: `Place ${numericStake.toLocaleString()} Cron Coins on "${selectedOpt.label}" in "${liveBet.title}"?`,
      onConfirm: () => {
        const ok = placeBet({
          betId: liveBet.id,
          optionId: selectedOptionId,
          stake: numericStake,
        });
        if (ok) {
          onClose();
        }
      },
    });
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addBetComment(liveBet.id, commentText);
    setCommentText('');
  };

  const quickAmounts = [100, 250, 500, 1000];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(8px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <motion.div
        initial={{ scale: 0.92, y: 26, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 26, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel modal-card"
        style={{
          width: '100%',
          maxWidth: '620px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          border: '1px solid var(--color-border-bright)',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close bet slip"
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

        {/* Game Banner Picture */}
        {gameMeta.image && (
          <div
            style={{
              height: '132px',
              borderRadius: '10px',
              overflow: 'hidden',
              marginBottom: '1rem',
              border: '1px solid var(--color-border)',
              position: 'relative',
            }}
          >
            <img
              src={gameMeta.image}
              alt={gameMeta.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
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
              gap: '0.38rem',
            }}
          >
            <GameIcon gameId={liveBet.game} size={18} />
            {gameMeta.name}
          </span>
          <span className="text-text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Users size={14} /> {liveBet.participants} Bettors • Hosted by <strong style={{ color: '#fff' }}>{liveBet.creator}</strong>
          </span>
        </div>

        <h3 style={{ fontSize: '1.45rem', marginBottom: '0.4rem', paddingRight: '2rem' }}>{liveBet.title}</h3>
        <p className="text-text-muted" style={{ fontSize: '0.88rem', marginBottom: '0.9rem' }}>
          {liveBet.description}
        </p>

        {/* Hoster / Assigned Manager Match Controls (Edit, Postpone, Cancel, Delete) */}
        {canModerate && (
          <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
            {isEditingBet ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input className="cb-input" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="Match Title" />
                <input className="cb-input" value={draftStartsAt} onChange={(e) => setDraftStartsAt(e.target.value)} placeholder="Schedule" />
                <input className="cb-input" type="url" value={draftLiveUrl} onChange={(e) => setDraftLiveUrl(e.target.value)} placeholder="Live Stream URL" />
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-ghost" style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }} onClick={() => setIsEditingBet(false)}>Cancel</button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
                    onClick={() => {
                      updateBet(liveBet.id, { title: draftTitle, startsAt: draftStartsAt, liveUrl: draftLiveUrl });
                      setIsEditingBet(false);
                    }}
                  >
                    <Check size={13} /> Save
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="text-text-muted" style={{ fontSize: '0.74rem', fontWeight: 700, marginRight: 'auto' }}>
                    {isHost ? 'HOST CONTROLS:' : 'MANAGER CONTROLS:'}
                  </span>
                  <button type="button" className="btn btn-ghost" style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem' }} onClick={() => setIsEditingBet(true)}>
                    <Edit3 size={13} /> Edit
                  </button>
                  <button type="button" className="btn btn-ghost" style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem', color: 'var(--color-gold)' }} onClick={() => requestConfirm({ message: `Postpone "${liveBet.title}" and notify users?`, onConfirm: () => postponeBet(liveBet.id, 'Postponed — New Time TBA') })}>
                    <Clock size={13} /> Postpone
                  </button>
                  <button type="button" className="btn btn-ghost" style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Cancel "${liveBet.title}" and refund active stakes?`, onConfirm: () => adminCancelBet(liveBet.id) })}>
                    <Ban size={13} /> Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem', color: 'var(--color-rose)' }}
                    onClick={() =>
                      requestConfirm({
                        tone: 'danger',
                        message: `Permanently delete "${liveBet.title}"?`,
                        onConfirm: () => {
                          deleteBet(liveBet.id);
                          onClose();
                        },
                      })
                    }
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>

                {isHost && (
                  <div style={{ paddingTop: '0.55rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        className="cb-input"
                        style={{ flex: 1, minWidth: '180px', padding: '0.38rem 0.65rem', fontSize: '0.78rem' }}
                        value={managerInput}
                        onChange={(e) => setManagerInput(e.target.value)}
                        placeholder="Add manager by User ID, Referral ID (CB-...), or username"
                      />
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '0.36rem 0.7rem', fontSize: '0.76rem' }}
                        onClick={() => {
                          if (!managerInput.trim()) return;
                          requestConfirm({
                            message: `Allow "${managerInput.trim()}" to manage and edit "${liveBet.title}"?`,
                            onConfirm: () => {
                              if (addEntityManager('bet', liveBet.id, managerInput)) {
                                setManagerInput('');
                              }
                            },
                          });
                        }}
                      >
                        <Users size={13} /> Add Manager
                      </button>
                    </div>
                    {Array.isArray(liveBet.managers) && liveBet.managers.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="text-text-muted" style={{ fontSize: '0.72rem' }}>Managers:</span>
                        {liveBet.managers.map((mgr) => (
                          <span key={mgr} className="badge badge-neutral" style={{ fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            {mgr}
                            <button
                              type="button"
                              aria-label={`Remove manager ${mgr}`}
                              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'inline-flex' }}
                              onClick={() =>
                                requestConfirm({
                                  tone: 'danger',
                                  message: `Remove manager "${mgr}" from "${liveBet.title}"?`,
                                  onConfirm: () => removeEntityManager('bet', liveBet.id, mgr),
                                })
                              }
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {liveBet.liveUrl && (
          <a
            href={liveBet.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
            style={{
              width: '100%',
              marginBottom: '1.1rem',
              borderColor: 'var(--color-rose)',
              color: 'var(--color-rose)',
              background: 'rgba(251, 59, 127, 0.08)',
            }}
          >
            <Tv size={17} /> Watch Live Stream ({liveBet.liveUrl.includes('youtube') || liveBet.liveUrl.includes('youtu.be') ? 'YouTube Live' : liveBet.liveUrl.includes('facebook') ? 'Facebook Live' : 'External Stream'})
          </a>
        )}

        {/* Pool Split Progress Bar */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
            <span className="text-cyan font-mono">{optA.label} ({pctA}%)</span>
            <span className="text-text-muted font-mono">Total Pool: {totalPool.toLocaleString()} Coins</span>
            <span className="text-purple font-mono">{optB.label} ({pctB}%)</span>
          </div>
          <div style={{ height: '8px', borderRadius: '999px', background: 'rgba(251, 191, 36, 0.35)', overflow: 'hidden', display: 'flex' }}>
            <motion.div
              initial={{ width: '50%' }}
              animate={{ width: `${pctA}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={{ height: '100%', background: '#FF6B00' }}
            />
          </div>
        </div>

        {/* Pick Side */}
        <div className="grid-2-responsive" style={{ marginBottom: '1.25rem' }}>
          {liveBet.options.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const accent = idx === 0 ? 'var(--color-cyan)' : 'var(--color-purple-bright)';
            const optMult = opt.pool > 0 && totalPool > 0 ? Math.max(1.15, ((totalPool * 0.95) / opt.pool)).toFixed(2) : '1.90';
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedOptionId(opt.id)}
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  background: isSelected ? (idx === 0 ? 'rgba(255, 107, 0, 0.14)' : 'rgba(251, 191, 36, 0.14)') : 'var(--color-bg)',
                  border: `2px solid ${isSelected ? accent : 'var(--color-border)'}`,
                  boxShadow: isSelected ? `0 8px 20px -6px ${idx === 0 ? 'rgba(255, 107, 0, 0.3)' : 'rgba(251, 191, 36, 0.3)'}` : 'none',
                  color: 'var(--color-text)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.02rem' }}>{opt.label}</span>
                  <span className="font-mono" style={{ fontSize: '0.85rem', color: accent, fontWeight: 700 }}>
                    {optMult}x
                  </span>
                </div>
                <div className="text-text-muted font-mono" style={{ fontSize: '0.78rem' }}>
                  {opt.pool.toLocaleString()} Coins • {opt.backers} backers
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Stake Controls */}
        <div
          style={{
            background: 'rgba(9, 11, 18, 0.7)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '1rem',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              Wager Amount (Min {effectiveMin} • Max {liveBet.maxBet} Cron Coins)
            </span>
            <span className="font-mono text-gold" style={{ fontSize: '0.85rem' }}>
              Wallet: {coinBalance.toLocaleString()} Cron
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="number"
              min={effectiveMin}
              max={Math.min(liveBet.maxBet, coinBalance)}
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              className="cb-input font-mono"
              style={{ flex: '1 1 130px', fontSize: '1.1rem', fontWeight: 700 }}
            />
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                type="button"
                className="btn btn-ghost font-mono"
                style={{ padding: '0.55rem 0.75rem', fontSize: '0.82rem' }}
                onClick={() => setStake(amt)}
              >
                +{amt}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-outline font-mono"
              style={{ padding: '0.55rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setStake(Math.min(liveBet.maxBet, coinBalance))}
            >
              MAX
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Estimated Payout ({multiplier}x)</div>
              <div className="font-mono text-emerald" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                +{estimatedPayout.toLocaleString()} Cron Coins
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmBet}
              disabled={numericStake < effectiveMin || numericStake > liveBet.maxBet || numericStake > coinBalance}
            >
              <Coins size={17} /> Place Bet
            </button>
          </div>
        </div>

        {/* Community Discussion on this Bet */}
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 600 }}>
            <MessageSquare size={16} className="text-cyan" />
            Community Hype & Picks ({liveBet.comments.length})
          </div>

          <form onSubmit={handleComment} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <input
              className="cb-input"
              placeholder="Drop your prediction or trash talk..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="btn btn-outline" style={{ padding: '0 1rem' }} disabled={!commentText.trim()}>
              <Send size={16} />
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '175px', overflowY: 'auto' }}>
            {visibleComments.length === 0 ? (
              <div className="text-text-muted" style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Flame size={14} className="text-purple" /> Be the first to comment on this live match!
              </div>
            ) : (
              visibleComments.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: '0.6rem 0.85rem',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--color-border)',
                    fontSize: '0.85rem',
                    opacity: c.isHidden ? 0.45 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem', gap: '0.5rem' }}>
                    <div>
                      <strong className="text-cyan">{c.author}</strong>
                      {c.isHidden && (
                        <span className="text-rose" style={{ fontSize: '0.7rem', marginLeft: '0.4rem' }}>[Hidden]</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="text-text-muted" style={{ fontSize: '0.75rem' }}>{c.time}</span>
                      {canModerate && (
                        <>
                          <button
                            type="button"
                            onClick={() => moderateBetComment(liveBet.id, c.id, c.isHidden ? 'unhide' : 'hide')}
                            title={c.isHidden ? 'Unhide comment' : 'Hide comment'}
                            style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer', padding: '2px' }}
                          >
                            {c.isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateBetComment(liveBet.id, c.id, 'remove')}
                            title="Remove comment"
                            style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer', padding: '2px' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ color: '#e2e8f0' }}>{c.text}</div>
                </div>
              ))
            )}
          </div>
          <div className="text-text-muted" style={{ fontSize: '0.74rem', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={13} className="text-emerald" /> Escrow protected • Local demo mode (Supabase-ready)
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BetSlipModal;
