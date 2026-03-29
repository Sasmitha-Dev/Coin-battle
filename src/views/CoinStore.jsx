import React, { useState } from 'react';
import { useEconomy } from '../context/EconomyContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Star, Box, Sparkles, X, CheckCircle } from 'lucide-react';

const CoinStore = () => {
    const { addCoins } = useEconomy();
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const coinPackages = [
        { id: 1, amount: 100, price: '$0.99', icon: <Box size={32} className="text-cyan" />, name: 'Starter Cache' },
        { id: 2, amount: 500, price: '$4.49', icon: <Star size={32} className="text-purple" />, name: 'Pro Vault', popular: true },
        { id: 3, amount: 1000, price: '$8.99', icon: <Sparkles size={32} className="text-cyan" />, name: 'Elite Treasury' },
    ];

    const handlePurchase = () => {
        if (!selectedPackage) return;
        setIsProcessing(true);
        // Simulate payment processing
        setTimeout(() => {
            addCoins(selectedPackage.amount);
            setIsProcessing(false);
            setSuccessMessage(`Successfully purchased ${selectedPackage.amount} coins!`);
            setTimeout(() => {
                setSuccessMessage('');
                setSelectedPackage(null);
            }, 3000);
        }, 1500);
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ padding: '1rem 0', position: 'relative' }}
        >
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Top Up Your Arsenal</h2>
                <p className="text-text-muted" style={{ fontSize: '1.1rem' }}>Fuel your zero-gravity battles with AntiGravity coins.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
                {coinPackages.map((pkg) => (
                    <motion.div 
                        key={pkg.id}
                        className="glass-panel"
                        whileHover={{ y: -10, boxShadow: pkg.popular ? '0 10px 30px rgba(138, 43, 226, 0.4)' : '0 10px 30px rgba(0, 240, 255, 0.2)' }}
                        style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative', border: pkg.popular ? '2px solid var(--color-purple)' : '1px solid var(--color-border)' }}
                    >
                        {pkg.popular && (
                            <div style={{ position: 'absolute', top: '-15px', background: 'linear-gradient(45deg, var(--color-cyan), var(--color-purple))', padding: '0.25rem 1rem', borderRadius: 'var(--radius-lg)', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase', boxShadow: '0 0 10px rgba(138, 43, 226, 0.5)' }}>
                                Best Value
                            </div>
                        )}
                        <div style={{ marginBottom: '1rem' }}>{pkg.icon}</div>
                        <h3 style={{ marginBottom: '0.5rem' }}>{pkg.name}</h3>
                        <div className="text-cyan" style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1rem' }}>{pkg.amount} <small style={{ fontSize: '1rem', color: 'var(--color-text-muted)' }}>Coins</small></div>
                        <button 
                            className="btn btn-outline" 
                            style={{ width: '100%', marginTop: 'auto' }}
                            onClick={() => setSelectedPackage(pkg)}
                        >
                            Buy for {pkg.price}
                        </button>
                    </motion.div>
                ))}
            </div>

            {/* Mock Payment Modal */}
            <AnimatePresence>
                {selectedPackage && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 50 }}
                            className="glass-panel"
                            style={{ padding: '2.5rem', width: '90%', maxWidth: '400px', position: 'relative' }}
                        >
                            <button 
                                onClick={() => !isProcessing && setSelectedPackage(null)} 
                                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                            >
                                <X />
                            </button>
                            
                            <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Secure Checkout</h3>
                            
                            {successMessage ? (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ textAlign: 'center', color: '#00ff00', padding: '2rem 0' }}>
                                    <CheckCircle size={64} style={{ margin: '0 auto 1rem' }} />
                                    <h4>{successMessage}</h4>
                                </motion.div>
                            ) : (
                                <>
                                    <div style={{ background: 'var(--color-surface-hover)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{selectedPackage.name}</div>
                                            <div className="text-text-muted" style={{ fontSize: '0.9rem' }}>{selectedPackage.amount} Coins</div>
                                        </div>
                                        <div className="text-cyan" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{selectedPackage.price}</div>
                                    </div>
                                    
                                    <button 
                                        className="btn btn-primary" 
                                        style={{ width: '100%' }}
                                        onClick={handlePurchase}
                                        disabled={isProcessing}
                                    >
                                        <ShoppingCart size={18} />
                                        {isProcessing ? 'Processing...' : 'Pay with Crypto / Card'}
                                    </button>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default CoinStore;
