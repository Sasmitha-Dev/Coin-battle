import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  Star,
  Box,
  Sparkles,
  X,
  CheckCircle2,
  Gift,
  Coins,
  Landmark,
  Upload,
  Clock,
  Copy,
  FileText,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';

const TEMPORARY_BANK_DETAILS = {
  bankName: 'Coin Battle Reserve Bank (Temporary)',
  accountName: 'Coin Battle Arena (Pvt) Ltd',
  accountNumber: '8004-9210-4482-09',
  branch: 'Colombo Main • Swift: CBRBLKXX',
};

const CoinStore = () => {
  const {
    claimDailyBonus,
    canClaimDaily,
    submitPaymentRequest,
    paymentRequests,
    playerId,
    pushToast,
    requestConfirm,
  } = useEconomy();

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [referenceCode, setReferenceCode] = useState('');
  const [senderBank, setSenderBank] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [receiptData, setReceiptData] = useState('');
  const [note, setNote] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const coinPackages = [
    { id: 1, amount: 250, bonus: '+25 Bonus', price: '$1.99', icon: Box, accent: 'var(--color-cyan)', name: 'Starter Cache' },
    { id: 2, amount: 1000, bonus: '+150 Bonus', price: '$6.99', icon: Star, accent: 'var(--color-rose)', name: 'Pro Vault', popular: true },
    { id: 3, amount: 2500, bonus: '+500 Bonus', price: '$14.99', icon: Sparkles, accent: 'var(--color-gold)', name: 'Elite Treasury' },
  ];

  const openBankPaymentModal = (pkg) => {
    setSelectedPackage(pkg);
    setReferenceCode(`CB-${pkg.id}${paymentRequests.length + 101}`);
    setSenderBank('');
    setReceiptName('');
    setReceiptData('');
    setNote('');
    setSubmittedSuccess(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText(TEMPORARY_BANK_DETAILS.accountNumber);
    pushToast({ type: 'info', title: 'Copied', message: 'Bank account number copied to clipboard.' });
  };

  const handleSubmitReceipt = (e) => {
    e.preventDefault();
    if (!selectedPackage || !senderBank.trim() || !receiptName) return;

    requestConfirm({
      message: `Submit bank transfer receipt (Ref: ${referenceCode}) for ${selectedPackage.amount.toLocaleString()} Coin Battle Coins?`,
      onConfirm: () => {
        submitPaymentRequest({
          packageName: selectedPackage.name,
          coinAmount: selectedPackage.amount,
          priceLabel: selectedPackage.price,
          referenceCode,
          senderBank,
          receiptName,
          receiptData,
          note,
        });
        setSubmittedSuccess(true);
      },
    });
  };

  const myRequests = paymentRequests.filter((r) => r.playerId === playerId || r.playerId === 'player-one');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 className="text-gradient" style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginBottom: '0.6rem' }}>
          Coin Store & Bank Top-Up
        </h1>
        <p className="text-text-muted" style={{ fontSize: '1rem', maxWidth: '600px', margin: '0 auto 1.5rem' }}>
          Select a Coin Battle package, transfer directly to our bank account, and upload your receipt for Admin verification.
        </p>

        {/* Daily Free Drop Banner */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="glass-panel"
          style={{
            maxWidth: '660px',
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
              <div style={{ fontWeight: 700 }}>Welcome Bonus: 80 Free Cron Coins</div>
              <div className="text-text-muted" style={{ fontSize: '0.82rem' }}>
                One-time starter reward per registered account.
              </div>
            </div>
          </div>
          <button
            className="btn btn-outline"
            onClick={claimDailyBonus}
            disabled={!canClaimDaily}
            style={{ borderColor: 'var(--color-emerald)', color: 'var(--color-emerald)' }}
          >
            {canClaimDaily ? 'Claim +80 Free' : 'Already Claimed'}
          </button>
        </motion.div>
      </div>

      {/* Packages Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: '1.5rem',
          maxWidth: '1020px',
          margin: '0 auto 3rem',
        }}
      >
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
                border: pkg.popular ? '2px solid var(--color-gold)' : '1px solid var(--color-border)',
              }}
            >
              {pkg.popular && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-13px',
                    background: 'var(--color-gold)',
                    color: '#1c1000',
                    padding: '0.22rem 1rem',
                    borderRadius: '4px',
                    fontWeight: 700,
                    fontSize: '0.74rem',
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
                  borderRadius: '14px',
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

              <div
                className="font-mono text-gold"
                style={{
                  fontSize: '2.1rem',
                  fontWeight: 700,
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <Coins size={22} /> {pkg.amount.toLocaleString()}
              </div>

              <button
                className={pkg.popular ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ width: '100%', marginTop: 'auto' }}
                onClick={() => openBankPaymentModal(pkg)}
              >
                <ShoppingCart size={16} /> Buy via Bank ({pkg.price})
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* User's Payment Verification Status List */}
      <div className="glass-panel panel-responsive" style={{ maxWidth: '1020px', margin: '0 auto' }}>
        <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={18} className="text-gold" /> My Coin Purchase & Verification Status
        </h3>
        {myRequests.length === 0 ? (
          <p className="text-text-muted" style={{ fontSize: '0.9rem' }}>
            No bank transfer receipts submitted yet. Select a package above to top up.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {myRequests.map((req) => {
              const isWaiting = req.status === 'waiting for payment verification';
              const isVerified = req.status === 'verified';
              const badgeColor = isVerified
                ? 'var(--color-emerald)'
                : isWaiting
                ? 'var(--color-gold)'
                : 'var(--color-rose)';

              return (
                <div
                  key={req.id}
                  style={{
                    padding: '1rem 1.2rem',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--color-border)',
                    borderLeft: `4px solid ${badgeColor}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {req.packageName} —{' '}
                      <span className="font-mono text-gold">+{req.coinAmount.toLocaleString()} Coins</span>{' '}
                      <span className="text-text-muted">({req.priceLabel})</span>
                    </div>
                    <div className="text-text-muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                      Ref: <strong className="font-mono">{req.referenceCode}</strong> • Bank: {req.senderBank} • Receipt: {req.receiptName} • {req.createdAt}
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      padding: '0.32rem 0.75rem',
                      borderRadius: '999px',
                      background: `${badgeColor}1f`,
                      color: badgeColor,
                      border: `1px solid ${badgeColor}55`,
                    }}
                  >
                    {req.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bank Transfer & Receipt Upload Modal */}
      <AnimatePresence>
        {selectedPackage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPackage(null)}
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
              initial={{ scale: 0.92, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel modal-card"
              style={{
                width: '100%',
                maxWidth: '520px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                border: '1px solid rgba(245, 158, 11, 0.4)',
              }}
            >
              <button
                onClick={() => setSelectedPackage(null)}
                aria-label="Close payment modal"
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  padding: '0.3rem',
                }}
              >
                <X size={18} />
              </button>

              {submittedSuccess ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <CheckCircle2 size={56} className="text-gold" style={{ margin: '0 auto 1rem' }} />
                  <h3 style={{ marginBottom: '0.5rem' }}>Waiting for Payment Verification</h3>
                  <p className="text-text-muted" style={{ fontSize: '0.92rem', marginBottom: '1.5rem' }}>
                    Your receipt (Ref: <strong className="font-mono text-gold">{referenceCode}</strong>) has been sent to our Admins. Your{' '}
                    <strong>{selectedPackage.amount.toLocaleString()} Coins</strong> will be credited once verified!
                  </p>
                  <button className="btn btn-primary" onClick={() => setSelectedPackage(null)}>
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                    <Landmark className="text-gold" size={22} />
                    <div>
                      <h3 style={{ margin: 0 }}>Bank Transfer Payment</h3>
                      <span className="text-text-muted" style={{ fontSize: '0.82rem' }}>
                        {selectedPackage.name} • {selectedPackage.amount.toLocaleString()} Coins ({selectedPackage.price})
                      </span>
                    </div>
                  </div>

                  {/* Temporary Bank Account Details */}
                  <div
                    style={{
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border-bright)',
                      borderRadius: '8px',
                      padding: '1rem',
                      marginBottom: '1.25rem',
                      fontSize: '0.86rem',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: 'var(--color-gold)', marginBottom: '0.5rem', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.06em' }}>
                      Transfer To Our Bank Account
                    </div>
                    <div style={{ display: 'grid', gap: '0.35rem' }}>
                      <div>
                        <span className="text-text-muted">Bank:</span> <strong>{TEMPORARY_BANK_DETAILS.bankName}</strong>
                      </div>
                      <div>
                        <span className="text-text-muted">Account Name:</span> <strong>{TEMPORARY_BANK_DETAILS.accountName}</strong>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <span>
                          <span className="text-text-muted">Account No:</span>{' '}
                          <strong className="font-mono text-cyan">{TEMPORARY_BANK_DETAILS.accountNumber}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="btn btn-ghost"
                          style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem' }}
                        >
                          <Copy size={12} /> Copy
                        </button>
                      </div>
                      <div>
                        <span className="text-text-muted">Branch:</span> {TEMPORARY_BANK_DETAILS.branch}
                      </div>
                      <div>
                        <span className="text-text-muted">Payment Reference:</span>{' '}
                        <strong className="font-mono text-gold">{referenceCode}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Receipt Upload Form */}
                  <form onSubmit={handleSubmitReceipt} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
                        Your Bank Name / Account Holder
                      </label>
                      <input
                        className="cb-input"
                        placeholder="e.g. Commercial Bank - Sasmitha"
                        value={senderBank}
                        onChange={(e) => setSenderBank(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
                        Upload Payment Receipt (Screenshot / PDF)
                      </label>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.6rem',
                          padding: '1rem',
                          borderRadius: '8px',
                          border: '1px dashed rgba(34, 211, 238, 0.5)',
                          background: 'rgba(34, 211, 238, 0.05)',
                          cursor: 'pointer',
                          color: receiptName ? 'var(--color-emerald)' : 'var(--color-cyan)',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                        }}
                      >
                        {receiptName ? <FileText size={18} /> : <Upload size={18} />}
                        {receiptName ? `Attached: ${receiptName}` : 'Choose Receipt File'}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                          required
                        />
                      </label>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
                        Transfer Note (Optional)
                      </label>
                      <input
                        className="cb-input"
                        placeholder="Transaction ID or time of transfer"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ width: '100%', marginTop: '0.35rem' }}
                      disabled={!senderBank.trim() || !receiptName}
                    >
                      Submit Receipt for Verification
                    </button>
                  </form>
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
