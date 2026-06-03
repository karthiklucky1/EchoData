import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';

const MOCK_PLAYERS_POOL = [
  { id: '1', handle: 'NeonPhoenix', level: 12, avatar: '🦊', ping: '24ms' },
  { id: '2', handle: 'VortexTiger', level: 22, avatar: '🐯', ping: '18ms', isCriminal: true },
  { id: '3', handle: 'CipherBlade', level: 14, avatar: '🦅', ping: '32ms', isDoctor: true },
  { id: '5', handle: 'DeltaShadow', level: 9, avatar: '🐺', ping: '28ms' },
];

const ROOM_THEMES = {
  college: {
    title: '🏫 College Mystery',
    language: 'English/Hindi',
    prompt: 'The chemistry lab exam papers were leaked yesterday at 4 PM. A test tube was found shattered near the principal\'s window.',
    alibis: {
      'NeonPhoenix': 'I was in the library during that time. study group. CipherBlade was there too.',
      'VortexTiger': 'I was just checking the gym locker room. I didn\'t even know the chemistry room was open yesterday.',
      'CipherBlade': 'Yeah, Neon is telling the truth, we study together. But I did see Vortex walking towards the lab block around 3:45.',
      'DeltaShadow': 'I was in the cafeteria eating. But I did hear a sound of breaking glass from the science wing.'
    },
    criminalWord: 'Locker Key',
    civilianWord: 'Lab Flask'
  },
  flirt: {
    title: '🕵️‍♂️ Flirt Detective',
    language: 'English/Spanish',
    prompt: 'Someone stole the heart of the Echo Hatchling! Describe your ideal romantic first date in 5 words.',
    alibis: {
      'NeonPhoenix': 'Quiet beach walk at midnight.',
      'VortexTiger': 'Uh... probably just getting coffee?',
      'CipherBlade': 'Candlelight dinner, soft jazz playing.',
      'DeltaShadow': 'Watching the sunset from hills.'
    },
    criminalWord: 'Quick Coffee',
    civilianWord: 'Candlelight Dinner'
  },
  crime: {
    title: '🌃 Crime Night',
    language: 'English Only',
    prompt: 'The master incubator vault was breached last night at 11:58 PM. A trail of glowing neon-blue slime was left.',
    alibis: {
      'NeonPhoenix': 'I was sleeping in the incubation dorms. The alarm woke me up at midnight.',
      'VortexTiger': 'I was in the server room running database backups. I didn\'t hear any alarm.',
      'CipherBlade': 'I checked the vault logs. The breach card was swiped from a console registered in the server room.',
      'DeltaShadow': 'I saw a figure wearing a dark hoodie running towards the east wing hatch right after the power cut.'
    },
    criminalWord: 'Database Backup',
    civilianWord: 'Incubator Check'
  }
};

