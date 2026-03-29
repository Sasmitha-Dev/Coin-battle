import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Star, X, CheckCircle, Shield } from 'lucide-react';

const TeamManagement = () => {
    const [teamName, setTeamName] = useState('Gravity Strikers');
    const [members, setMembers] = useState([
        { id: 1, name: 'Player_One', role: 'Captain', rank: 'Pro Tier' },
        { id: 2, name: 'NeonSamurai', role: 'Member', rank: 'Elite Tier' },
        { id: 3, name: 'CypherPulse', role: 'Member', rank: 'Pro Tier' },
    ]);
    const [isInviting, setIsInviting] = useState(false);
    const [inviteName, setInviteName] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    const handleInvite = (e) => {
        e.preventDefault();
        if (inviteName.trim()) {
            setMembers([...members, { id: Date.now(), name: inviteName, role: 'Member', rank: 'Unranked' }]);
            setInviteName('');
            setIsInviting(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }
    };

    const removeMember = (id) => {
        setMembers(members.filter(m => m.id !== id));
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '1rem 0' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(138,43,226,0.2), rgba(0,240,255,0.2))', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-purple)', boxShadow: '0 0 20px var(--color-purple-glow)' }}>
                        <Shield size={48} className="text-cyan" />
                    </div>
                    <div>
                        <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{teamName}</h2>
                        <p className="text-text-muted" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Users size={18} /> {members.length} Active Members</p>
                    </div>
                </div>
                <div style={{ textAlign: 'right', background: 'var(--color-surface-hover)', padding: '1.5rem 2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-purple)' }}>
                    <span className="text-text-muted" style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Team Earnings</span>
                    <h3 className="text-purple" style={{ fontSize: '1.8rem', marginTop: '0.5rem' }}>12,450 Coins</h3>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>Roster</h3>
                <button className="btn btn-outline" onClick={() => setIsInviting(true)}><Plus size={18} /> Invite Player</button>
            </div>

            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                {members.map((member) => (
                    <div key={member.id} style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', borderLeft: member.role === 'Captain' ? '3px solid var(--color-cyan)' : '3px solid transparent' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--color-surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-cyan)' }}>
                                {member.role === 'Captain' ? <Star size={24} className="text-cyan" /> : <Users size={24} className="text-text-muted" />}
                            </div>
                            <div>
                                <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#fff' }}>{member.name}</div>
                                <div className="text-text-muted" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>{member.role}</div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <span style={{ color: 'var(--color-purple)', fontWeight: 'bold' }}>{member.rank}</span>
                            {member.role !== 'Captain' ? (
                                <button style={{ background: 'transparent', border: 'none', color: '#ff3333', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', transition: 'all 0.2s' }} onClick={() => removeMember(member.id)} onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.2)'} onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                                    <X size={20} />
                                </button>
                            ) : <div style={{width: '36px'}}></div>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Invite Modal */}
            <AnimatePresence>
                {isInviting && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <motion.div initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 50 }} className="glass-panel" style={{ padding: '2.5rem', width: '90%', maxWidth: '400px', position: 'relative' }}>
                            <button onClick={() => setIsInviting(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}><X /></button>
                            <h3 style={{ marginBottom: '1.5rem' }}>Deploy Invitation</h3>
                            <form onSubmit={handleInvite}>
                                <input type="text" placeholder="Enter Player Username" value={inviteName} onChange={(e) => setInviteName(e.target.value)} style={{ width: '100%', padding: '1rem', background: 'var(--color-surface-hover)', border: '1px solid var(--color-cyan)', borderRadius: 'var(--radius-sm)', color: '#fff', marginBottom: '1.5rem', fontSize: '1rem', fontFamily: 'var(--font-main)', outline: 'none' }} autoFocus />
                                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={!inviteName.trim()}>Send Cross-Node Invite</button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {showSuccess && (
                <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid var(--color-cyan)', padding: '1rem 2rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--color-cyan)', zIndex: 1000 }}>
                    <CheckCircle /> Invite Transmission Successful
                </div>
            )}
        </motion.div>
    );
};
export default TeamManagement;
