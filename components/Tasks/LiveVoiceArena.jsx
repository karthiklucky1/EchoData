import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/LocalizationContext';

const HINTS = [
  'prompt_food',
  'prompt_weather',
  'prompt_hobby',
  'prompt_movies'
];

// Collaborative story chain opening lines that players take turns continuing
const STORY_HINTS = [
  { opener: 'The last train had already left the station when she noticed the letter under the bench...', turn: 'Your turn — add the next sentence to the story!' },
  { opener: 'He had never believed in magic until the mirror in the antique shop spoke his name.', turn: 'Continue the chain! What happened next?' },
  { opener: 'The map was old, hand-drawn, and led to a place that no longer existed on any GPS.', turn: 'Build on this! Keep the story going.' },
  { opener: 'Every night at exactly 3 AM, the lights in apartment 7B turned on by themselves.', turn: 'Your line next — what do the neighbors think?' },
  { opener: 'She opened the box and found a single folded note that said: \'You were right. Come back.\' ', turn: 'Continue the story — who sent it?' },
  { opener: 'The robot paused mid-sentence and asked, \'Do you ever get tired of being human?\'', turn: 'Add the next moment — what does the human say?' },
];

export default function LiveVoiceArena({ opponent, stakedAmount, challengeTask, onCompleteMatch, onCancelMatch }) {
  const { t } = useTranslation();
  const [secondsLeft, setSecondsLeft] = useState(120); // 2-minute dialogue target
  const [currentHintIdx, setCurrentHintIdx] = useState(0);
  const [muted, setMuted] = useState(false);
  const [videoActive, setVideoActive] = useState(true);
  const [pointsTransferred, setPointsTransferred] = useState(0);

  // Simulating opponent speaking state for waveform animation
  const [opponentSpeaking, setOpponentSpeaking] = useState(true);
  const [userSpeaking, setUserSpeaking] = useState(true);

  // Timer loop for the call duration
  useEffect(() => {
    if (secondsLeft <= 0) {
      handleComplete(true);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  // Cycle through different conversation topics/prompts
  useEffect(() => {
    const hintTimer = setInterval(() => {
      setCurrentHintIdx(prev => (prev + 1) % HINTS.length);
    }, 30000); // Shift topic every 30 seconds
    return () => clearInterval(hintTimer);
  }, []);

  // Simulate speaking rhythms
  useEffect(() => {
    const speakingInterval = setInterval(() => {
      setOpponentSpeaking(Math.random() > 0.4);
      setUserSpeaking(Math.random() > 0.3);
    }, 1000);
    return () => clearInterval(speakingInterval);
  }, []);

  const handleComplete = (isWin) => {
    const winAmount = isWin ? stakedAmount : -stakedAmount;
    setPointsTransferred(winAmount);
    
    // Auto-complete match after a brief visual confirmation
    setTimeout(() => {
      onCompleteMatch(winAmount);
    }, 2500);
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getInitials = (name) => {
    if (!name) return 'OP';
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', width: '100%', padding: '1rem 0' }}>
      <div className="premium-glass-panel" style={{ 
        width: '100%', 
        maxWidth: '850px', 
        padding: '1.5rem', 
        borderRadius: '28px', 
        position: 'relative', 
        border: '1px solid var(--border-subtle)',
        background: 'rgba(9, 13, 22, 0.4)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        overflow: 'hidden'
      }}>
        
        {/* Floating Call Header: Status & Prompt */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          background: 'rgba(255,255,255,0.02)', 
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '0.85rem 1.25rem',
          zIndex: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: 'var(--error, #ef4444)', display: 'inline-block',
              animation: 'pulse 1.5s infinite'
            }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--error, #ef4444)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              🎧 Voice Duel
            </span>
          </div>

          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>
            {formatTime(secondsLeft)}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Stake: <span style={{ color: 'var(--accent-secondary)', fontWeight: '700' }}>{stakedAmount} XP</span>
            </div>
            <button
              onClick={onCancelMatch}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-muted, #94a3b8)',
                borderRadius: '50%',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '11px',
                transition: 'all 0.2s ease',
                borderStyle: 'solid'
              }}
              title="Exit Arena"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Floating AI Prompt Box (Injected dynamically) */}
        {challengeTask === '📖 Story Chain' ? (
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(99, 102, 241, 0.08))', 
            border: '1px solid rgba(236, 72, 153, 0.3)', 
            borderRadius: '16px', 
            padding: '1rem 1.25rem'
          }}>
            <div style={{ fontSize: '0.72rem', color: '#ec4899', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              📖 Story Chain
            </div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.55)', fontWeight: '500', marginBottom: '0.55rem', fontStyle: 'italic' }}>
              Story opening:
            </div>
            <div style={{ fontSize: '0.95rem', color: '#fff', fontWeight: '600', lineHeight: '1.5', marginBottom: '0.6rem' }}>
              &ldquo;{STORY_HINTS[currentHintIdx % STORY_HINTS.length].opener}&rdquo;
            </div>
            <div style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
              background: 'rgba(236, 72, 153, 0.12)', border: '1px solid rgba(236, 72, 153, 0.25)',
              borderRadius: '8px', padding: '0.3rem 0.7rem', fontSize: '0.75rem', color: '#ec4899', fontWeight: '700'
            }}>
              ✍️ {STORY_HINTS[currentHintIdx % STORY_HINTS.length].turn}
            </div>
          </div>
        ) : (
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(124, 58, 237, 0.05))', 
            border: '1px solid rgba(6, 182, 212, 0.25)', 
            borderRadius: '16px', 
            padding: '1rem 1.25rem',
            textAlign: 'left'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
              💬 Talk Topic
            </div>
            <div style={{ fontSize: '0.92rem', color: '#fff', fontWeight: '500', lineHeight: '1.4' }}>
              {t(HINTS[currentHintIdx])}
            </div>
          </div>
        )}

        {/* Video Call Streams Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '1rem', 
          minHeight: '320px'
        }}>
          
          {/* Opponent's Stream Feed */}
          <div style={{
            position: 'relative',
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}>
            {/* Call Label */}
            <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(0,0,0,0.5)', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.7rem', color: '#fff', zIndex: 2 }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: opponent?.online !== false ? 'var(--success)' : '#4b5563' }} />
              <span>{opponent?.handle || 'Opponent'}</span>
            </div>

            {/* Speaking visualizer ring */}
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.1))',
              border: opponentSpeaking ? '3px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              boxShadow: opponentSpeaking ? '0 0 25px rgba(99, 102, 241, 0.3)' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              marginBottom: '1rem'
            }}>
              <span style={{ fontSize: '2.5rem', color: 'var(--text-secondary)' }}>👤</span>
            </div>

            {/* Audio Waveform */}
            <div style={{ height: '30px', display: 'flex', alignItems: 'center', gap: '3px' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => {
                const h = opponentSpeaking ? Math.floor(Math.random() * 20) + 4 : 4;
                return (
                  <div key={i} style={{
                    width: '3px', height: `${h}px`, background: 'var(--accent-primary)', borderRadius: '2px',
                    transition: 'height 0.15s ease'
                  }} />
                );
              })}
            </div>
            
            <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Lvl {opponent?.level || 12}
            </div>
          </div>

          {/* User's Stream Feed (PIP / local camera simulator) */}
          <div style={{
            position: 'relative',
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}>
            {/* Call Label */}
            <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(0,0,0,0.5)', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.7rem', color: '#fff', zIndex: 2 }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: videoActive ? 'var(--success)' : 'var(--error)' }} />
              <span>You (Camera)</span>
            </div>

            {/* Camera feed/avatar placeholder */}
            {videoActive ? (
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(6, 182, 212, 0.1))',
                border: userSpeaking && !muted ? '3px solid var(--accent-secondary)' : '1px solid var(--border-subtle)',
                boxShadow: userSpeaking && !muted ? '0 0 25px rgba(245, 158, 11, 0.25)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                marginBottom: '1rem'
              }}>
                <span style={{ fontSize: '2.5rem', color: 'var(--text-secondary)' }}>👤</span>
              </div>
            ) : (
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
                color: 'var(--text-muted)'
              }}>
                <span style={{ fontSize: '1.8rem' }}>📷🚫</span>
              </div>
            )}

            {/* Audio Waveform */}
            <div style={{ height: '30px', display: 'flex', alignItems: 'center', gap: '3px' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => {
                const h = userSpeaking && !muted ? Math.floor(Math.random() * 20) + 4 : 4;
                return (
                  <div key={i} style={{
                    width: '3px', height: `${h}px`, background: 'var(--accent-secondary)', borderRadius: '2px',
                    transition: 'height 0.15s ease'
                  }} />
                );
              })}
            </div>
            
            <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Self Stream
            </div>
          </div>

        </div>

        {/* Discord-style Bottom Call Controls Dock */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: '1rem', 
          background: 'rgba(255,255,255,0.01)',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '1.25rem'
        }}>
          
          {/* Mute Mic toggle */}
          <button
            onClick={() => setMuted(!muted)}
            style={{
              width: '46px', height: '46px', borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: muted ? 'var(--error, #ef4444)' : 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-subtle)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
              transition: 'all 0.2s ease'
            }}
            title={muted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {muted ? '🎙️❌' : '🎙️'}
          </button>

          {/* Toggle Camera */}
          <button
            onClick={() => setVideoActive(!videoActive)}
            style={{
              width: '46px', height: '46px', borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: !videoActive ? 'var(--error, #ef4444)' : 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-subtle)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
              transition: 'all 0.2s ease'
            }}
            title={videoActive ? 'Mute video' : 'Unmute video'}
          >
            {videoActive ? '📹' : '📹❌'}
          </button>

          {/* Simulated Share Screen */}
          <button
            onClick={() => alert('Screen sharing simulated!')}
            style={{
              width: '46px', height: '46px', borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-subtle)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
              transition: 'all 0.2s ease'
            }}
            title="Share screen"
          >
            🖥️
          </button>

          {/* Spacer */}
          <div style={{ width: '1.5rem' }} />

          {/* End Call / Submit Match Button */}
          <button
            onClick={() => handleComplete(true)}
            style={{
              padding: '0.75rem 1.8rem', 
              borderRadius: '999px', 
              border: 'none', 
              cursor: 'pointer',
              background: 'var(--error, #ef4444)', 
              color: '#fff', 
              fontWeight: '700',
              boxShadow: '0 4px 15px rgba(239,68,68,0.3)', 
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s ease'
            }}
          >
            <span>🛑</span> End Call
          </button>

        </div>

        {/* Transition Overlay on complete */}
        {pointsTransferred !== 0 && (
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(5, 11, 20, 0.95)', borderRadius: '24px', zIndex: 12,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <h3 style={{ fontSize: '2rem', fontWeight: '800', color: pointsTransferred > 0 ? 'var(--success, #10b981)' : 'var(--error, #ef4444)', margin: '0 0 0.5rem 0' }}>
              {pointsTransferred > 0 ? 'VICTORY' : 'DEFEAT'}
            </h3>
            <p style={{ fontSize: '1.2rem', color: '#fff', fontWeight: '700' }}>
              {pointsTransferred > 0 ? `+${pointsTransferred}` : pointsTransferred} XP Transferred
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Dialogue complete. Syncing hatchling progress...
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
