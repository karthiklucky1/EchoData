import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';

const MOCK_BOTS = [
  { id: '1', handle: 'NeonPhoenix', level: 12, avatar: '🦊', ping: '24ms', gender: 'F' },
  { id: '2', handle: 'VortexTiger', level: 22, avatar: '🐯', ping: '18ms', gender: 'M' },
  { id: '3', handle: 'CipherBlade', level: 14, avatar: '🦅', ping: '32ms', gender: 'M' },
  { id: '5', handle: 'DeltaShadow', level: 9, avatar: '🐺', ping: '28ms', gender: 'M' },
  { id: '6', handle: 'SolarRaptor', level: 16, avatar: '🦎', ping: '15ms', gender: 'F' },
];

const QUESTIONS = [
  {
    id: 1,
    text: 'What is your dream vacation style?',
    options: [
      { key: 'A', text: '🏖️ Tropical Beach Resort' },
      { key: 'B', text: '🏔️ Hiking Snowy Peaks' },
      { key: 'C', text: '🏙️ Exploring Neon Cities' },
      { key: 'D', text: '🏕️ Camping in Wild Forests' }
    ]
  },
  {
    id: 2,
    text: 'Your partner forgets your birthday. What is your reaction?',
    options: [
      { key: 'A', text: '💬 Tell them gently it hurt' },
      { key: 'B', text: '🤫 Stay quiet and cool down' },
      { key: 'C', text: '☕ Laugh it off and go get cake' },
      { key: 'D', text: '👿 Remind them dramatically' }
    ]
  },
  {
    id: 3,
    text: 'What is your absolute must-have trait in a partner?',
    options: [
      { key: 'A', text: '😂 Hilarious sense of humor' },
      { key: 'B', text: '🧠 Deep intellectual chats' },
      { key: 'C', text: '💕 Sweet empathetic warmth' },
      { key: 'D', text: '🚀 High energy and ambition' }
    ]
  }
];

