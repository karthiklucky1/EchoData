import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/LocalizationContext';

const MOCK_PLAYERS = [
  { id: '1', handle: 'NeonPhoenix', level: 12, game: 'echoData: Core', online: true },
  { id: '2', handle: 'VortexTiger', level: 22, game: 'echoData: Core', online: true },
  { id: '3', handle: 'CipherBlade', level: 14, game: 'echoData: Core', online: true },
  { id: '4', handle: 'QuantumNova', level: 11, game: 'echoData: Core', online: false },
  { id: '5', handle: 'SolarRaptor', level: 16, game: 'echoData: Core', online: true },
  { id: '6', handle: 'DeltaShadow', level: 9,  game: 'echoData: Core', online: true },
];

export default function SocialLobby({ onStartMatch, profile, onOpenDM }) {
  const { t, locale, setLocale } = useTranslation();
  const [players, setPlayers] = useState(MOCK_PLAYERS);
  const [searchQuery, setSearchQuery] = useState('');

  const getTierFromLevel = (lvl) => {
    if (lvl >= 20) return 'Purple';
    if (lvl >= 10) return 'Gold';
    return 'Silver';
  };

  const filteredPlayers = players.filter(p =>
    p.handle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Periodically toggle player online status to simulate real-time network activity
  useEffect(() => {
    const interval = setInterval(() => {
      setPlayers(prev => prev.map(p => {
        if (Math.random() > 0.7 && p.id !== '1' && p.id !== '2') {
          return { ...p, online: !p.online };
        }
        return p;
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const level = profile?.hatchling_level || 1;
  const stakedPoints = profile?.xp_points || 0;

  // Calculate Egg Tier and Visual styles
  const eggTier = getTierFromLevel(level);
  let eggColor = 'linear-gradient(180deg, #94a3b8, #cbd5e1)';
  let eggGlow = 'rgba(6, 182, 212, 0.25)';
  if (eggTier === 'Gold') {
    eggColor = 'linear-gradient(180deg, #d97706, #fbbf24)';
    eggGlow = 'rgba(245, 158, 11, 0.4)';
  } else if (eggTier === 'Purple') {
    eggColor = 'linear-gradient(180deg, #7c3aed, #c084fc)';
    eggGlow = 'rgba(168, 85, 247, 0.5)';
  }

  // Calculate level progress (assumes 10k XP per level)
  const xpInCurrentLevel = stakedPoints % 10000;
  const levelProgressPct = Math.round((xpInCurrentLevel / 10000) * 100);

  return (
    <div style={{ width: '100%' }}>
      <div className="dashboard-layout" style={{ width: '100%' }}>
        
        {/* Community Lobby Card */}
        <div className="premium-glass-panel" style={{ padding: '2rem', borderRadius: '24px', position: 'relative' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                {t('community_lobby')}
              </h2>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {filteredPlayers.filter(p => p.online).length + 2450} {t('online_count')}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 160px', minWidth: '140px' }}>
                <input
                  type="text"
                  placeholder="Search players..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.25)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '0.4rem 0.75rem 0.4rem 1.8rem',
                    color: '#fff',
                    fontSize: '0.8rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                <span style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  🔍
                </span>
              </div>

              {/* Quick Language Selector */}
              <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                {['en', 'hi', 'es'].map(l => (
                  <button
                    key={l}
                    onClick={() => setLocale(l)}
                    style={{
                      background: locale === l ? 'var(--accent-primary, #6366f1)' : 'rgba(255,255,255,0.05)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '0.25rem 0.5rem',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      fontWeight: '600'
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
            {filteredPlayers.map(player => (
              <div
                key={player.id}
                className="premium-glass-panel"
                style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  background: 'rgba(255,255,255,0.01)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>👤</span>
                      <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{player.handle}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Level {player.level}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: player.online ? 'var(--success, #10b981)' : '#4b5563',
                      display: 'inline-block'
                    }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {player.online ? t('online_count') : 'Offline'}
                    </span>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.5rem', marginBottom: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Current game: {player.game}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="premium-btn"
                    disabled={!player.online}
                    onClick={() => onStartMatch && onStartMatch(player)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      fontSize: '0.8rem',
                      opacity: player.online ? 1 : 0.5,
                      cursor: player.online ? 'pointer' : 'not-allowed'
                    }}
                  >
                    ⚔️ {t('challenge')}
                  </button>
                  <button
                    className="premium-btn premium-btn-secondary"
                    onClick={() => onOpenDM && onOpenDM(player)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      fontSize: '0.8rem'
                    }}
                  >
                    💬 Message
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side Panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* My Hatchling Card */}
          <div className="premium-glass-panel" style={{ padding: '1.5rem', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 1rem 0' }}>
              {t('my_hatchling')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(5, 11, 20, 0.4)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1.5rem 1rem' }}>
              {/* Glassmorphism Filling Egg Visual */}
              <div style={{
                width: '100px',
                height: '130px',
                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                border: '2px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.02)',
                boxShadow: `0 0 25px ${eggGlow}, inset 0 0 15px rgba(255,255,255,0.05)`,
                marginBottom: '1rem',
                position: 'relative',
                overflow: 'hidden',
                animation: 'float 4s infinite ease-in-out'
              }}>
                {/* Dynamically rising liquid fill based on progress */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: `${levelProgressPct}%`,
                  background: eggColor,
                  transition: 'height 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                  opacity: 0.8,
                  boxShadow: `inset 0 4px 10px rgba(255,255,255,0.3)`
                }} />
                {/* Visual gloss overlay */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  left: '15px',
                  width: '20px',
                  height: '35px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.15)',
                  transform: 'rotate(-25deg)',
                  zIndex: 2
                }} />
              </div>
              <div style={{ fontWeight: '800', color: '#fff', fontSize: '1.1rem' }}>{t('echo_egg')}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>LEVEL {level}</div>
              
              <div style={{
                background: eggTier === 'Purple' ? 'rgba(168,85,247,0.15)' : eggTier === 'Gold' ? 'rgba(245,158,11,0.15)' : 'rgba(6,182,212,0.15)',
                color: eggTier === 'Purple' ? '#c084fc' : eggTier === 'Gold' ? '#fbbf24' : '#06b6d4',
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: '700',
                marginTop: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                {eggTier} Egg
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', padding: '0 0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Level Progress</span>
              <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{levelProgressPct}%</span>
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden', marginTop: '0.5rem' }}>
              <div style={{ height: '100%', width: `${levelProgressPct}%`, background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Global Rankings Leaderboard */}
      <div className="premium-glass-panel" style={{ marginTop: '2rem', padding: '2rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '-0.01em' }}>
          🏆 Global Rankings Leaderboard
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="lobby-leaderboard-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '480px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '600' }}>Rank</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '600' }}>User</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '600' }}>Egg Tier</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '600' }}>Level</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '600' }}>Streak</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '600', textAlign: 'right' }}>Total XP</th>
              </tr>
            </thead>
            <tbody>
              {[
                { rank: 1, user: 'VortexTiger', level: 22, streak: '12', xp: 243200, self: false },
                { rank: 2, user: 'SolarRaptor', level: 16, streak: '9', xp: 161500, self: false },
                { rank: 3, user: 'You', level: level, streak: `${profile?.current_streak || 14}`, xp: stakedPoints, self: true },
                { rank: 4, user: 'CipherBlade', level: 14, streak: '5', xp: 144000, self: false },
                { rank: 5, user: 'NeonPhoenix', level: 12, streak: '8', xp: 121500, self: false },
                { rank: 6, user: 'QuantumNova', level: 11, streak: '0', xp: 111000, self: false },
                { rank: 7, user: 'DeltaShadow', level: 9,  streak: '3', xp: 98500,  self: false },
              ]
                .sort((a, b) => b.xp - a.xp)
                .map(item => ({ ...item, tier: item.self ? eggTier : getTierFromLevel(item.level) }))
                .map((item, idx) => (
                  <tr
                    key={idx}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      background: item.self ? 'rgba(99,102,241,0.06)' : 'transparent',
                      fontWeight: item.self ? '700' : '400',
                      fontSize: '0.9rem',
                      transition: 'background 0.2s',
                    }}
                  >
                    <td style={{ padding: '1rem', color: idx === 0 ? 'var(--accent-secondary)' : 'var(--text-primary)' }}>
                      #{idx + 1}
                    </td>
                    <td style={{ padding: '1rem', color: item.self ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                      {item.user} {item.self && ' (You)'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        background: item.tier === 'Purple' ? 'rgba(168,85,247,0.15)' : item.tier === 'Gold' ? 'rgba(245,158,11,0.15)' : 'rgba(6,182,212,0.15)',
                        color: item.tier === 'Purple' ? '#c084fc' : item.tier === 'Gold' ? '#fbbf24' : '#06b6d4',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        textTransform: 'uppercase'
                      }}>
                        {item.tier}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>Lvl {item.level}</td>
                    <td style={{ padding: '1rem' }}>{item.streak} days 🔥</td>
                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {item.xp.toLocaleString()} XP
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @media (max-width: 640px) {
          .lobby-leaderboard-table { font-size: 0.78rem !important; }
          .lobby-leaderboard-table th,
          .lobby-leaderboard-table td { padding: 0.6rem 0.6rem !important; }
        }
      `}</style>
    </div>
  );
}