export default function EchoUndercover({ roomKey, stakedAmount, onComplete, onCancel }) {
  const room = ROOM_THEMES[roomKey] || ROOM_THEMES.college;

  const [gameState, setGameState] = useState('lobby'); // lobby -> role_reveal -> discussion -> night_action -> voting -> verdict
  const [lobbyPlayers, setLobbyPlayers] = useState([
    { id: 'me', handle: 'You', level: 10, avatar: '🧙‍♂️', ping: '12ms', ready: true }
  ]);
  const [revealed, setRevealed] = useState(false);
  const [friendRequests, setFriendRequests] = useState({});
  const [toastMessage, setToastMessage] = useState('');

  const handleAddFriend = (player) => {
    setFriendRequests(prev => ({ ...prev, [player.id]: true }));
    setToastMessage(`📨 Friend request sent to ${player.handle}!`);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const [secLeft, setSecLeft] = useState(45);
  const [chatLog, setChatLog] = useState([]);
  const [botSpeaking, setBotSpeaking] = useState(null);
  
  // Voice recorder simulation
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVoice, setRecordedVoice] = useState(false);
  const [recordedSec, setRecordedSec] = useState(0);

  // Investigation/Stress scan status
  const [selectedInvestigate, setSelectedInvestigate] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scannedPlayers, setScannedPlayers] = useState({}); // player id -> role

  // Voting
  const [playerVote, setPlayerVote] = useState(null);
  const [voteTally, setVoteTally] = useState({});
  const [eliminatedPlayer, setEliminatedPlayer] = useState(null);

  const timerRef = useRef(null);
  const recordTimerRef = useRef(null);

  // 1. Lobby connection simulation
  useEffect(() => {
    if (gameState !== 'lobby') return;
    
    let index = 0;
    const interval = setInterval(() => {
      if (index < MOCK_PLAYERS_POOL.length) {
        setLobbyPlayers(prev => [
          ...prev,
          { ...MOCK_PLAYERS_POOL[index], ready: Math.random() > 0.1 }
        ]);
        index++;
      } else {
        clearInterval(interval);
        // Turn all to ready
        setTimeout(() => {
          setLobbyPlayers(prev => prev.map(p => ({ ...p, ready: true })));
          setTimeout(() => {
            setGameState('role_reveal');
          }, 1500);
        }, 1000);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [gameState]);

  // 2. Discussion timer and Bot dialogues simulation
  useEffect(() => {
    if (gameState !== 'discussion') return;

    setSecLeft(45);
    setChatLog([]);
    setBotSpeaking(null);

    // Discussion countdown
    timerRef.current = setInterval(() => {
      setSecLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setGameState('night_action');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Bot talking schedule
    const scheduleBotMessage = (player, delay) => {
      setTimeout(() => {
        setBotSpeaking(player.id);
        
        setTimeout(() => {
          setBotSpeaking(null);
          setChatLog(prev => [
            ...prev,
            {
              sender: player.handle,
              avatar: player.avatar,
              text: room.alibis[player.handle] || 'I have nothing to hide.',
              isMe: false,
              isCriminal: player.isCriminal
            }
          ]);
        }, 3000);
      }, delay);
    };

    scheduleBotMessage(MOCK_PLAYERS_POOL[0], 2000);  // NeonPhoenix alibi
    scheduleBotMessage(MOCK_PLAYERS_POOL[1], 8000);  // VortexTiger alibi
    scheduleBotMessage(MOCK_PLAYERS_POOL[2], 15000); // CipherBlade alibi
    scheduleBotMessage(MOCK_PLAYERS_POOL[3], 23000); // DeltaShadow alibi

    return () => {
      clearInterval(timerRef.current);
    };
  }, [gameState]);

  // Record timer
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
    // Add player's speech to transcript
    setChatLog(prev => [
      ...prev,
      {
        sender: 'You',
        avatar: '🧙‍♂️',
        text: `[Voice Recording Submitted] "${roomKey === 'flirt' ? 'Sipping coffee, walking under candlelight.' : 'I was in the incubator upgrading server security at 4 PM.'}"`,
        isMe: true
      }
    ]);
  };

  // 3. Night Scan investigation
  const handlePerformScan = (bot) => {
    if (scanning || scannedPlayers[bot.id]) return;
    setScanning(true);
    setSelectedInvestigate(bot.id);

    setTimeout(() => {
      let role = '👤 Civilian';
      if (bot.isCriminal) role = '😈 Criminal';
      if (bot.isDoctor) role = '🩺 Doctor';

      setScannedPlayers(prev => ({
        ...prev,
        [bot.id]: role
      }));
      setScanResult({
        handle: bot.handle,
        role: role,
        stress: bot.isCriminal ? '89% (Jittery / Saboteur)' : bot.isDoctor ? '12% (Stable / Guard)' : '25% (Normal)'
      });
      setScanning(false);
    }, 2500);
  };

  // 4. Voting Phase
  const handleCastVote = (targetId) => {
    setPlayerVote(targetId);
    // Simulate other players voting
    const tally = { [targetId]: 1 };
    
    MOCK_PLAYERS_POOL.forEach(p => {
      let votedFor = 'me';
      // Bots will vote rationally or randomly
      if (p.isCriminal) {
        // Criminal votes to save themselves, targeting a civilian
        const nonCriminals = ['me', ...MOCK_PLAYERS_POOL.filter(b => !b.isCriminal).map(b => b.id)];
        votedFor = nonCriminals[Math.floor(Math.random() * nonCriminals.length)];
      } else {
        // Gudachari/Civilians have a high chance of voting the criminal if scanned, or random
        if (Math.random() > 0.3) {
          votedFor = MOCK_PLAYERS_POOL.find(b => b.isCriminal).id; // Target criminal
        } else {
          const others = ['me', ...MOCK_PLAYERS_POOL.filter(b => b.id !== p.id).map(b => b.id)];
          votedFor = others[Math.floor(Math.random() * others.length)];
        }
      }

      tally[votedFor] = (tally[votedFor] || 0) + 1;
    });

    setVoteTally(tally);
    
    // Find who got the highest votes
    let highestVotes = 0;
    let votedOut = null;
    Object.entries(tally).forEach(([id, votes]) => {
      if (votes > highestVotes) {
        highestVotes = votes;
        votedOut = id;
      }
    });

    setTimeout(() => {
      setEliminatedPlayer(votedOut);
      setGameState('verdict');
    }, 2000);
  };

  const handleFinishGame = () => {
    const isWin = eliminatedPlayer === MOCK_PLAYERS_POOL.find(p => p.isCriminal).id;
    const xpEarned = isWin ? 300 : 100;
    onComplete(isWin ? stakedAmount : -stakedAmount, xpEarned);
  };

  const getPlayerHandle = (id) => {
    if (id === 'me') return 'You';
    return MOCK_PLAYERS_POOL.find(p => p.id === id)?.handle || 'Unknown';
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', width: '100%', padding: '1rem 0' }}>
      <div className="premium-glass-panel" style={{
        width: '100%',
        maxWidth: '850px',
        padding: '2rem',
        borderRadius: '32px',
        background: 'rgba(9, 13, 24, 0.55)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow Header */}
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '200px', height: '2px', background: 'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)' }} />
        
        {/* Exit / Back Button */}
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
          title="Exit Undercover"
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
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
              Connecting to Undercover Lobby...
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2.5rem' }}>
              Setting up secure voice channels for room: <span style={{ color: 'var(--accent-secondary)', fontWeight: '700' }}>{room.title}</span>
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
                    color: player.ready ? 'var(--success)' : 'var(--text-muted)',
                    background: player.ready ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.05)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '8px',
                    marginBottom: player.id !== 'me' ? '0.25rem' : '0'
                  }}>
                    {player.ready ? 'READY' : 'CONNECTING...'}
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
              {lobbyPlayers.length < 5 && (
                <div className="premium-glass-panel" style={{
                  padding: '1.25rem',
                  borderRadius: '20px',
                  border: '1px dashed var(--border-subtle)',
                  background: 'transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  minHeight: '140px'
                }}>
                  <div style={{ width: '28px', height: '28px', border: '3px solid rgba(255,255,255,0.05)', borderTop: '3px solid var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Waiting for players...</span>
                </div>
              )}
            </div>

            <button className="premium-btn premium-btn-secondary" onClick={onCancel} style={{ width: 'auto', padding: '0.75rem 2rem' }}>
              Leave Lobby
            </button>
          </div>
        )}

        {/* ROLE REVEAL STATE */}
        {gameState === 'role_reveal' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              Secret Roles Shuffled
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '3rem' }}>
              The AI Judge has distributed roles. Flip your card to see who you are.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4rem' }}>
              {!revealed ? (
                <div onClick={() => setRevealed(true)} style={{
                  width: '200px',
                  height: '280px',
                  borderRadius: '24px',
                  background: 'linear-gradient(135deg, #1e1e38, #111122)',
                  border: '3px solid var(--accent-primary)',
                  boxShadow: '0 0 35px rgba(99, 102, 241, 0.4)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transform: 'scale(1)',
                  transition: 'all 0.3s ease',
                  color: '#fff'
                }}>
                  <span style={{ fontSize: '4rem', marginBottom: '1rem' }}>❓</span>
                  <div style={{ fontWeight: '800', fontSize: '0.9rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Tap to Reveal</div>
                </div>
              ) : (
                <div className="animate-flip" style={{
                  width: '200px',
                  height: '280px',
                  borderRadius: '24px',
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(99, 102, 241, 0.15))',
                  border: '3px solid #fbbf24',
                  boxShadow: '0 0 35px rgba(245, 158, 11, 0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '1.5rem',
                  textAlign: 'center'
                }}>
                  <span style={{ fontSize: '4.5rem', marginBottom: '0.5rem' }}>🕵️‍♂️</span>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: '900', color: '#fbbf24', margin: '0 0 0.5rem 0' }}>Gudachari</h3>
                  <div style={{ fontSize: '0.75rem', color: '#fff', fontWeight: '700', textTransform: 'uppercase', background: 'rgba(245,158,11,0.15)', padding: '0.2rem 0.6rem', borderRadius: '999px', marginBottom: '0.75rem' }}>
                    Detective
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4', margin: 0 }}>
                    Question suspects, scan their speech alibi stress levels, and find the secret Criminal.
                  </p>
                </div>
              )}
            </div>

            {revealed && (
              <button className="premium-btn" onClick={() => setGameState('discussion')} style={{ width: 'auto', padding: '0.85rem 3rem' }}>
                Enter Arena 🚀
              </button>
            )}
          </div>
        )}

        {/* DISCUSSION STATE */}
        {gameState === 'discussion' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
            
            {/* AI Prompt Header */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(6, 182, 212, 0.08))',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  📢 AI Judge Prompt: {room.title}
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--accent-primary)' }}>
                  ⏱️ {secLeft}s
                </span>
              </div>
              <p style={{ fontSize: '0.98rem', fontWeight: '600', color: '#fff', margin: 0, lineHeight: '1.5' }}>
                &ldquo;{room.prompt}&rdquo;
              </p>
            </div>

            {/* Main Discussion panel: Active streams + Chat Transcripts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.25rem', minHeight: '340px' }}>
              
              {/* Transcripts Panel */}
              <div style={{
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '20px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
                overflowY: 'auto',
                maxHeight: '340px',
                textAlign: 'left'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                  🗣️ Live Conversation Transcript
                </div>
                
                {chatLog.length === 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Waiting for players to speak alibis...
                  </div>
                )}

                {chatLog.map((chat, idx) => (
                  <div key={idx} style={{
                    display: 'flex', gap: '0.75rem',
                    background: chat.isMe ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.02)',
                    padding: '0.75rem 1rem', borderRadius: '12px',
                    border: chat.isMe ? '1px solid rgba(99,102,241,0.2)' : '1px solid var(--border-subtle)'
                  }}>
                    <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{chat.avatar}</span>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.85rem', color: chat.isMe ? 'var(--accent-secondary)' : 'var(--text-primary)' }}>
                        {chat.sender}
                      </div>
                      <p style={{ fontSize: '0.88rem', color: '#fff', margin: '0.2rem 0 0 0', lineHeight: '1.4' }}>
                        {chat.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Player Voice Streams Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textAlign: 'left' }}>
                  🔊 Players Voice Feeds
                </div>
                {lobbyPlayers.map((player) => {
                  const isSpeaking = botSpeaking === player.id;
                  const isScanned = scannedPlayers[player.id];
                  
                  return (
                    <div key={player.id} style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      background: isSpeaking ? 'rgba(99,102,241,0.08)' : 'rgba(5, 9, 16, 0.4)',
                      border: isSpeaking ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                      borderRadius: '12px', padding: '0.65rem 0.85rem',
                      transition: 'all 0.2s ease', position: 'relative'
                    }}>
                      <span style={{ fontSize: '1.3rem' }}>{player.avatar}</span>
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <div style={{ fontWeight: '700', fontSize: '0.85rem', color: '#fff' }}>
                          {player.handle}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          Level {player.level}
                        </div>
                      </div>
                      
                      {isSpeaking && (
                        <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
                          {[1,2,3,4].map(w => (
                            <div key={w} style={{ width: '2px', height: `${Math.random()*12 + 4}px`, background: 'var(--accent-primary)', borderRadius: '1px' }} />
                          ))}
                        </div>
                      )}

                      {isScanned && (
                        <span style={{
                          fontSize: '0.65rem', fontWeight: '800', borderRadius: '4px', padding: '0.1rem 0.4rem',
                          background: isScanned.includes('Criminal') ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                          color: isScanned.includes('Criminal') ? 'var(--error)' : 'var(--success)'
                        }}>
                          {isScanned.includes('Criminal') ? '😈 CRIMINAL' : isScanned.includes('Doctor') ? '🩺 DOCTOR' : '👤 CIV'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Action Bar: Voice Recorder alibi submission */}
            <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem', alignItems: 'center' }}>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#fff' }}>Provide Your Voice Alibi</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Defend yourself aloud to feeding Hatchling biometric models
                </div>
              </div>

              {!isRecording ? (
                <button className="premium-btn" onClick={handleStartRecord} style={{ width: 'auto', padding: '0.75rem 2rem', background: 'var(--error)' }}>
                  🎙️ Record Speech Alibi
                </button>
              ) : (
                <button className="premium-btn animate-pulse" onClick={handleStopRecord} style={{ width: 'auto', padding: '0.75rem 2rem', background: '#e11d48' }}>
                  ⏹️ Stop & Submit ({recordedSec}s)
                </button>
              )}
            </div>

          </div>
        )}

        {/* NIGHT ACTION STATE */}
        {gameState === 'night_action' && (
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <div style={{ display: 'inline-flex', padding: '0.5rem 1.25rem', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '20px', marginBottom: '1.5rem', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.1rem' }}>🌙</span>
              <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Night Phase: Gudachari Investigation
              </span>
            </div>
            
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              Scan sus vocal waveforms
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2.5rem', maxWidth: '500px', margin: '0 auto 2.5rem auto' }}>
              Analyze stress frequency anomalies to reveal one player\'s true identity.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
              {lobbyPlayers.filter(p => p.id !== 'me').map(bot => {
                const isScanned = scannedPlayers[bot.id];
                return (
                  <div key={bot.id} className="premium-glass-panel" style={{
                    padding: '1.25rem', borderRadius: '20px', border: '1px solid var(--border-subtle)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem',
                    background: 'rgba(255,255,255,0.01)'
                  }}>
                    <div style={{ fontSize: '2.5rem' }}>{bot.avatar}</div>
                    <div>
                      <div style={{ fontWeight: '700', color: '#fff' }}>{bot.handle}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Alibi: &ldquo;{room.alibis[bot.handle].slice(0, 30)}...&rdquo;
                      </div>
                    </div>

                    {isScanned ? (
                      <div style={{
                        fontWeight: '800', fontSize: '0.85rem', padding: '0.4rem 1rem', borderRadius: '8px',
                        background: isScanned.includes('Criminal') ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                        color: isScanned.includes('Criminal') ? 'var(--error)' : 'var(--success)'
                      }}>
                        {isScanned}
                      </div>
                    ) : (
                      <button
                        className="premium-btn"
                        onClick={() => handlePerformScan(bot)}
                        disabled={scanning}
                        style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                      >
                        🔍 Scan Stress
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Scan animation overlay */}
            {scanning && (
              <div style={{
                position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(5, 11, 20, 0.85)', backdropFilter: 'blur(8px)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem'
              }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', border: '2px dashed var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', animation: 'spin 4s linear infinite' }}>
                  🔎
                </div>
                <div style={{ fontWeight: '800', fontSize: '1.2rem', color: '#fff' }}>Analyzing Voice Sub-Harmonics...</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Checking pitch variations & micro-hesitations</div>
              </div>
            )}

            {/* Scan Result Modal */}
            {scanResult && (
              <div style={{
                position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(5, 11, 20, 0.88)', backdropFilter: 'blur(8px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
              }}>
                <div className="premium-glass-panel animate-scale-up" style={{ width: '100%', maxWidth: '380px', padding: '2.5rem 2rem', borderRadius: '28px', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔎</div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff', margin: '0 0 0.5rem' }}>Scan Analysis</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    Suspicious pattern metrics for <span style={{ color: '#fff', fontWeight: '700' }}>{scanResult.handle}</span>
                  </p>

                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1.25rem', marginBottom: '2rem', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Vibe Stress index:</span>
                      <span style={{ fontWeight: '700', color: scanResult.stress.includes('High') ? 'var(--error)' : 'var(--success)' }}>{scanResult.stress}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>True Role:</span>
                      <span style={{ fontWeight: '800', color: scanResult.role.includes('Criminal') ? 'var(--error)' : 'var(--success)' }}>{scanResult.role}</span>
                    </div>
                  </div>

                  <button className="premium-btn" onClick={() => { setScanResult(null); setGameState('voting'); }} style={{ width: '100%' }}>
                    Confirm & Enter Vote
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VOTING STATE */}
        {gameState === 'voting' && (
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              Day Council: Cast Your Vote
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2.5rem' }}>
              The AI Judge calls for elimination. Select the player you believe is the Criminal.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
              {lobbyPlayers.filter(p => p.id !== 'me').map(bot => {
                const isScanned = scannedPlayers[bot.id];
                return (
                  <div key={bot.id} className="premium-glass-panel" style={{
                    padding: '1.5rem 1.25rem', borderRadius: '24px', border: '1px solid var(--border-subtle)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem',
                    background: 'rgba(255,255,255,0.01)'
                  }}>
                    <div style={{ fontSize: '2.5rem' }}>{bot.avatar}</div>
                    <div>
                      <div style={{ fontWeight: '800', color: '#fff', fontSize: '1rem' }}>{bot.handle}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Level {bot.level}
                      </div>
                    </div>

                    {isScanned && (
                      <span style={{
                        fontSize: '0.65rem', fontWeight: '800', borderRadius: '4px', padding: '0.1rem 0.5rem',
                        background: isScanned.includes('Criminal') ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                        color: isScanned.includes('Criminal') ? 'var(--error)' : 'var(--success)'
                      }}>
                        {isScanned}
                      </span>
                    )}

                    <button
                      className="premium-btn"
                      onClick={() => handleCastVote(bot.id)}
                      style={{ background: 'var(--error)', fontSize: '0.85rem' }}
                    >
                      Vote Elim
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VERDICT STATE */}
        {gameState === 'verdict' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            {eliminatedPlayer === MOCK_PLAYERS_POOL.find(p => p.isCriminal).id ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '5rem', animation: 'bounce 1s infinite' }}>🎉</span>
                <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--success)' }}>VICTORY</h2>
                <h3 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: '700' }}>
                  {getPlayerHandle(eliminatedPlayer)} was voted out!
                </h3>
                <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: 'var(--success)', fontWeight: '800', padding: '0.4rem 1.5rem', borderRadius: '20px', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  True Role: 😈 CRIMINAL (Thief)
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '480px', lineHeight: '1.6', margin: '0 0 2rem 0' }}>
                  The Gudachari successfully scanned and exposed the Criminal. The Hatchling was fed with high-quality, authentic emotional vocal data!
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 2rem', marginBottom: '2.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>🎁</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Hatchling XP reward</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>+300 XP Earned</div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '5rem' }}>💀</span>
                <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--error)' }}>DEFEAT</h2>
                <h3 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: '700' }}>
                  {getPlayerHandle(eliminatedPlayer)} was voted out.
                </h3>
                <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--error)', fontWeight: '800', padding: '0.4rem 1.5rem', borderRadius: '20px', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  True Role: 👤 CIVILIAN
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '480px', lineHeight: '1.6', margin: '0 0 2rem 0' }}>
                  You voted out an innocent civilian! The Criminal escaped and sabotaged the Hatchling's database sync.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 2rem', marginBottom: '2.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>🎁</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Consolation XP reward</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-muted)' }}>+100 XP Earned</div>
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', marginBottom: '2rem', width: '100%' }}>
              <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem' }}>Add Game Players as Friends</h4>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {MOCK_PLAYERS_POOL.map(player => (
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
              <button className="premium-btn" onClick={handleFinishGame} style={{ width: 'auto', padding: '0.9rem 3rem' }}>
                Claim Rewards & Exit
              </button>
            </div>
          </div>
        )}

      </div>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .animate-flip {
          animation: cardFlip 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes cardFlip {
          0% { transform: rotateY(180deg) scale(0.9); opacity: 0; }
          100% { transform: rotateY(0) scale(1); opacity: 1; }
        }
        .animate-scale-up {
          animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes scaleUp {
          0% { transform: scale(0.85); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