export default function CoupleFinder({ stakedAmount, onComplete, onCancel }) {
  const [gameState, setGameState] = useState('lobby'); // lobby -> quiz -> pairing -> private_call -> decision -> result
  const [lobbyPlayers, setLobbyPlayers] = useState([
    { id: 'me', handle: 'You', level: 10, avatar: '🧙‍♂️', ping: '12ms', ready: true }
  ]);
  const [friendRequests, setFriendRequests] = useState({});
  const [toastMessage, setToastMessage] = useState('');

  const handleAddFriend = (player) => {
    setFriendRequests(prev => ({ ...prev, [player.id]: true }));
    setToastMessage(`📨 Friend request sent to ${player.handle}!`);
    setTimeout(() => setToastMessage(''), 3000);
  };
  
  // Quiz states
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [myAnswers, setMyAnswers] = useState({});
  const [botProgress, setBotProgress] = useState({}); // botId -> answered count

  // Pairing states
  const [partner, setPartner] = useState(null);
  const [compatibility, setCompatibility] = useState(0);
  const [pairsCalculated, setPairsCalculated] = useState(false);

  // Private call simulation
  const [secLeft, setSecLeft] = useState(45);
  const [partnerSpeaking, setPartnerSpeaking] = useState(false);
  const [dialogText, setDialogText] = useState('');
  
  // Voice Recording simulation
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVoice, setRecordedVoice] = useState(false);
  const [recordedSec, setRecordedSec] = useState(0);

  // Connect decision states
  const [myChoice, setMyChoice] = useState(null); // 'connect' | 'skip'
  const [partnerChoice, setPartnerChoice] = useState(null); // 'connect' | 'skip'
  const [resolvingDecision, setResolvingDecision] = useState(false);

  const timerRef = useRef(null);
  const recordTimerRef = useRef(null);

  // 1. Lobby connection sequence
  useEffect(() => {
    if (gameState !== 'lobby') return;
    
    let index = 0;
    const interval = setInterval(() => {
      if (index < MOCK_BOTS.length) {
        setLobbyPlayers(prev => [
          ...prev,
          { ...MOCK_BOTS[index], ready: Math.random() > 0.1 }
        ]);
        index++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setLobbyPlayers(prev => prev.map(p => ({ ...p, ready: true })));
          setTimeout(() => {
            setGameState('quiz');
          }, 1500);
        }, 1000);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState]);

  // 2. Simulate bot answering questions
  useEffect(() => {
    if (gameState !== 'quiz') return;

    // Reset bot progress
    const progress = {};
    MOCK_BOTS.forEach(b => { progress[b.id] = 0; });
    setBotProgress(progress);

    // Simulate bot answers incrementally
    const interval = setInterval(() => {
      setBotProgress(prev => {
        const next = { ...prev };
        const unfinishedBots = MOCK_BOTS.filter(b => (next[b.id] || 0) < 3);
        if (unfinishedBots.length === 0) {
          clearInterval(interval);
          return prev;
        }
        // Randomly advance one bot's answer count
        const randomBot = unfinishedBots[Math.floor(Math.random() * unfinishedBots.length)];
        next[randomBot.id] = (next[randomBot.id] || 0) + 1;
        return next;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [gameState]);

  // 3. Pairing Reveal Sequence
  useEffect(() => {
    if (gameState !== 'pairing') return;

    // Pick best match (usually NeonPhoenix for narrative ease)
    const bestMatch = MOCK_BOTS.find(b => b.handle === 'NeonPhoenix') || MOCK_BOTS[0];
    setPartner(bestMatch);
    setCompatibility(88); // 88% Match

    setTimeout(() => {
      setPairsCalculated(true);
    }, 3000);
  }, [gameState]);

  // 4. Private Call simulation
  useEffect(() => {
    if (gameState !== 'private_call') return;

    setSecLeft(45);
    setPartnerSpeaking(false);
    setDialogText('');

    // Timer countdown
    timerRef.current = setInterval(() => {
      setSecLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setGameState('decision');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Dialog flow
    const triggerPartnerDialog = (text, delay, duration) => {
      setTimeout(() => {
        setPartnerSpeaking(true);
        setDialogText(text);
        setTimeout(() => {
          setPartnerSpeaking(false);
        }, duration);
      }, delay);
    };

    triggerPartnerDialog(
      "Hey! The AI matched us because we both chose beach vacations and deep conversations. Sounds like a good fit!",
      2000,
      4000
    );

    triggerPartnerDialog(
      "Our prompt is: Stranded on a desert island. If I bring a guitar and match fire starters, what is the third item you think we need most?",
      9000,
      6000
    );

    triggerPartnerDialog(
      "Take your time, record your voice alibi response. Let\'s see if we think alike!",
      24000,
      4000
    );

    return () => {
      clearInterval(timerRef.current);
    };
  }, [gameState]);

  // 5. Record timer
  useEffect(() => {
    if (isRecording) {
      setRecordedSec(0);
      recordTimerRef.current = setInterval(() => {
        setRecordedSec(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(recordTimerRef.current);
    }
    return () => clearInterval(recordTimerRef.current);
  }, [isRecording]);

  const handleStartRecord = () => {
    setIsRecording(true);
    setRecordedVoice(false);
  };

  const handleStopRecord = () => {
    setIsRecording(false);
    setRecordedVoice(true);
  };

  const handleAnswerSubmit = (optionKey) => {
    setMyAnswers(prev => ({
      ...prev,
      [currentQIndex + 1]: optionKey
    }));

    if (currentQIndex < QUESTIONS.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      // Check if all bots are done. If not, wait briefly
      setGameState('pairing');
    }
  };

  // 6. Connect / Skip matching resolver
  const handleSelectChoice = (choice) => {
    setMyChoice(choice);
    setResolvingDecision(true);

    setTimeout(() => {
      // NeonPhoenix always connects for this MVP walkthrough
      setPartnerChoice('connect');
      setResolvingDecision(false);
      setGameState('result');
    }, 2500);
  };

  const handleFinish = async () => {
    const isMatch = myChoice === 'connect' && partnerChoice === 'connect';
    const xpEarned = 250;

    // Trigger complete matching
    onComplete(isMatch ? stakedAmount : 0, xpEarned, partner);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', width: '100%', padding: '1rem 0' }}>
      <div className="premium-glass-panel" style={{
        width: '100%',
        maxWidth: '850px',
        padding: '2.5rem 2rem',
        borderRadius: '32px',
        background: 'rgba(9, 13, 24, 0.65)',
        border: '1px solid rgba(236, 72, 153, 0.25)', // glowing pink tint
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow Header */}
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '220px', height: '2px', background: 'linear-gradient(90deg, transparent, #ec4899, #8b5cf6, transparent)' }} />
        
        {/* Universal Exit Button */}
        <button
          onClick={onCancel}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'var(--text-muted, #94a3b8)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '13px',
            zIndex: 100,
            transition: 'background 0.2s'
          }}
          title="Exit Game"
        >
          ✕
        </button>

        {toastMessage && (
          <div style={{
            position: 'absolute',
            top: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(16, 185, 129, 0.95)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#fff',
            padding: '0.5rem 1.5rem',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: '700',
            zIndex: 200,
            boxShadow: '0 4px 15px rgba(16,185,129,0.3)',
            animation: 'scaleUp 0.2s ease'
          }}>
            {toastMessage}
          </div>
        )}

        {/* LOBBY STATE */}
        {gameState === 'lobby' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <h2 style={{ fontSize: '1.85rem', fontWeight: '900', color: '#fff', marginBottom: '0.5rem', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Entering Couple Finder Lobby
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2.5rem' }}>
              Finding compatibility matches... Joining room: <span style={{ color: '#ec4899', fontWeight: '700' }}>💖 Compatibility Matchmaker</span>
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', justifyContent: 'center', marginBottom: '3rem' }}>
              {lobbyPlayers.map((player) => (
                <div key={player.id} className="premium-glass-panel" style={{
                  padding: '1.25rem',
                  borderRadius: '20px',
                  background: 'rgba(255,255,255,0.01)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <div style={{ fontSize: '2.5rem' }}>{player.avatar}</div>
                  <div>
                    <div style={{ fontWeight: '700', color: '#fff', fontSize: '0.95rem' }}>{player.handle}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Level {player.level} · Ping: {player.ping}
                    </div>
                  </div>
                  <div style={{
                    fontSize: '0.75rem',
                    fontWeight: '800',
                    color: player.ready ? '#ec4899' : 'var(--text-muted)',
                    background: player.ready ? 'rgba(236,72,153,0.12)' : 'rgba(255,255,255,0.05)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '8px',
                    marginBottom: player.id !== 'me' ? '0.25rem' : '0'
                  }}>
                    {player.ready ? 'CONNECTED' : 'MATCHING...'}
                  </div>
                  {player.id !== 'me' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddFriend(player);
                      }}
                      disabled={friendRequests[player.id]}
                      style={{
                        background: friendRequests[player.id] ? 'rgba(16,185,129,0.12)' : 'linear-gradient(135deg, var(--accent-primary, #7c3aed), var(--accent-secondary, #06b6d4))',
                        color: friendRequests[player.id] ? 'var(--success)' : '#fff',
                        border: 'none',
                        borderRadius: '10px',
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: friendRequests[player.id] ? 'default' : 'pointer',
                        marginTop: '0.25rem',
                        width: '100%',
                        transition: 'background 0.2s'
                      }}
                    >
                      {friendRequests[player.id] ? '✓ Sent' : '+ Add Friend'}
                    </button>
                  )}
                </div>
              ))}
              {lobbyPlayers.length < 6 && (
                <div className="premium-glass-panel" style={{
                  padding: '1.25rem',
                  borderRadius: '20px',
                  border: '1px dashed rgba(236,72,153,0.3)',
                  background: 'transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  minHeight: '140px'
                }}>
                  <div style={{ width: '28px', height: '28px', border: '3px solid rgba(255,255,255,0.05)', borderTop: '3px solid #ec4899', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Searching for candidates...</span>
                </div>
              )}
            </div>

            <button className="premium-btn premium-btn-secondary" onClick={onCancel} style={{ width: 'auto', padding: '0.75rem 2rem' }}>
              Leave Matchmaker
            </button>
          </div>
        )}

        {/* QUIZ QUESTIONNAIRE STATE */}
        {gameState === 'quiz' && (
          <div style={{ textAlign: 'left', padding: '1rem' }}>
            {/* Top Indicator */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#ec4899', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  🧠 Compatibility Analyzer
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff', margin: '0.25rem 0 0 0' }}>
                  Question {currentQIndex + 1} of {QUESTIONS.length}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                {QUESTIONS.map((_, i) => (
                  <div key={i} style={{
                    width: '32px', height: '5px', borderRadius: '4px',
                    background: i <= currentQIndex ? '#ec4899' : 'rgba(255,255,255,0.1)'
                  }} />
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '2rem' }}>
              {/* Question area */}
              <div>
                <h2 style={{ fontSize: '1.45rem', fontWeight: '700', color: '#fff', marginBottom: '1.5rem', lineHeight: '1.4' }}>
                  {QUESTIONS[currentQIndex].text}
                </h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {QUESTIONS[currentQIndex].options.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => handleAnswerSubmit(opt.key)}
                      style={{
                        textAlign: 'left',
                        padding: '1.1rem 1.5rem',
                        borderRadius: '16px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-subtle)',
                        color: '#fff',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      className="quiz-option-btn"
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bot progress indicator */}
              <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)', borderRadius: '20px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>
                  Candidates Status
                </div>
                {lobbyPlayers.filter(p => p.id !== 'me').map(bot => {
                  const answersDone = botProgress[bot.id] || 0;
                  return (
                    <div key={bot.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fff' }}>
                        <span>{bot.avatar}</span>
                        <span style={{ fontWeight: '600' }}>{bot.handle}</span>
                      </span>
                      <span style={{ color: answersDone >= 3 ? '#ec4899' : 'var(--text-muted)', fontWeight: '700' }}>
                        {answersDone >= 3 ? 'Done ✓' : `${answersDone}/3`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PAIRING REVEAL STATE */}
        {gameState === 'pairing' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              Matchmaking Algorithm Running...
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '3rem' }}>
              Analyzing personality profiles & compatibility matrices
            </p>

            {!pairsCalculated ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', minHeight: '260px', justifyContent: 'center' }}>
                <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                  {/* Glowing Match Hearts visualizer */}
                  <div style={{ position: 'absolute', inset: 0, border: '4px solid rgba(236,72,153,0.15)', borderTopColor: '#ec4899', borderRadius: '50%', animation: 'spin 1.5s linear infinite' }} />
                  <div style={{ position: 'absolute', inset: '15px', border: '4px solid rgba(139,92,246,0.15)', borderBottomColor: '#8b5cf6', borderRadius: '50%', animation: 'spin 1s linear infinite reverse' }} />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>
                    💖
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Syncing vocal frequencies...
                </div>
              </div>
            ) : (
              <div className="animate-scale-up" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
                {/* Match Cards */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  {/* Me */}
                  <div className="premium-glass-panel" style={{ width: '130px', padding: '1.25rem', borderRadius: '20px', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🧙‍♂️</div>
                    <div style={{ fontWeight: '700', color: '#fff' }}>You</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Lvl 10</div>
                  </div>

                  {/* Compatibility Badge */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#ec4899', textShadow: '0 0 12px rgba(236,72,153,0.4)' }}>
                      {compatibility}%
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.1rem' }}>
                      Match Score
                    </div>
                    <div style={{ width: '100px', height: '2px', background: 'linear-gradient(90deg, transparent, #ec4899, transparent)', margin: '0.5rem 0' }} />
                    <span style={{ fontSize: '1.2rem' }}>🤝</span>
                  </div>

                  {/* Match partner */}
                  <div className="premium-glass-panel" style={{ width: '130px', padding: '1.25rem', borderRadius: '20px', border: '1px solid #ec4899', background: 'rgba(236,72,153,0.05)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{partner.avatar}</div>
                    <div style={{ fontWeight: '800', color: '#ec4899' }}>{partner.handle}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Lvl {partner.level}</div>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 1.5rem', maxWidth: '440px' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>
                    AI Analysis: &ldquo;You both prioritize **{QUESTIONS[2].options.find(o => o.key === myAnswers[3])?.text.slice(3)}** and match on conflict response styles. Enter the private room to sync your vocal metrics.&rdquo;
                  </p>
                </div>

                <button className="premium-btn" onClick={() => setGameState('private_call')} style={{ width: 'auto', padding: '0.85rem 3rem' }}>
                  Enter Private Challenge 🔒
                </button>
              </div>
            )}
          </div>
        )}

        {/* PRIVATE CALL STATE */}
        {gameState === 'private_call' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
            
            {/* Call Header */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '0.85rem 1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ec4899', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
                <span style={{ fontSize: '0.78rem', color: '#ec4899', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  🔒 Private Challenge room
                </span>
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>
                {Math.floor(secLeft / 60)}:{(secLeft % 60).toString().padStart(2, '0')}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Match: <span style={{ color: '#ec4899', fontWeight: '700' }}>{partner.handle} ({compatibility}%)</span>
              </div>
            </div>

            {/* Prompt */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(236,72,153,0.1), rgba(139,92,246,0.05))',
              border: '1px solid rgba(236,72,153,0.3)',
              borderRadius: '16px',
              padding: '1.1rem 1.5rem',
              textAlign: 'left'
            }}>
              <div style={{ fontSize: '0.72rem', color: '#ec4899', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
                🎯 Match Task
              </div>
              <p style={{ fontSize: '0.98rem', fontWeight: '600', color: '#fff', margin: 0, lineHeight: '1.5' }}>
                &ldquo;You are stranded on a desert island. If you can only bring 3 items together, what are they? Discuss and submit your vocal choices.&rdquo;
              </p>
            </div>

            {/* Calling Screen with waveforms */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', minHeight: '280px' }}>
              
              {/* Partner Screen */}
              <div className="premium-glass-panel" style={{
                background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border-subtle)', borderRadius: '20px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative'
              }}>
                <div style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'rgba(0,0,0,0.5)', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.7rem', color: '#fff' }}>
                  Match: {partner.handle}
                </div>

                <div style={{
                  width: '90px', height: '90px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(139, 92, 246, 0.1))',
                  border: partnerSpeaking ? '3px solid #ec4899' : '1px solid var(--border-subtle)',
                  boxShadow: partnerSpeaking ? '0 0 25px rgba(236,72,153,0.3)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem',
                  transition: 'all 0.3s ease'
                }}>
                  <span style={{ fontSize: '2.5rem' }}>{partner.avatar}</span>
                </div>

                {/* Simulated speech transcript bubble */}
                {dialogText && (
                  <div style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)',
                    borderRadius: '12px', padding: '0.65rem 0.85rem', maxWidth: '80%', fontSize: '0.8rem',
                    color: '#fff', lineHeight: '1.4', marginBottom: '1rem', fontStyle: 'italic',
                    animation: 'scaleUp 0.2s ease'
                  }}>
                    &ldquo;{dialogText}&rdquo;
                  </div>
                )}

                <div style={{ height: '24px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(i => {
                    const h = partnerSpeaking ? Math.floor(Math.random() * 20) + 4 : 4;
                    return (
                      <div key={i} style={{ width: '3px', height: `${h}px`, background: '#ec4899', borderRadius: '2px', transition: 'height 0.15s ease' }} />
                    );
                  })}
                </div>
              </div>

              {/* User Screen */}
              <div className="premium-glass-panel" style={{
                background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border-subtle)', borderRadius: '20px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative'
              }}>
                <div style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'rgba(0,0,0,0.5)', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.7rem', color: '#fff' }}>
                  You (Microphone)
                </div>

                <div style={{
                  width: '90px', height: '90px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
                  border: isRecording ? '3px solid var(--accent-secondary)' : '1px solid var(--border-subtle)',
                  boxShadow: isRecording ? '0 0 25px rgba(6,182,212,0.25)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem',
                  transition: 'all 0.3s ease'
                }}>
                  <span style={{ fontSize: '2.5rem' }}>🧙‍♂️</span>
                </div>

                {recordedVoice && (
                  <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: 'var(--success)', borderRadius: '20px', padding: '0.3rem 1rem', fontSize: '0.75rem', fontWeight: '700', marginBottom: '1rem' }}>
                    Speech recording submitted ✓
                  </div>
                )}

                <div style={{ height: '24px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(i => {
                    const h = isRecording ? Math.floor(Math.random() * 20) + 4 : 4;
                    return (
                      <div key={i} style={{ width: '3px', height: `${h}px`, background: 'var(--accent-secondary)', borderRadius: '2px', transition: 'height 0.15s ease' }} />
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Vocal input bar */}
            <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem', alignItems: 'center' }}>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#fff' }}>Discuss compatibility details</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Record a brief answer with your partner to feed AI voice matching
                </div>
              </div>

              {!isRecording ? (
                <button className="premium-btn" onClick={handleStartRecord} style={{ width: 'auto', padding: '0.75rem 2rem', background: '#ec4899' }}>
                  🎙️ Hold to Speak
                </button>
              ) : (
                <button className="premium-btn animate-pulse" onClick={handleStopRecord} style={{ width: 'auto', padding: '0.75rem 2rem', background: '#e11d48' }}>
                  ⏹️ Stop & Send ({recordedSec}s)
                </button>
              )}
            </div>

          </div>
        )}

        {/* CONNECT DECISION STATE */}
        {gameState === 'decision' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              Vocal Challenge Sync Completed!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '3rem' }}>
              Compatibility call complete. Would you like to connect with <span style={{ color: '#ec4899', fontWeight: '700' }}>{partner.handle}</span>?
            </p>

            {resolvingDecision ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', minHeight: '160px', justifyContent: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.05)', borderTop: '3px solid #ec4899', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Waiting for partner's choice...</span>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', minHeight: '160px', alignItems: 'center' }}>
                <button
                  className="premium-btn"
                  onClick={() => handleSelectChoice('connect')}
                  style={{
                    width: '180px', padding: '1rem', borderRadius: '16px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                    fontWeight: '800', fontSize: '1.05rem', boxShadow: '0 4px 20px rgba(236,72,153,0.3)', border: 'none', cursor: 'pointer'
                  }}
                >
                  💚 Connect
                </button>
                <button
                  className="premium-btn premium-btn-secondary"
                  onClick={() => handleSelectChoice('skip')}
                  style={{
                    width: '180px', padding: '1rem', borderRadius: '16px', border: '1px solid var(--border-subtle)',
                    fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-muted)'
                  }}
                >
                  ✕ Skip Match
                </button>
              </div>
            )}
          </div>
        )}

        {/* RESULTS SCREEN */}
        {gameState === 'result' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            {myChoice === 'connect' && partnerChoice === 'connect' ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
                <span style={{ fontSize: '5.5rem', animation: 'bounce 1s infinite' }}>💖</span>
                <h2 style={{ fontSize: '2.1rem', fontWeight: '900', color: '#ec4899', textShadow: '0 0 15px rgba(236,72,153,0.4)', margin: 0 }}>
                  IT'S A MATCH!
                </h2>
                <h3 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: '700', margin: 0 }}>
                  You and {partner.handle} have successfully connected!
                </h3>
                
                <div style={{ background: 'rgba(236,72,153,0.12)', border: '1px solid rgba(236,72,153,0.3)', color: '#ec4899', fontWeight: '800', padding: '0.4rem 1.5rem', borderRadius: '20px', fontSize: '0.9rem', margin: '0.5rem 0' }}>
                  Unlocked DM Messaging 💬
                </div>
                
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '480px', lineHeight: '1.6', margin: '0 0 1.5rem' }}>
                  Both you and {partner.handle} requested a connection. You can now chat directly in your messages panel and upgrade your Hatchling together!
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 2rem', marginBottom: '2.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>🎁</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Hatchling XP reward</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>+250 XP Added</div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
                <span style={{ fontSize: '5.5rem' }}>💔</span>
                <h2 style={{ fontSize: '2.1rem', fontWeight: '900', color: 'var(--text-muted)', margin: 0 }}>
                  Match Expired
                </h2>
                <h3 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: '700', margin: 0 }}>
                  You did not connect with {partner.handle}.
                </h3>
                
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '480px', lineHeight: '1.6', margin: '0.5rem 0 2rem' }}>
                  One or both players chose to skip. Your speech biometric data has still been successfully collected and processed for the daily gold reward pool.
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 2rem', marginBottom: '2.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>🎁</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Consolation XP reward</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-muted)' }}>+100 XP Added</div>
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', marginBottom: '2rem', width: '100%' }}>
              <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem' }}>Add Lobby Candidates as Friends</h4>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {MOCK_BOTS.map(player => (
                  <div key={player.id} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '0.5rem 1rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>{player.avatar}</span>
                    <span style={{ color: '#fff', fontSize: '0.85rem', fontWeight: '600' }}>{player.handle}</span>
                    <button
                      onClick={() => handleAddFriend(player)}
                      disabled={friendRequests[player.id]}
                      style={{
                        background: friendRequests[player.id] ? 'rgba(16,185,129,0.12)' : 'linear-gradient(135deg, var(--accent-primary, #7c3aed), var(--accent-secondary, #06b6d4))',
                        color: friendRequests[player.id] ? 'var(--success)' : '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: friendRequests[player.id] ? 'default' : 'pointer',
                        transition: 'background 0.2s'
                      }}
                    >
                      {friendRequests[player.id] ? '✓ Sent' : '+ Add'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="premium-btn" onClick={handleFinish} style={{ width: 'auto', padding: '0.9rem 3rem' }}>
                Claim Rewards & Finish
              </button>
            </div>
          </div>
        )}

      </div>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .animate-scale-up {
          animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes scaleUp {
          0% { transform: scale(0.85); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .quiz-option-btn:hover {
          background: rgba(236, 72, 153, 0.08) !important;
          border-color: #ec4899 !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(236,72,153,0.15);
        }
      `}</style>
    </div>
  );
}
