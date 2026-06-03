import { useState, useEffect, useCallback } from 'react';

const SKINS = [
  {
    id: 'default',
    name: 'Standard Egg',
    cost: 0,
    emoji: '🥚',
    description: 'The classic hatchling.',
    glowColor: 'rgba(148,163,184,0.5)',
    glowStyle: {},
  },
  {
    id: 'golden',
    name: 'Golden Egg',
    cost: 300,
    emoji: '🥚',
    description: 'Shimmering with fortune.',
    glowColor: 'rgba(245,158,11,0.6)',
    glowStyle: { filter: 'drop-shadow(0 0 12px #f59e0b)' },
    tintColor: '#f59e0b',
  },
  {
    id: 'dragon',
    name: 'Dragon Egg',
    cost: 500,
    emoji: '🐉',
    description: 'Born of fire & legend.',
    glowColor: 'rgba(239,68,68,0.6)',
    glowStyle: { filter: 'drop-shadow(0 0 12px #ef4444)' },
    tintColor: '#ef4444',
  },
  {
    id: 'neon',
    name: 'Neon Egg',
    cost: 400,
    emoji: '🥚',
    description: 'Electric dreams.',
    glowColor: 'rgba(6,182,212,0.6)',
    glowStyle: { filter: 'drop-shadow(0 0 12px #06b6d4)' },
    tintColor: '#06b6d4',
  },
  {
    id: 'crystal',
    name: 'Crystal Egg',
    cost: 600,
    emoji: '💎',
    description: 'Faceted perfection.',
    glowColor: 'rgba(59,130,246,0.6)',
    glowStyle: { filter: 'drop-shadow(0 0 12px #3b82f6)' },
    tintColor: '#3b82f6',
  },
  {
    id: 'rainbow',
    name: 'Rainbow Egg',
    cost: 800,
    emoji: '🌈',
    description: 'All the colours of glory.',
    glowColor: 'rgba(168,85,247,0.5)',
    glowStyle: { animation: 'rainbowGlow 2s linear infinite' },
    isRainbow: true,
  },
];

const keyframes = `
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(24px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes rainbowGlow {
  0%   { filter: drop-shadow(0 0 12px #ef4444); }
  17%  { filter: drop-shadow(0 0 12px #f59e0b); }
  33%  { filter: drop-shadow(0 0 12px #10b981); }
  50%  { filter: drop-shadow(0 0 12px #06b6d4); }
  67%  { filter: drop-shadow(0 0 12px #3b82f6); }
  83%  { filter: drop-shadow(0 0 12px #a855f7); }
  100% { filter: drop-shadow(0 0 12px #ef4444); }
}
@keyframes rainbowBorder {
  0%   { border-color: #ef4444; box-shadow: 0 0 16px rgba(239,68,68,0.3); }
  17%  { border-color: #f59e0b; box-shadow: 0 0 16px rgba(245,158,11,0.3); }
  33%  { border-color: #10b981; box-shadow: 0 0 16px rgba(16,185,129,0.3); }
  50%  { border-color: #06b6d4; box-shadow: 0 0 16px rgba(6,182,212,0.3); }
  67%  { border-color: #3b82f6; box-shadow: 0 0 16px rgba(59,130,246,0.3); }
  83%  { border-color: #a855f7; box-shadow: 0 0 16px rgba(168,85,247,0.3); }
  100% { border-color: #ef4444; box-shadow: 0 0 16px rgba(239,68,68,0.3); }
}
@keyframes popIn { 0% { transform: scale(0.8); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
`;

const LS_KEY = 'echo_skins_owned';

function getOwnedSkins() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : ['default'];
  } catch {
    return ['default'];
  }
}

function saveOwnedSkins(skins) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(skins));
  } catch {}
}

