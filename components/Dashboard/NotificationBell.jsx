import React, { useState, useEffect } from 'react';

const NOTIFICATIONS = [
  { id: 1, icon: '⚔️', text: 'VortexTiger challenged you to a Voice Duel!', time: '2m ago', unread: true },
  { id: 2, icon: '🏆', text: 'Tournament bracket starts in 2 days!', time: '1h ago', unread: true },
  { id: 3, icon: '🔥', text: 'You\'re on a 3-day streak! Keep going!', time: '3h ago', unread: false },
  { id: 4, icon: '🎁', text: 'Your referral bonus of 200 XP is ready!', time: '5h ago', unread: false },
  { id: 5, icon: '📖', text: 'New Story Chain task available now', time: '1d ago', unread: false },
];

export default function NotificationBell({ onRequestPush }) {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const [pushGranted, setPushGranted] = useState(false);

  const unreadCount = notifs.filter(n => n.unread).length;

  useEffect(() => {
    if ('Notification' in window) {
      setPushGranted(Notification.permission === 'granted');
    }
  }, []);

  const requestPushPermission = async () => {
    if ('Notification' in window && 'serviceWorker' in navigator) {
      const perm = await Notification.requestPermission();
      setPushGranted(perm === 'granted');
      if (perm === 'granted') {
        new Notification('EchoData', {
          body: '🎉 Push notifications enabled! We\'ll alert you for challenges and streaks.',
          icon: '/favicon.svg'
        });
      }
    }
  };

  const markAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, unread: false })));
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        id="notif-bell-btn"
        onClick={() => setOpen(!open)}
        style={{
          position: 'relative', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)',
          borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
          transition: 'all 0.2s'
        }}
        title="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: '-2px', right: '-2px',
            background: '#ef4444', color: '#fff', fontSize: '0.6rem', fontWeight: '800',
            borderRadius: '50%', width: '16px', height: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--bg-page, #090d16)'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setOpen(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 98 }}
          />
          {/* Dropdown */}
          <div style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 0, zIndex: 99,
            width: '320px',
            background: 'rgba(9, 13, 22, 0.97)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '16px',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-subtle)'
            }}>
              <span style={{ fontWeight: '800', fontSize: '0.9rem', color: '#fff' }}>🔔 Notifications</span>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={{
                  background: 'none', border: 'none', color: 'var(--accent-secondary)',
                  fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer'
                }}>
                  Mark all read
                </button>
              )}
            </div>

            {/* Push permission banner */}
            {!pushGranted && (
              <div style={{
                background: 'rgba(99, 102, 241, 0.1)', borderBottom: '1px solid var(--border-subtle)',
                padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'
              }}>
                <span style={{ fontSize: '1.2rem' }}>📲</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#fff' }}>Enable Push Alerts</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Get notified for challenges & streaks</div>
                </div>
                <button onClick={requestPushPermission} style={{
                  background: 'var(--accent-primary)', color: '#fff', border: 'none',
                  borderRadius: '8px', padding: '0.35rem 0.75rem', fontSize: '0.72rem',
                  fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap'
                }}>
                  Enable
                </button>
              </div>
            )}

            {/* Notification list */}
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {notifs.map(n => (
                <div
                  key={n.id}
                  style={{
                    display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                    padding: '0.85rem 1rem',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: n.unread ? 'rgba(99, 102, 241, 0.06)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'background 0.15s'
                  }}
                  onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? { ...x, unread: false } : x))}
                >
                  <span style={{ fontSize: '1.3rem', flexShrink: 0, marginTop: '0.1rem' }}>{n.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.8rem', color: n.unread ? '#fff' : 'var(--text-secondary)', fontWeight: n.unread ? '600' : '400', lineHeight: '1.3' }}>
                      {n.text}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{n.time}</div>
                  </div>
                  {n.unread && (
                    <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent-secondary)', flexShrink: 0, marginTop: '0.3rem' }} />
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{ padding: '0.75rem', textAlign: 'center', borderTop: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {pushGranted ? '✅ Push alerts active' : '💡 Install app to get OS push alerts'}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
