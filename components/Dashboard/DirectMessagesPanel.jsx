import React, { useState, useEffect, useRef } from 'react';

export default function DirectMessagesPanel({
  players = [],
  dmMessages = {},
  setDmMessages,
  activeDmPlayer,
  setActiveDmPlayer,
  onStartMatch
}) {
  const [chatInput, setChatInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  // On mobile: switch between the thread list and the open chat
  const [mobilePane, setMobilePane] = useState('threads'); // 'threads' | 'chat'

  // Track screen width after mount (SSR-safe)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const filteredPlayers = players.filter(p =>
    p.handle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeDmPlayer, dmMessages[activeDmPlayer?.id]?.length]);

  const handleSendMessage = () => {
    if (!chatInput.trim() || !activeDmPlayer) return;
    const playerId = activeDmPlayer.id;
    const newMsg = {
      sender: 'You',
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };
    setDmMessages(prev => ({ ...prev, [playerId]: [...(prev[playerId] || []), newMsg] }));
    setChatInput('');

    setTimeout(() => {
      const replies = {
        '1': "Hey! I am practicing my voice recordings now, let's match up!",
        '2': 'Sounds good. Stake 100 XP or more and challenge me to start a voice debate!',
        '3': "Awesome. Let's coordinate to reach the Purple tier!",
      };
      const replyMsg = {
        sender: activeDmPlayer.handle,
        text: replies[playerId] || "Let's match up for a voice debate task!",
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        isMe: false
      };
      setDmMessages(prev => ({ ...prev, [playerId]: [...(prev[playerId] || []), replyMsg] }));
    }, 1500);
  };

  const openChat = (player) => {
    setActiveDmPlayer(player);
    setMobilePane('chat');
  };

  const getStatusColor = (p) => {
    if (!p.online) return '#4b5563';
    if (p.id === '3' || p.id === '5') return '#f59e0b';
    return 'var(--success, #10b981)';
  };

  const getStatusLabel = (p) => {
    if (!p.online) return 'Offline';
    if (p.id === '3' || p.id === '5') return 'Idle';
    return 'Active now';
  };

  const activeMessages = activeDmPlayer ? dmMessages[activeDmPlayer.id] || [] : [];

  const showThreads = !isMobile || mobilePane === 'threads';
  const showChat    = !isMobile || mobilePane === 'chat';

  return (
    <div
      className="premium-glass-panel animate-fade-in"
      style={{
        padding: 0,
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '300px 1fr',
        height: isMobile ? 'auto' : '600px',
        minHeight: isMobile ? 'unset' : '520px',
        borderRadius: '24px',
        border: '1px solid var(--border-subtle)',
        overflow: 'hidden',
      }}
    >
      {/* ── Thread list ─────────────────────────────────────── */}
      {showThreads && (
        <div style={{
          borderRight: isMobile ? 'none' : '1px solid var(--border-subtle)',
          borderBottom: isMobile ? '1px solid var(--border-subtle)' : 'none',
          background: 'rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          height: isMobile ? '75vh' : '100%',
        }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
              ✉️ Inbox
            </h3>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search chat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'rgba(0,0,0,0.25)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '0.4rem 0.75rem 0.4rem 1.8rem',
                  color: '#fff', fontSize: '0.8rem', outline: 'none',
                }}
              />
              <span style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔍</span>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
            {filteredPlayers.map(player => {
              const threadMsgs = dmMessages[player.id] || [];
              const lastMsg = threadMsgs[threadMsgs.length - 1];
              const isSelected = activeDmPlayer?.id === player.id;
              return (
                <div
                  key={player.id}
                  onClick={() => openChat(player)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.75rem 1rem', borderRadius: '12px',
                    background: isSelected ? 'rgba(255,255,255,0.04)' : 'transparent',
                    border: isSelected ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
                    cursor: 'pointer', transition: 'all 0.2s', marginBottom: '0.25rem'
                  }}
                >
                  <div style={{ position: 'relative', width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--bg-secondary), var(--border-subtle))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-secondary)' }}>
                      {player.handle.slice(0, 2).toUpperCase()}
                    </span>
                    <span style={{ position: 'absolute', bottom: 0, right: 0, width: '8px', height: '8px', borderRadius: '50%', background: getStatusColor(player), border: '1px solid var(--bg-primary)' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.15rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: isSelected ? 'var(--accent-secondary)' : '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {player.handle}
                      </span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', flexShrink: 0, marginLeft: '0.5rem' }}>
                        {lastMsg ? lastMsg.time : 'Just now'}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {lastMsg ? lastMsg.text : 'No messages yet.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Chat pane ────────────────────────────────────────── */}
      {showChat && (
        <div style={{ display: 'flex', flexDirection: 'column', height: isMobile ? '75vh' : '100%' }}>
          {activeDmPlayer ? (
            <>
              {/* Header */}
              <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                  {/* Back arrow — only on mobile */}
                  {isMobile && (
                    <button
                      onClick={() => setMobilePane('threads')}
                      style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1, padding: '0 0.2rem', flexShrink: 0 }}
                      aria-label="Back to inbox"
                    >
                      ‹
                    </button>
                  )}
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.8rem', fontWeight: '800', flexShrink: 0 }}>
                    {activeDmPlayer.handle.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeDmPlayer.handle}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.05rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: getStatusColor(activeDmPlayer), flexShrink: 0 }} />
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{getStatusLabel(activeDmPlayer)}</span>
                    </div>
                  </div>
                </div>
                <button
                  className="premium-btn"
                  disabled={!activeDmPlayer.online}
                  onClick={() => onStartMatch(activeDmPlayer, 200)}
                  style={{ width: 'auto', padding: '0.45rem 0.85rem', fontSize: '0.75rem', background: 'var(--accent-secondary)', opacity: activeDmPlayer.online ? 1 : 0.5, cursor: activeDmPlayer.online ? 'pointer' : 'not-allowed', whiteSpace: 'nowrap', flexShrink: 0 }}
                >
                  ⚔️ Challenge
                </button>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(0,0,0,0.05)' }}>
                {activeMessages.length > 0 ? activeMessages.map((msg, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.isMe ? 'flex-end' : 'flex-start', maxWidth: '80%', alignSelf: msg.isMe ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      background: msg.isMe ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.06))' : 'rgba(255,255,255,0.02)',
                      border: msg.isMe ? '1px solid rgba(99,102,241,0.2)' : '1px solid var(--border-subtle)',
                      borderRadius: msg.isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      padding: '0.6rem 0.95rem', color: msg.isMe ? '#fff' : 'var(--text-secondary)',
                      fontSize: '0.82rem', lineHeight: '1.4'
                    }}>
                      {msg.text}
                    </div>
                    <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: '0.2rem', padding: '0 0.25rem' }}>{msg.time}</span>
                  </div>
                )) : (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', gap: '0.5rem' }}>
                    <span style={{ fontSize: '2.5rem' }}>✉️</span>
                    <span>No messages yet.</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div style={{ padding: '0.85rem 1.25rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '0.6rem', background: 'rgba(255,255,255,0.01)' }}>
                <input
                  type="text"
                  placeholder={`Message ${activeDmPlayer.handle}...`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                  style={{ flex: 1, minWidth: 0, background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '0.65rem 0.9rem', color: '#fff', fontSize: '0.85rem', outline: 'none' }}
                />
                <button
                  className="premium-btn"
                  onClick={handleSendMessage}
                  style={{ width: 'auto', padding: '0.65rem 1.1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '700', flexShrink: 0 }}
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '0.5rem' }}>
              <span style={{ fontSize: '3rem' }}>💬</span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>No Conversation Selected</span>
              <span style={{ fontSize: '0.75rem' }}>Pick a thread from the inbox to start chatting.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
