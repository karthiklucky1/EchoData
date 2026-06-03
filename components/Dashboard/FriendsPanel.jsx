import React, { useState } from 'react';

const MOCK_FRIENDS = [
  { id: '2', name: 'VortexTiger', level: 22, online: true, status: 'Active', game: 'echoData: Core' },
  { id: '5', name: 'SolarRaptor', level: 16, online: true, status: 'Idle', game: 'echoData: Core' },
  { id: '1', name: 'NeonPhoenix', level: 12, online: true, status: 'Active', game: 'echoData: Core' },
  { id: '6', name: 'DeltaShadow', level: 9, online: false, status: 'Offline', game: 'echoData: Core' }
];

const getTierFromLevel = (lvl) => {
  if (lvl >= 20) return 'Purple';
  if (lvl >= 10) return 'Gold';
  return 'Silver';
};

export default function FriendsPanel({ onOpenDM, onStartMatch }) {
  const [searchQuery, setSearchQuery] = useState('');

  const getStatusColor = (friend) => {
    if (!friend.online) return '#4b5563'; // Offline
    if (friend.status === 'Idle') return '#f59e0b'; // Idle
    return 'var(--success, #10b981)'; // Active
  };

  const getTierColors = (tier) => {
    if (tier === 'Purple') return { bg: 'rgba(168, 85, 247, 0.15)', text: '#c084fc' };
    if (tier === 'Gold') return { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24' };
    return { bg: 'rgba(6, 182, 212, 0.15)', text: '#06b6d4' }; // Silver
  };

  const filteredFriends = MOCK_FRIENDS.filter((friend) =>
    friend.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="premium-glass-panel animate-fade-in" style={{ padding: '2rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
            👥 Friends List
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Showcasing {filteredFriends.filter(f => f.online).length} active connections online.
          </p>
        </div>
        <div style={{ position: 'relative', width: '100%', maxWidth: '300px', flex: '1 1 200px' }}>
          <input
            type="text"
            placeholder="Search friends by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.25)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '0.6rem 1rem 0.6rem 2.2rem',
              color: '#fff',
              fontSize: '0.85rem',
              outline: 'none',
              transition: 'all 0.3s ease'
            }}
          />
          <span style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            🔍
          </span>
        </div>
      </div>

      {/* Friends Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '1.25rem' }}>
        {filteredFriends.map((friend) => {
          const tier = getTierFromLevel(friend.level);
          const tierStyle = getTierColors(tier);
          const initials = friend.name.slice(0, 2).toUpperCase();
          
          return (
            <div
              key={friend.id}
              className="premium-glass-panel"
              style={{
                padding: '1.5rem',
                borderRadius: '20px',
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                transition: 'all 0.3s ease'
              }}
            >
              {/* Giant Avatar Circle with Status Ring */}
              <div style={{
                position: 'relative',
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--bg-secondary), var(--border-subtle))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
                border: `2px solid ${getStatusColor(friend)}`,
                boxShadow: `0 0 15px ${getStatusColor(friend)}33`
              }}>
                <span style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-secondary)' }}>
                  {initials}
                </span>
                <span style={{
                  position: 'absolute', bottom: 0, right: 0, width: '12px', height: '12px', borderRadius: '50%',
                  background: getStatusColor(friend),
                  border: '2px solid var(--bg-primary)'
                }} />
              </div>

              {/* Handle */}
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#fff', margin: '0 0 0.25rem 0' }}>
                {friend.name}
              </h3>

              {/* Status details */}
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>• {friend.status}</span>
                {friend.online && <span style={{ color: 'var(--text-muted)' }}>({friend.game})</span>}
              </div>

              {/* Stats badges */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <span style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: '700'
                }}>
                  Lvl {friend.level}
                </span>
                <span style={{
                  background: tierStyle.bg,
                  color: tierStyle.text,
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em'
                }}>
                  {tier} Tier
                </span>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                <button
                  className="premium-btn premium-btn-secondary"
                  onClick={() => onOpenDM && onOpenDM({ id: friend.id, handle: friend.name, online: friend.online, level: friend.level, game: friend.game })}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.8rem',
                    borderRadius: '10px'
                  }}
                >
                  💬 Message
                </button>
                <button
                  className="premium-btn"
                  disabled={!friend.online}
                  onClick={() => onStartMatch && onStartMatch({ id: friend.id, handle: friend.name, online: friend.online, level: friend.level, game: friend.game }, 200)}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.8rem',
                    borderRadius: '10px',
                    opacity: friend.online ? 1 : 0.5,
                    cursor: friend.online ? 'pointer' : 'not-allowed'
                  }}
                >
                  ⚔️ Match
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
