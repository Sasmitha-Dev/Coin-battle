import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEconomy } from '../context/EconomyContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Home } from 'lucide-react';

const ResultsEngine = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { addCoins } = useEconomy();
    const [isVictory, setIsVictory] = useState(false);
    const [showReward, setShowReward] = useState(false);
    
    // Fallback if accessed without matchmaking
    const match = location.state?.match || { name: 'Quick Match', prize: 100 };

    useEffect(() => {
        // Randomly determine win or loss for demonstration
        const win = Math.random() > 0.5;
        setIsVictory(win);

        if (win) {
            // Wait for victory animation then add coins
            setTimeout(() => {
                setShowReward(true);
                addCoins(match.prize);
            }, 1000);
        }
    }, [match.prize, addCoins]);

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
        >
            <motion.div 
                initial={{ y: 50 }} animate={{ y: 0 }} transition={{ type: 'spring' }}
                className="glass-panel"
                style={{ padding: '4rem', width: '100%', maxWidth: '600px', border: `2px solid ${isVictory ? 'var(--color-cyan)' : '#ff3333'}`, boxShadow: `0 0 50px ${isVictory ? 'rgba(0, 240, 255, 0.2)' : 'rgba(255, 51, 51, 0.1)'}` }}
            >
                <motion.div 
                    initial={{ rotate: -180, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
                    style={{ display: 'inline-block', padding: '1.5rem', borderRadius: '50%', background: isVictory ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255, 51, 51, 0.1)', marginBottom: '2rem' }}
                >
                    <Trophy size={64} color={isVictory ? 'var(--color-cyan)' : '#ff3333'} />
                </motion.div>
                
                <h1 style={{ fontSize: '3.5rem', textTransform: 'uppercase', marginBottom: '1rem', color: isVictory ? 'var(--color-cyan)' : '#ff3333' }}>
                    {isVictory ? 'Victory' : 'Defeat'}
                </h1>
                
                <p className="text-text-muted" style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>You placed {isVictory ? '1st' : 'Last'} in {match.name}</p>
                
                <div style={{ padding: '2rem', background: 'var(--color-surface-hover)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem', position: 'relative', overflow: 'hidden' }}>
                    <span className="text-text-muted" style={{ textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem' }}>Prize Earnings</span>
                    
                    <AnimatePresence>
                        {(!isVictory || showReward) && (
                            <motion.h2 
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                style={{ fontSize: '3rem', color: isVictory ? 'var(--color-cyan)' : 'var(--color-text-muted)', marginTop: '0.5rem', zIndex: 1 }}
                            >
                                {isVictory ? `+${match.prize}` : '+0'} Coins
                            </motion.h2>
                        )}
                    </AnimatePresence>
                    
                    {isVictory && showReward && (
                        <motion.div 
                            initial={{ scale: 0, opacity: 0.5 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 1 }}
                            style={{ position: 'absolute', width: '100px', height: '100px', background: 'radial-gradient(circle, var(--color-cyan) 0%, transparent 70%)', borderRadius: '50%', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 0 }}
                        />
                    )}
                </div>
                
                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                    <button className="btn btn-outline" onClick={() => navigate('/matchmaking')} style={{ padding: '1rem 2rem' }}>Play Again</button>
                    <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ padding: '1rem 2rem' }}><Home size={18} /> Dashboard</button>
                </div>
            </motion.div>
        </motion.div>
    );
};
export default ResultsEngine;
