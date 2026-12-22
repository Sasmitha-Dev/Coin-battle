import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Star, X, Shield, Edit3, Check, Swords } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const TeamManagement = () => {
  const { profile, pushToast } = useEconomy();
  const [teamName, setTeamName] = useState('Gravity Strikers');
  const [editingName, setEditingName] = useState(false);
  const [draftTeamName, setDraftTeamName] = useState(teamName);
  const [members, setMembers] = useState([
    { id: 1, name: profile.name, role: 'Captain', rank: profile.tier },
    { id: 2, name: 'NeonSamurai', role: 'Member', rank: 'Elite Tier' },
    { id: 3, name: 'CypherPulse', role: 'Member', rank: 'Pro Tier' },
  ]);
  const [isInviting, setIsInviting] = useState(false);
  const [inviteName, setInviteName] = useState('');

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteName.trim()) return;
    setMembers((prev) => [
      ...prev,
      { id: Date.now(), name: inviteName.trim(), role: 'Member', rank: 'Contender' },
    ]);
    pushToast({
      type: 'success',
      title: 'Squad Invite Sent',
      message: `${inviteName.trim()} joined ${teamName}.`,
    });
    setInviteName('');
    setIsInviting(false);
  };

  const removeMember = (id, name) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    pushToast({
      type: 'info',
      title: 'Member Removed',
      message: `${name} was removed from the roster.`,
    });
  };

  const saveTeamName = (e) => {
    e.preventDefault();
    if (!draftTeamName.trim()) return;
    setTeamName(draftTeamName.trim());
    setEditingName(false);
    pushToast({
      type: 'success',
      title: 'Squad Renamed',
      message: `Squad is now "${draftTeamName.trim()}".`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      {/* Squad Banner */}
      <div
        className="glass-panel panel-responsive"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1.25rem',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          border: '1px solid var(--color-border-bright)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', minWidth: 0, flex: '1 1 240px' }}>
          <div
            style={{
              padding: '1.15rem',
              background: 'rgba(255, 107, 0, 0.14)',
              borderRadius: '14px',
              border: '1px solid rgba(255, 107, 0, 0.5)',
            }}
          >
            <Shield size={40} className="text-cyan" />
          </div>

          <div>
            {editingName ? (
              <form onSubmit={saveTeamName} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  className="cb-input"
                  value={draftTeamName}
                  onChange={(e) => setDraftTeamName(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 0.9rem' }}>
                  <Check size={16} />
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <h1 className="text-gradient" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', margin: 0 }}>
                  {teamName}
                </h1>
                <button
                  className="btn btn-ghost"
                  style={{ padding: '0.35rem 0.55rem' }}
                  onClick={() => {
                    setDraftTeamName(teamName);
                    setEditingName(true);
                  }}
                  aria-label="Rename Squad"
                >
                  <Edit3 size={14} />
                </button>
              </div>
            )}
            <p className="text-text-muted" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.35rem', fontSize: '0.9rem' }}>
              <Users size={16} /> {members.length} Active Squad Members • Ready for 5v5 Wagers
            </p>
          </div>
        </div>

        <div
          style={{
            textAlign: 'left',
            background: 'var(--color-bg)',
            padding: '0.9rem 1.35rem',
            borderRadius: '12px',
            border: '1px solid var(--color-border)',
            flexShrink: 0,
          }}
        >
          <span className="text-text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Squad Earnings
          </span>
          <div className="font-mono text-gold" style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.2rem' }}>
            12,450 Coins
          </div>
        </div>
      </div>

      {/* Roster Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Swords size={18} className="text-cyan" /> Active Roster
        </h3>
        <button className="btn btn-primary" onClick={() => setIsInviting(true)}>
          <Plus size={17} /> Invite Player
        </button>
      </div>

      {/* Roster List */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <AnimatePresence initial={false}>
          {members.map((member) => (
            <motion.div
              key={member.id}
              layout
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              style={{
                padding: 'clamp(0.9rem, 2.5vw, 1.2rem) clamp(1rem, 3vw, 1.5rem)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                borderBottom: '1px solid var(--color-border)',
                borderLeft: member.role === 'Captain' ? '4px solid var(--color-cyan)' : '4px solid transparent',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px solid ${member.role === 'Captain' ? 'var(--color-cyan)' : 'var(--color-border)'}`,
                  }}
                >
                  {member.role === 'Captain' ? (
                    <Star size={20} className="text-cyan" />
                  ) : (
                    <Users size={20} className="text-text-muted" />
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-text)' }}>{member.name}</div>
                  <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>{member.role}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <span
                  style={{
                    color: 'var(--color-purple-bright)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    padding: '0.25rem 0.7rem',
                    borderRadius: '999px',
                    background: 'rgba(255, 200, 87, 0.14)',
                  }}
                >
                  {member.rank}
                </span>
                {member.role !== 'Captain' ? (
                  <button
                    onClick={() => removeMember(member.id, member.name)}
                    aria-label={`Remove ${member.name}`}
                    style={{
                      background: 'rgba(244, 63, 94, 0.1)',
                      border: '1px solid rgba(244, 63, 94, 0.25)',
                      color: 'var(--color-rose)',
                      cursor: 'pointer',
                      padding: '0.35rem',
                      borderRadius: '8px',
                      display: 'flex',
                    }}
                  >
                    <X size={16} />
                  </button>
                ) : (
                  <div style={{ width: '30px' }} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Invite Modal */}
      <AnimatePresence>
        {isInviting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsInviting(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.55)',
              backdropFilter: 'blur(6px)',
              zIndex: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel modal-card"
              style={{ width: '100%', maxWidth: '400px', position: 'relative' }}
            >
              <button
                onClick={() => setIsInviting(false)}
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
              <h3 style={{ marginBottom: '0.5rem' }}>Invite Squadmate</h3>
              <p className="text-text-muted" style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                Add a community player to {teamName}.
              </p>
              <form onSubmit={handleInvite}>
                <input
                  type="text"
                  className="cb-input"
                  placeholder="Enter Player Handle"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  style={{ marginBottom: '1.25rem' }}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={!inviteName.trim()}>
                  Send Squad Invite
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TeamManagement;
