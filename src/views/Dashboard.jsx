import React from 'react';
import { useEconomy } from '../context/EconomyContext';
import { motion } from 'framer-motion';
import { User, Trophy, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Dashboard = () => {
    const { coinBalance } = useEconomy();

    const matchHistory = [
        { id: 1, result: 'Victory', mode: 'Team Deathmatch', coins: '+50', date: '2 Hours Ago', isWin: true },
        { id: 2, result: 'Defeat', mode: 'Capture the Flag', coins: '-20', date: '5 Hours Ago', isWin: false },
        { id: 3, result: 'Victory', mode: 'Free for All', coins: '+100', date: '1 Day Ago', isWin: true },
    ];

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-container"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', padding: '1rem 0' }}
        >
            {/* Profile Summary */}
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'var(--color-surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', border: '2px solid var(--color-purple)' }}>
                    <User size={48} className="text-purple" />
                </div>
                <h2>Player_One</h2>
                <p className="text-text-muted">Pro Tier</p>
                <div style={{ marginTop: '2rem', display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                    <div>
                        <h3 className="text-cyan">154</h3>
                        <p className="text-text-muted">Matches</p>
                    </div>
                    <div>
                        <h3 className="text-purple">98</h3>
                        <p className="text-text-muted">Wins</p>
                    </div>
                </div>
            </div>

            {/* Economy Summary */}
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                <h3 className="text-gradient" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity /> Economy Overview
                </h3>
                <div style={{ padding: '1.5rem', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid var(--color-cyan)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="text-text-muted">Current Balance</span>
                    <span className="text-cyan" style={{ fontSize: '1.5rem', fontWeight: '800' }}>{coinBalance.toLocaleString()}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div style={{ padding: '1rem', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid #00ff00' }}>
                        <span className="text-text-muted" style={{ fontSize: '0.9rem' }}>Total Earned</span>
                        <h4 style={{ color: '#00ff00', marginTop: '0.5rem' }}>+5,400</h4>
                    </div>
                    <div style={{ padding: '1rem', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid #ff3333' }}>
                        <span className="text-text-muted" style={{ fontSize: '0.9rem' }}>Total Spent</span>
                        <h4 style={{ color: '#ff3333', marginTop: '0.5rem' }}>-4,400</h4>
                    </div>
                </div>
            </div>

            {/* Recent Match History */}
            <div className="glass-panel" style={{ padding: '2rem', gridColumn: '1 / -1' }}>
                <h3 className="text-gradient" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Trophy /> Match History
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {matchHistory.map((match) => (
                        <div key={match.id} style={{ padding: '1.5rem', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: `3px solid ${match.isWin ? 'var(--color-cyan)' : 'var(--color-purple)'}` }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>{match.result}</span>
                                <span className="text-text-muted">{match.mode} • {match.date}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: match.isWin ? 'var(--color-cyan)' : 'var(--color-purple)' }}>
                                {match.isWin ? <ArrowUpRight /> : <ArrowDownRight />}
                                <span style={{ fontWeight: '800', fontSize: '1.2rem' }}>{match.coins}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};
export default Dashboard;