export default function SkinShop({ currentSkin = 'default', xpBalance = 0, onPurchase, onClose }) {
  const [ownedSkins, setOwnedSkins] = useState(getOwnedSkins);
  const [equippedSkin, setEquippedSkin] = useState(currentSkin);
  const [toast, setToast] = useState(null);

  const showToast = (msg, color = 'var(--success)') => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2500);
  };

  // Keyboard close
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleAction = useCallback((skin) => {
    const isOwned = ownedSkins.includes(skin.id);
    const canAfford = xpBalance >= skin.cost;

    if (isOwned || skin.cost === 0) {
      // Equip
      setEquippedSkin(skin.id);
      onPurchase?.(skin.id, 0);
      showToast(`✓ ${skin.name} equipped!`, 'var(--success)');
      return;
    }

    if (!canAfford) return;

    // Purchase
    const updated = [...ownedSkins, skin.id];
    setOwnedSkins(updated);
    saveOwnedSkins(updated);
    setEquippedSkin(skin.id);
    onPurchase?.(skin.id, skin.cost);
    showToast(`🎉 ${skin.name} unlocked!`, 'var(--accent-secondary)');
  }, [ownedSkins, xpBalance, onPurchase]);

  return (
    <>
      <style>{keyframes}</style>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          animation: 'fadeIn 0.2s ease',
        }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      >
        <div
          style={{
            background: 'linear-gradient(160deg, rgba(18,24,36,0.97) 0%, rgba(9,13,22,0.99) 100%)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '22px',
            boxShadow: '0 28px 80px rgba(0,0,0,0.65)',
            width: '100%',
            maxWidth: '520px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '1.75rem',
            position: 'relative',
            animation: 'slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Skin Shop"
        >
          {/* Close */}
          <button
            onClick={onClose}
            aria-label="Close shop"
            style={{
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
            }}
          >
            ✕
          </button>

          {/* Header */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{
              fontSize: '1.4rem',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #fff, var(--accent-primary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              🥚 Skin Shop
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Dress up your hatchling
            </div>
          </div>

          {/* XP Balance chip */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: '20px',
            padding: '0.4rem 1rem',
            marginBottom: '1.5rem',
            fontSize: '0.85rem',
            color: 'var(--accent-primary)',
            fontWeight: 600,
          }}>
            ⚡ {xpBalance.toLocaleString()} XP available
          </div>

          {/* 2-column grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.875rem',
          }}>
            {SKINS.map((skin) => {
              const isOwned = ownedSkins.includes(skin.id) || skin.cost === 0;
              const isEquipped = equippedSkin === skin.id;
              const canAfford = xpBalance >= skin.cost;

              let cardBorderStyle = {};
              if (isEquipped && skin.isRainbow) {
                cardBorderStyle = { animation: 'rainbowBorder 2s linear infinite' };
              } else if (isEquipped) {
                cardBorderStyle = {
                  borderColor: skin.tintColor || 'var(--success)',
                  boxShadow: `0 0 16px ${skin.glowColor || 'rgba(16,185,129,0.3)'}`,
                };
              }

              return (
                <div
                  key={skin.id}
                  style={{
                    background: isEquipped
                      ? 'rgba(255,255,255,0.04)'
                      : 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: '14px',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.5rem',
                    position: 'relative',
                    transition: 'all 0.25s',
                    ...cardBorderStyle,
                  }}
                >
                  {/* Equipped badge */}
                  {isEquipped && (
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: 'var(--success)',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      animation: 'popIn 0.4s ease',
                    }}>
                      ✓
                    </div>
                  )}

                  {/* Glow preview circle */}
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    marginBottom: '0.25rem',
                    boxShadow: `0 0 20px ${skin.glowColor}`,
                    ...skin.glowStyle,
                  }}>
                    {skin.emoji}
                  </div>

                  {/* Name */}
                  <div style={{
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textAlign: 'center',
                  }}>
                    {skin.name}
                  </div>

                  {/* Description */}
                  <div style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    lineHeight: 1.4,
                  }}>
                    {skin.description}
                  </div>

                  {/* Cost */}
                  <div style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: skin.cost === 0 ? 'var(--success)' : 'var(--accent-secondary)',
                  }}>
                    {skin.cost === 0 ? 'Free' : `⚡ ${skin.cost} XP`}
                  </div>

                  {/* Button */}
                  {isEquipped ? (
                    <div style={{
                      width: '100%',
                      padding: '0.5rem',
                      textAlign: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--success)',
                      background: 'rgba(16,185,129,0.08)',
                      border: '1px solid rgba(16,185,129,0.2)',
                      borderRadius: '8px',
                    }}>
                      ✓ Equipped
                    </div>
                  ) : isOwned ? (
                    <button
                      onClick={() => handleAction(skin)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        transition: 'all 0.2s',
                      }}
                    >
                      Equip
                    </button>
                  ) : !canAfford ? (
                    <div style={{
                      width: '100%',
                      padding: '0.5rem',
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.25)',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      borderRadius: '8px',
                    }}>
                      Need more XP
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAction(skin)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: 'white',
                        background: 'linear-gradient(135deg, var(--accent-primary), #818cf8)',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        transition: 'all 0.2s',
                      }}
                    >
                      Buy — {skin.cost} XP
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div style={{
            position: 'fixed',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15,20,30,0.95)',
            border: `1px solid ${toast.color}`,
            borderRadius: '10px',
            padding: '0.75rem 1.5rem',
            color: toast.color,
            fontWeight: 600,
            fontSize: '0.875rem',
            boxShadow: `0 8px 24px rgba(0,0,0,0.5)`,
            zIndex: 10000,
            whiteSpace: 'nowrap',
            animation: 'slideUp 0.25s ease',
          }}>
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}
