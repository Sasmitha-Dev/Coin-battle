import React, { useState } from 'react';
import { useEconomy } from '../context/EconomyContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Swords, Users, Clock, AlertTriangle } from 'lucide-react';

const Matchmaking = () => {
    const { coinBalance, deductCoins } = useEconomy();
    const navigate = useNavigate();
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const activeMatches = [
        { id: 1, name: 'Neon Assault', mode: 'Team Deathmatch', players: '4v4', fee: 50, prize: 100, time: 'Starting in 2m' },
        { id: 2, name: 'Gravity Node', mode: 'Capture the Flag', players: '5v5', fee: 150, prize: 300, time: 'Starting in 5m' },
        { id: 3, name: 'Cyber Brawl', mode: 'Free for All', players: '8 Players', fee: 500, prize: 3500, time: 'High Roller Lobby' },
    ];

    const handleJoinMatch = () => {
        if (!selectedMatch) return;
        
        if (deductCoins(selectedMatch.fee)) {
            // Success, navigate to results to simulate the match ending
            navigate('/results', { state: { match: selectedMatch } });
        } else {
            setErrorMsg('Insufficient Coins to join this lobby. Top up in the Store.');
            setTimeout(() => setErrorMsg(''), 3000);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '1rem 0' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Active Lobbies</h2>
                <p className="text-text-muted">High stakes. Zero gravity. Winner takes the prize pool.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
                {activeMatches.map((match) => (
                    <motion.div 
                        key={match.id} 
                        className="glass-panel" 
                        whileHover={{ scale: 1.02, borderColor: 'var(--color-cyan)', boxShadow: '0px 0px 20px rgba(0, 240, 255, 0.2)' }}
                        style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', border: '1px solid var(--color-border)' }}
                        onClick={() => setSelectedMatch(match)}
                    >
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                            <div style={{ padding: '1rem', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
                                <Swords className="text-cyan" />
                            </div>
                            <div>
                                <h3 style={{ marginBottom: '0.25rem' }}>{match.name}</h3>
                                <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Users size={14} /> {match.players}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {match.time}</span>
                                </div>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div className="text-purple" style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Entry: {match.fee} Coins</div>
                            <div className="text-cyan" style={{ fontSize: '0.9rem' }}>Prize: {match.prize} Coins</div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {selectedMatch && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 50 }}
                            className="glass-panel" style={{ padding: '2.5rem', width: '90%', maxWidth: '400px', textAlign: 'center' }}
                        >
                            <h3 style={{ marginBottom: '1rem' }}>Join {selectedMatch.name}?</h3>
                            <p className="text-text-muted" style={{ marginBottom: '2rem' }}>This will deduct {selectedMatch.fee} coins from your balance.</p>
                            
                            {errorMsg && (
                                <div style={{ color: '#ff3333', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(255, 51, 51, 0.1)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                                    <AlertTriangle size={18} /> {errorMsg}
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setSelectedMatch(null)}>Cancel</button>
                                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleJoinMatch}>Confirm Join</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};
export default Matchmaking;
