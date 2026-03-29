import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, Rocket } from 'lucide-react';

const Hero = () => {
    const navigate = useNavigate();

    return (
        <section style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', position: 'relative' }}>
            <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                style={{ maxWidth: '800px' }}
            >
                <motion.h1 
                    className="text-gradient"
                    style={{ fontSize: '4rem', lineHeight: '1.2', marginBottom: '1.5rem', textTransform: 'uppercase' }}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', bounce: 0.5, duration: 1 }}
                >
                    Play. Compete. <br/><span className="text-cyan">Win Coins.</span>
                </motion.h1>

                <p style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)', marginBottom: '3rem', lineHeight: '1.6' }}>
                    Welcome to AntiGravity. The ultimate zero-gravity eSports economy where your skills translate perfectly into real currency. Defy the odds and rise to the top of the leaderboard.
                </p>

                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <motion.button 
                        className="btn btn-primary"
                        whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(0, 240, 255, 0.6)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/matchmaking')}
                        style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
                    >
                        <PlayCircle />
                        Defy Physics Now
                    </motion.button>

                    <motion.button 
                        className="btn btn-outline"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/store')}
                        style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
                    >
                        <Rocket />
                        Top up Coins
                    </motion.button>
                </div>
            </motion.div>

            {/* Background decorative floating elements matching "AntiGravity" theme */}
            <motion.div 
                className="glass-panel"
                style={{ position: 'absolute', width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--color-cyan), transparent)', top: '10%', left: '10%', zIndex: -1, opacity: 0.5 }}
                animate={{ y: [-20, 20, -20], x: [-10, 10, -10], rotate: [0, 180, 360] }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
                className="glass-panel"
                style={{ position: 'absolute', width: '150px', height: '150px', borderRadius: '10%', background: 'linear-gradient(45deg, var(--color-purple), transparent)', bottom: '20%', right: '10%', zIndex: -1, opacity: 0.3 }}
                animate={{ y: [0, -40, 0], x: [0, -30, 0], rotate: [0, -90, -180] }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            />
        </section>
    );
};

export default Hero;
