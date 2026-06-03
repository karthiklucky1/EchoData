import { useState, useEffect, useCallback } from 'react';

const STEP_DOTS = 4;

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.75)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '1rem',
    animation: 'fadeIn 0.2s ease',
  },
  modal: {
    background: 'linear-gradient(135deg, rgba(18,24,36,0.95) 0%, rgba(9,13,22,0.98) 100%)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px',
    boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.1)',
    padding: '2rem',
    width: '100%',
    maxWidth: '420px',
    position: 'relative',
    animation: 'slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
  },
  closeBtn: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: 'var(--text-muted)',
    fontSize: '1rem',
    lineHeight: 1,
    transition: 'all 0.2s',
  },
  dotsRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '1.75rem',
  },
  dot: (active) => ({
    width: active ? '24px' : '8px',
    height: '8px',
    borderRadius: '4px',
    background: active ? 'var(--accent-primary)' : 'rgba(255,255,255,0.12)',
    transition: 'all 0.3s ease',
  }),
  heading: {
    fontSize: '1.35rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '0.35rem',
    textAlign: 'center',
  },
  subtext: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    marginBottom: '1.5rem',
  },
  balancePill: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '12px',
    padding: '0.875rem 1.25rem',
    marginBottom: '1.25rem',
  },
  balanceLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  balanceValue: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'var(--accent-primary)',
  },
  inrValue: {
    fontSize: '0.8rem',
    color: 'var(--accent-secondary)',
    marginTop: '2px',
    textAlign: 'right',
  },
  inputGroup: {
    marginBottom: '1rem',
  },
  label: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '0.5rem',
  },
  input: (hasError) => ({
    width: '100%',
    background: 'rgba(0,0,0,0.25)',
    border: `1px solid ${hasError ? 'var(--error)' : 'rgba(255,255,255,0.08)'}`,
    borderRadius: '10px',
    padding: '0.875rem 1rem',
    color: 'var(--text-primary)',
    fontSize: '1rem',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }),
  conversionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginTop: '0.5rem',
    fontSize: '0.85rem',
    color: 'var(--accent-secondary)',
  },
  errorText: {
    color: 'var(--error)',
    fontSize: '0.8rem',
    marginTop: '0.4rem',
  },
  primaryBtn: (disabled) => ({
    width: '100%',
    padding: '0.9rem',
    background: disabled
      ? 'rgba(99,102,241,0.3)'
      : 'linear-gradient(135deg, var(--accent-primary), #818cf8)',
    border: 'none',
    borderRadius: '10px',
    color: disabled ? 'rgba(255,255,255,0.4)' : 'white',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    marginTop: '0.5rem',
    transition: 'all 0.25s',
    fontFamily: 'inherit',
  }),
  upiHint: {
    background: 'rgba(245,158,11,0.06)',
    border: '1px solid rgba(245,158,11,0.15)',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginBottom: '1rem',
  },
  upiInput: (hasError) => ({
    width: '100%',
    background: 'rgba(0,0,0,0.25)',
    border: `1px solid ${hasError ? 'var(--error)' : 'rgba(255,255,255,0.08)'}`,
    borderRadius: '10px',
    padding: '0.875rem 1rem',
    color: 'var(--text-primary)',
    fontSize: '1rem',
    fontFamily: "'Courier New', monospace",
    outline: 'none',
    boxSizing: 'border-box',
    letterSpacing: '0.02em',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }),
  spinnerWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1.5rem',
    padding: '2rem 0',
  },
  spinner: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    border: '4px solid rgba(99,102,241,0.15)',
    borderTopColor: 'var(--accent-primary)',
    animation: 'spin 0.8s linear infinite',
  },
  processingText: {
    color: 'var(--text-secondary)',
    fontSize: '1rem',
    textAlign: 'center',
  },
  processingSubtext: {
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    textAlign: 'center',
    marginTop: '0.25rem',
  },
  successWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 0 0.5rem',
    textAlign: 'center',
  },
  confetti: {
    fontSize: '3.5rem',
    animation: 'bounce 0.6s ease',
  },
  successAmount: {
    fontSize: '2rem',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #10b981, #34d399)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  successMsg: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    lineHeight: 1.5,
  },
  successNote: {
    color: 'var(--text-muted)',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
  },
  doneBtn: {
    width: '100%',
    padding: '0.9rem',
    background: 'linear-gradient(135deg, #10b981, #059669)',
    border: 'none',
    borderRadius: '10px',
    color: 'white',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.5rem',
    fontFamily: 'inherit',
  },
};

const keyframes = `
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(30px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes bounce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.18); } }
`;

const UPI_REGEX = /^[\w.\-+]+@[a-zA-Z]{3,}$/;

