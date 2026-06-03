import React from 'react';

export default function WalletPanel({ available, pending, lifetime, history }) {
  return (
    <div className="premium-glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>Wallet</h3>
        <button className="premium-btn" style={{ padding: '0.4rem 1rem', width: 'auto', fontSize: '0.85rem' }} disabled={available < 10}>
          Withdraw
        </button>
      </div>

      {/* Balance */}
      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid var(--border-subtle)' }}>
        <div className="premium-label" style={{ fontSize: '0.85rem' }}>Available Balance</div>
        <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          ${available.toFixed(2)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--warning)' }}>Pending: ${pending.toFixed(2)}</span>
          <span style={{ color: 'var(--text-secondary)' }}>Lifetime: ${lifetime.toFixed(2)}</span>
        </div>
      </div>

      {/* Transactions — fixed height scrollable */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
        <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>Recent Transactions</h4>
        {history.length > 0 && (
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{history.length} total</span>
        )}
      </div>

      <div style={{
        height: '220px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.45rem',
        paddingRight: '4px',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255,255,255,0.1) transparent',
      }}>
        {history.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No transactions yet
          </div>
        ) : history.map((tx, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.65rem 0.85rem', flexShrink: 0,
            background: 'rgba(255,255,255,0.02)', borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {tx.desc}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{tx.date}</div>
            </div>
            <div style={{
              fontWeight: '700', fontSize: '0.88rem', marginLeft: '0.75rem', whiteSpace: 'nowrap',
              color: tx.amount > 0 ? (tx.status === 'pending' ? 'var(--warning)' : 'var(--success)') : 'var(--text-primary)',
            }}>
              {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
              {tx.status === 'pending' && (
                <span style={{ fontSize: '0.62rem', marginLeft: '0.3rem', opacity: 0.65 }}>pending</span>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
