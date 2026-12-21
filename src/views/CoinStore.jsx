import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Star, Box, Sparkles, X, CheckCircle2, Gift, Coins } from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const CoinStore = () => {
  const { addCoins, claimDailyBonus, canClaimDaily, pushToast } = useEconomy();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [purchased, setPurchased] = useState(false);

  const coinPackages = [
    { id: 1, amount: 250, bonus: '+25 Bonus', price: '$1.99', icon: Box, accent: 'var(--color-cyan)', name: 'Starter Cache' },
    { id: 2, amount: 1000, bonus: '+150 Bonus', price: '$6.99', icon: Star, accent: 'var(--color-purple-bright)', name: 'Pro Vault', popular: true },
    { id: 3, amount: 2500, bonus: '+500 Bonus', price: '$14.99', icon: Sparkles, accent: 'var(--color-gold)', name: 'Elite Treasury' },
  ];

  const handlePurchase = () => {
    if (!selectedPackage) return;
    setIsProcessing(true);
    setTimeout(() => {
      addCoins(selectedPackage.amount, `Purchased ${selectedPackage.name}`, 'deposit');
      setIsProcessing(false);
      setPurchased(true);
      pushToast({
        type: 'success',
        title: `+${selectedPackage.amount.toLocaleString()} Coins Added!`,
        message: `${selectedPackage.name} credited to your wallet.`,
      });
      setTimeout(() => {
        setPurchased(false);
        setSelectedPackage(null);
      }, 1500);
    }, 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 className="text-gradient" style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginBottom: '0.6rem' }}>
          Coin Store & Treasury
        </h1>
        <p className="text-text-muted" style={{ fontSize: '1rem', maxWidth: '560px', margin: '0 auto 1.5rem' }}>
          Top up your Coin Battle balance for high-roller pools and custom squad wagers.
        </p>

        {/* Daily Free Drop Banner */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="glass-panel"
          style={{
            maxWidth: '640px',
            margin: '0 auto',
            padding: '1rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            background: 'rgba(16, 185, 129, 0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left' }}>
            <Gift className="text-emerald" size={24} />
            <div>
              <div style={{ fontWeight: 700 }}>Daily Community Coin Drop</div>
              <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>
                Claim +250 free coins every day to keep betting.
              </div>
            </div>
          </div>
          <button className="btn btn-outline" onClick={claimDailyBonus} disabled={!canClaimDaily} style={{ borderColor: 'var(--color-emerald)', color: 'var(--color-emerald)' }}>
            {canClaimDaily ? 'Claim +250 Free' : 'Claimed Today'}
          </button>
        </motion.div>
      </div>

      {/* Packages Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.5rem', maxWidth: '1020px', margin: '0 auto' }}>
        {coinPackages.map((pkg) => {
          const Icon = pkg.icon;
          return (
            <motion.div
              key={pkg.id}
              whileHover={{ y: -8 }}
              className="glass-card-interactive"
              style={{
                padding: '2.2rem 1.75rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                border: pkg.popular ? '2px solid var(--color-purple-bright)' : '1px solid var(--color-border)',
              }}
            >
              {pkg.popular && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-13px',
                    background: 'linear-gradient(90deg, var(--color-cyan), var(--color-purple))',
                    padding: '0.25rem 1rem',
                    borderRadius: '999px',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  Most Popular
                </div>
              )}

              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: pkg.accent,
                  marginBottom: '1.1rem',
                }}
              >
                <Icon size={28} />
              </div>

              <h3 style={{ margin: '0 0 0.35rem' }}>{pkg.name}</h3>
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: 'var(--color-emerald)',
                  background: 'rgba(16, 185, 129, 0.12)',
                  padding: '0.18rem 0.65rem',
                  borderRadius: '999px',
                  marginBottom: '1rem',
                }}
              >
                {pkg.bonus}
              </span>

              <div className="font-mono text-gold" style={{ fontSize: '2.1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Coins size={22} /> {pkg.amount.toLocaleString()}
              </div>

              <button
                className={pkg.popular ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ width: '100%', marginTop: 'auto' }}
                onClick={() => setSelectedPackage(pkg)}
              >
                <ShoppingCart size={16} /> Get for {pkg.price}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Checkout Modal */}
      <AnimatePresence>
        {selectedPackage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isProcessing && setSelectedPackage(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(4, 6, 12, 0.84)',
              backdropFilter: 'blur(7px)',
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
              className="glass-panel"
              style={{ padding: '2rem', width: '100%', maxWidth: '400px', position: 'relative' }}
            >
              <button
                onClick={() => !isProcessing && setSelectedPackage(null)}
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

              <h3 style={{ marginBottom: '1.25rem', textAlign: 'center' }}>Demo Checkout</h3>

              {purchased ? (
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} style={{ textAlign: 'center', color: 'var(--color-emerald)', padding: '1.5rem 0' }}>
                  <CheckCircle2 size={54} style={{ margin: '0 auto 0.75rem' }} />
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                    +{selectedPackage.amount.toLocaleString()} Coins Credited!
                  </div>
                </motion.div>
              ) : (
                <>
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      padding: '1.15rem',
                      borderRadius: '10px',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{selectedPackage.name}</div>
                      <div className="text-text-muted font-mono" style={{ fontSize: '0.85rem' }}>
                        {selectedPackage.amount.toLocaleString()} Coins
                      </div>
                    </div>
                    <div className="text-cyan font-mono" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                      {selectedPackage.price}
                    </div>
                  </div>

                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={handlePurchase}
                    disabled={isProcessing}
                  >
                    <ShoppingCart size={17} />
                    {isProcessing ? 'Processing...' : 'Complete Demo Top-Up'}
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