export default function WithdrawModal({ xpBalance = 0, onClose, onWithdraw }) {
  const [step, setStep] = useState(1); // 1=amount, 2=upi, 3=processing, 4=success
  const [xpAmount, setXpAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [amountError, setAmountError] = useState('');
  const [upiError, setUpiError] = useState('');

  const xpNum = parseInt(xpAmount, 10) || 0;
  const inrAmount = (xpNum / 100).toFixed(2);

  // Keyboard close
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && step !== 3) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [step, onClose]);

  // Auto advance from processing → success
  useEffect(() => {
    if (step === 3) {
      const t = setTimeout(() => setStep(4), 2800);
      return () => clearTimeout(t);
    }
  }, [step]);

  // When success fires callback
  useEffect(() => {
    if (step === 4) {
      onWithdraw?.(xpNum);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const handleAmountNext = useCallback(() => {
    if (xpNum < 500) {
      setAmountError('Minimum withdrawal is 500 XP (₹5)');
      return;
    }
    if (xpNum > xpBalance) {
      setAmountError(`You only have ${xpBalance} XP`);
      return;
    }
    setAmountError('');
    setStep(2);
  }, [xpNum, xpBalance]);

  const handleUpiNext = useCallback(() => {
    if (!UPI_REGEX.test(upiId.trim())) {
      setUpiError('Enter a valid UPI ID (e.g. yourname@upi)');
      return;
    }
    setUpiError('');
    setStep(3);
  }, [upiId]);

  return (
    <>
      <style>{keyframes}</style>
      <div style={styles.overlay} onClick={(e) => { if (e.target === e.currentTarget && step !== 3) onClose(); }}>
        <div style={styles.modal} role="dialog" aria-modal="true" aria-label="Withdraw XP as INR">

          {/* Close button (hidden during processing) */}
          {step !== 3 && (
            <button style={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
          )}

          {/* Step dots */}
          <div style={styles.dotsRow} aria-label={`Step ${step} of 4`}>
            {[1, 2, 3, 4].map((s) => (
              <div key={s} style={styles.dot(s === step)} />
            ))}
          </div>

          {/* ── Step 1: Amount ── */}
          {step === 1 && (
            <>
              <div style={styles.heading}>Withdraw XP</div>
              <div style={styles.subtext}>Convert your XP to real money via UPI</div>

              <div style={styles.balancePill}>
                <div>
                  <div style={styles.balanceLabel}>Your Balance</div>
                  <div style={styles.balanceValue}>{xpBalance.toLocaleString()} XP</div>
                </div>
                <div>
                  <div style={styles.inrValue}>≈ ₹{(xpBalance / 100).toFixed(2)}</div>
                  <div style={{ ...styles.balanceLabel, textAlign: 'right' }}>available</div>
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label} htmlFor="xp-amount">XP to Withdraw</label>
                <input
                  id="xp-amount"
                  type="number"
                  min="500"
                  max={xpBalance}
                  placeholder="e.g. 500"
                  value={xpAmount}
                  onChange={(e) => { setXpAmount(e.target.value); setAmountError(''); }}
                  style={styles.input(!!amountError)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAmountNext(); }}
                />
                {xpNum >= 100 && (
                  <div style={styles.conversionRow}>
                    <span>💰</span>
                    <span>{xpNum} XP = ₹{inrAmount}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(1 INR = 100 XP)</span>
                  </div>
                )}
                {amountError && <div style={styles.errorText}>⚠ {amountError}</div>}
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Minimum: 500 XP (₹5) · Maximum: {xpBalance.toLocaleString()} XP
              </div>

              <button style={styles.primaryBtn(!xpAmount || xpNum < 500 || xpNum > xpBalance)} onClick={handleAmountNext}>
                Continue →
              </button>
            </>
          )}

          {/* ── Step 2: UPI ID ── */}
          {step === 2 && (
            <>
              <div style={styles.heading}>Enter UPI ID</div>
              <div style={styles.subtext}>₹{inrAmount} will be sent to your UPI address</div>

              <div style={styles.upiHint}>
                💡 Accepted formats: <strong>username@bankname</strong>, e.g. <em>john@okicici</em>, <em>9876543210@paytm</em>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label} htmlFor="upi-id">UPI ID</label>
                <input
                  id="upi-id"
                  type="text"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => { setUpiId(e.target.value); setUpiError(''); }}
                  style={styles.upiInput(!!upiError)}
                  autoComplete="off"
                  spellCheck={false}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleUpiNext(); }}
                />
                {upiError && <div style={styles.errorText}>⚠ {upiError}</div>}
                {UPI_REGEX.test(upiId.trim()) && (
                  <div style={{ color: 'var(--success)', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                    ✓ Valid UPI ID
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  style={{ ...styles.primaryBtn(false), background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onClick={() => setStep(1)}
                >
                  ← Back
                </button>
                <button style={styles.primaryBtn(!upiId)} onClick={handleUpiNext}>
                  Confirm
                </button>
              </div>
            </>
          )}

          {/* ── Step 3: Processing ── */}
          {step === 3 && (
            <div style={styles.spinnerWrap}>
              <div style={styles.spinner} />
              <div>
                <div style={styles.processingText}>Contacting payment gateway...</div>
                <div style={styles.processingSubtext}>Please wait, do not close this window</div>
              </div>
              <div style={{
                background: 'rgba(99,102,241,0.06)',
                border: '1px solid rgba(99,102,241,0.15)',
                borderRadius: '10px',
                padding: '0.75rem 1.25rem',
                textAlign: 'center',
              }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Sending</div>
                <div style={{ color: 'var(--accent-secondary)', fontWeight: 700, fontSize: '1.1rem' }}>
                  ₹{inrAmount} → {upiId}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 4: Success ── */}
          {step === 4 && (
            <>
              <div style={styles.successWrap}>
                <div style={styles.confetti}>🎉</div>
                <div style={styles.successAmount}>₹{inrAmount} Sent!</div>
                <div style={styles.successMsg}>
                  Payment dispatched to <strong style={{ color: 'var(--text-primary)' }}>{upiId}</strong>
                </div>
                <div style={styles.successNote}>(Simulated) · Usually arrives within 1–2 hours</div>

                <div style={{
                  display: 'flex',
                  gap: '1.5rem',
                  marginTop: '0.5rem',
                  fontSize: '1.6rem',
                }}>
                  🎉 💸 🥳
                </div>
              </div>

              <div style={{
                background: 'rgba(16,185,129,0.06)',
                border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                textAlign: 'center',
              }}>
                {xpNum.toLocaleString()} XP deducted from your balance
              </div>

              <button style={styles.doneBtn} onClick={onClose}>
                Done 🎊
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
