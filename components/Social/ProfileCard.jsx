import React, { useState } from 'react';

function getHatchlingEmoji(level) {
  if (level >= 20) return '🐉';
  if (level >= 15) return '🦅';
  if (level >= 10) return '🐣';
  if (level >= 5)  return '🥚';
  return '🥚';
}

function getAvatarGradient(tier) {
  if (tier === 'Purple') return 'linear-gradient(135deg, #7c3aed, #c084fc)';
  if (tier === 'Gold')   return 'linear-gradient(135deg, #d97706, #fbbf24)';
  return 'linear-gradient(135deg, #0891b2, #e2e8f0)';
}

function getTierColor(tier) {
  if (tier === 'Purple') return { bg: 'rgba(168,85,247,0.15)', color: '#c084fc' };
  if (tier === 'Gold')   return { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24' };
  return { bg: 'rgba(6,182,212,0.15)', color: '#06b6d4' };
}

const ALL_BADGES = [
  { emoji: '🎙️', label: 'Voice Pro',        condition: p => (p.hatchling_level || 1) >= 3  },
  { emoji: '🔥', label: '7-Day Streak',     condition: p => (p.current_streak  || 0) >= 7  },
  { emoji: '⚡', label: 'Speed Champ',       condition: p => (p.hatchling_level || 1) >= 10 },
  { emoji: '🏆', label: 'Tournament Winner', condition: p => (p.hatchling_level || 1) >= 15 },
];

export default function ProfileCard({ profile }) {
  const [copied, setCopied] = useState(false);

  const handle    = profile?.handle     || profile?.username || 'EchoUser';
  const fullName  = profile?.full_name  || profile?.name     || 'Echo Player';
  const level     = profile?.hatchling_level || 1;
  const xp        = profile?.xp_points  || 0;
  const tier      = level >= 20 ? 'Purple' : level >= 10 ? 'Gold' : 'Silver';

  const avatarGradient = getAvatarGradient(tier);
  const tierStyle      = getTierColor(tier);
  const hatchEmoji     = getHatchlingEmoji(level);
  const earnedBadges   = ALL_BADGES.filter(b => b.condition(profile || {})).slice(0, 4);

  // XP bar: 10 000 XP per level
  const xpInLevel    = xp % 10000;
  const xpPct        = Math.min(100, Math.round((xpInLevel / 10000) * 100));
  // Initials
  const initials     = (fullName || handle).split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const mockProfileURL = `https://echodata.app/profile/${handle}`;

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Check out my EchoData profile! 🎙️\n@${handle} • Level ${level} • ${tier} Tier\n${mockProfileURL}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(mockProfileURL).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '20px',
      padding: '1.75rem 1.5rem',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '1.1rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute',
        top: '-40px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '200px',
        height: '200px',
        borderRadius: '50%',
        background: tier === 'Purple'
          ? 'radial-gradient(circle, rgba(168,85,247,0.12), transparent 70%)'
          : tier === 'Gold'
          ? 'radial-gradient(circle, rgba(245,158,11,0.10), transparent 70%)'
          : 'radial-gradient(circle, rgba(6,182,212,0.08), transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Avatar Circle */}
      <div style={{ position: 'relative' }}>
        <div style={{
          width: '82px',
          height: '82px',
          borderRadius: '50%',
          background: avatarGradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8rem',
          fontWeight: '900',
          color: '#fff',
          boxShadow: tier === 'Purple'
            ? '0 0 24px rgba(168,85,247,0.45)'
            : tier === 'Gold'
            ? '0 0 24px rgba(245,158,11,0.40)'
            : '0 0 24px rgba(6,182,212,0.30)',
          letterSpacing: '-0.02em',
          position: 'relative',
          zIndex: 1,
        }}>
          {initials}
        </div>
        {/* Hatchling emoji badge */}
        <div style={{
          position: 'absolute',
          bottom: '-4px',
          right: '-4px',
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: 'var(--bg-secondary, #121824)',
          border: '2px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.9rem',
          zIndex: 2,
        }}>
          {hatchEmoji}
        </div>
      </div>

      {/* Name & Handle */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1.2 }}>
          {fullName}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
          @{handle}
        </div>
      </div>

      {/* Badges Row */}
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {/* Level badge */}
        <span style={{
          background: 'rgba(99,102,241,0.15)',
          color: '#818cf8',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '999px',
          padding: '0.2rem 0.65rem',
          fontSize: '0.72rem',
          fontWeight: '700',
          letterSpacing: '0.04em',
        }}>
          ⭐ Level {level}
        </span>
        {/* Tier badge */}
        <span style={{
          background: tierStyle.bg,
          color: tierStyle.color,
          border: `1px solid ${tierStyle.color}44`,
          borderRadius: '999px',
          padding: '0.2rem 0.65rem',
          fontSize: '0.72rem',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}>
          {tier} Tier
        </span>
      </div>

      {/* XP Bar */}
      <div style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600' }}>XP Progress</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '700' }}>
            {xp.toLocaleString()} XP · {xpPct}%
          </span>
        </div>
        <div style={{
          height: '6px',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: '999px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${xpPct}%`,
            background: `linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))`,
            borderRadius: '999px',
            transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
          }} />
        </div>
      </div>

      {/* Earned Badges */}
      {earnedBadges.length > 0 && (
        <div style={{ width: '100%' }}>
          <div style={{ fontSize: '0.65rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.6rem' }}>
            Earned Badges
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {earnedBadges.map(badge => (
              <div
                key={badge.label}
                title={badge.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '0.3rem 0.6rem',
                  fontSize: '0.75rem',
                  color: 'var(--text-primary)',
                  fontWeight: '600',
                }}
              >
                <span style={{ fontSize: '0.9rem' }}>{badge.emoji}</span>
                {badge.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '0.6rem', width: '100%' }}>
        <button
          onClick={handleShareWhatsApp}
          style={{
            flex: 1,
            background: 'linear-gradient(135deg, #25d366, #128c7e)',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            padding: '0.65rem 0.75rem',
            fontSize: '0.78rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            transition: 'opacity 0.2s, transform 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <span style={{ fontSize: '1rem' }}>💬</span>
          Share on WhatsApp
        </button>
        <button
          onClick={handleCopyLink}
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.04)',
            color: copied ? '#10b981' : 'var(--text-primary)',
            border: copied ? '1px solid rgba(16,185,129,0.4)' : '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '0.65rem 0.75rem',
            fontSize: '0.78rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            transition: 'all 0.2s',
          }}
        >
          <span style={{ fontSize: '1rem' }}>{copied ? '✓' : '🔗'}</span>
          {copied ? 'Copied!' : 'Copy Profile Link'}
        </button>
      </div>
    </div>
  );
}
