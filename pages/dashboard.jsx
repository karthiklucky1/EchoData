import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthGuard } from '@/lib/useAuthGuard';
import StatWidget from '@/components/Dashboard/StatWidget';
import StreakProgress from '@/components/Dashboard/StreakProgress';
import TaskCard from '@/components/Dashboard/TaskCard';
import CompletedTaskCard from '@/components/Dashboard/CompletedTaskCard';
import LockedTaskCard from '@/components/Dashboard/LockedTaskCard';
import WalletPanel from '@/components/Dashboard/WalletPanel';
import NotificationBell from '@/components/Dashboard/NotificationBell';
import ActivityFeed from '@/components/Social/ActivityFeed';
import EchoStudio from '@/components/Tasks/EchoStudio';
import ProfileCard from '@/components/Social/ProfileCard';
import WithdrawModal from '@/components/Rewards/WithdrawModal';
import SkinShop from '@/components/Egg/SkinShop';
import ReferralPanel from '@/components/Rewards/ReferralPanel';
import ImageDescriptionTask from '@/components/Tasks/ImageDescriptionTask';
import EmotionReadingTask from '@/components/Tasks/EmotionReadingTask';
import SpeedRoundTask from '@/components/Tasks/SpeedRoundTask';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import SocialLobby from '@/components/Dashboard/SocialLobby';
import LiveVoiceArena from '@/components/Tasks/LiveVoiceArena';
import EchoUndercover from '@/components/Tasks/EchoUndercover';
import CoupleFinder from '@/components/Tasks/CoupleFinder';
import { useTranslation } from '@/lib/LocalizationContext';
import DirectMessagesPanel from '@/components/Dashboard/DirectMessagesPanel';
import FriendsPanel from '@/components/Dashboard/FriendsPanel';

const TIER_CONFIG = {
  Silver:  { tasksPerDay: 5,  payMultiplier: 1.2 },
  Gold:    { tasksPerDay: 7,  payMultiplier: 1.5 },
  Purple:  { tasksPerDay: 10, payMultiplier: 2.0 },
};


function getTodayEarnings(transactions) {
  const today = new Date().toDateString();
  return transactions
    .filter(t => t.type === 'earning' && new Date(t.created_at).toDateString() === today)
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
}

function getInitials(fullName, email) {
  if (fullName && fullName.trim()) {
    const words = fullName.trim().split(/\s+/);
    return words.slice(0, 2).map(w => w[0].toUpperCase()).join('');
  }
  if (email) return email[0].toUpperCase();
  return '?';
}

export default function Dashboard() {
  const ready = useAuthGuard();
  const router = useRouter();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [timeLeft, setTimeLeft] = useState('');
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks'|'social'|'friends'|'messages'|'studio'|'rewards'
  const [activeMatch, setActiveMatch] = useState(null);
  const [activeDmPlayer, setActiveDmPlayer] = useState(null);
  // Streak multiplier
  const [loginStreak, setLoginStreak] = useState(0);
  // New feature modals
  const [showSkinShop, setShowSkinShop] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [currentSkin, setCurrentSkin] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('echo_active_skin') || 'default' : 'default');
  // Onboarding
  const [onboardingStep, setOnboardingStep] = useState(() => typeof window !== 'undefined' && !localStorage.getItem('echo_onboarded') ? 1 : 0);
  // Active mini task
  const [activeMiniTask, setActiveMiniTask] = useState(null); // 'image'|'emotion'|'speed'
  // Bonus task slot count
  const [bonusSlots, setBonusSlots] = useState(() => typeof window !== 'undefined' ? parseInt(localStorage.getItem('echo_bonus_slots') || '0') : 0);
  const [dmMessages, setDmMessages] = useState({
    '1': [
      { sender: 'NeonPhoenix', text: 'Hey! Ready for some speech tasks?', time: '03:12 PM', isMe: false }
    ],
    '2': [
      { sender: 'VortexTiger', text: 'Hey there! Ready to stake some XP in a voice match?', time: '03:10 PM', isMe: false }
    ],
    '3': [
      { sender: 'CipherBlade', text: 'Let\'s collaborate on the Hindi translation prompts.', time: '03:00 PM', isMe: false }
    ],
    '4': [
      { sender: 'QuantumNova', text: 'What level is your Hatchling at?', time: '02:30 PM', isMe: false }
    ],
    '5': [
      { sender: 'SolarRaptor', text: 'Good job on that Dialect task today!', time: '01:15 PM', isMe: false }
    ],
    '6': [
      { sender: 'DeltaShadow', text: 'DMs are active! Let\'s earn some rewards.', time: '12:00 PM', isMe: false }
    ]
  });
  const [alarmSeconds, setAlarmSeconds] = useState(0); // Starts inactive, triggers dynamically
  const [alarmOpen, setAlarmOpen] = useState(false);
  const [alarmSuccess, setAlarmSuccess] = useState(false);
  const [alarmRecording, setAlarmRecording] = useState(false);
  const [alarmRecordSeconds, setAlarmRecordSeconds] = useState(3);

  // Task Challenge Builder states
  const [challengeBuilderOpen, setChallengeBuilderOpen] = useState(false);
  const [challengeOpponent, setChallengeOpponent] = useState(null);
  const [challengeMode, setChallengeMode] = useState('direct'); // 'direct' or 'random'
  const [selectedChallengeTask, setSelectedChallengeTask] = useState('🎙️ Accent Battle');
  const [challengeStake, setChallengeStake] = useState(100);
  const [isSendingChallenge, setIsSendingChallenge] = useState(false);
  const [challengeStatusText, setChallengeStatusText] = useState('');
  const [xpFloat, setXpFloat] = useState(null); // { amount, key }
  const [milestoneModal, setMilestoneModal] = useState(null); // { day, icon, title, reward }

  const handleInitiateChallenge = (opponent) => {
    setChallengeOpponent(opponent);
    setChallengeMode('direct');
    setChallengeBuilderOpen(true);
    setIsSendingChallenge(false);
    setChallengeStatusText('');
  };

  const handleSendChallengeSubmit = () => {
    setIsSendingChallenge(true);
    setChallengeStatusText('Sending task challenge request...');

    if (challengeMode === 'direct') {
      setTimeout(() => {
        setChallengeStatusText(`Waiting for ${challengeOpponent?.handle || challengeOpponent?.name || 'opponent'} to accept...`);

        setTimeout(() => {
          if (challengeOpponent?.online !== false) {
            const opponentId = challengeOpponent?.id || '2';
            const acceptMsg = {
              sender: challengeOpponent?.handle || challengeOpponent?.name || 'VortexTiger',
              text: `🎮 Challenge accepted! Let's stake ${challengeStake} XP on the "${selectedChallengeTask}" prompt. Starting match!`,
              time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
              isMe: false
            };
            setDmMessages(prev => ({
              ...prev,
              [opponentId]: [...(prev[opponentId] || []), acceptMsg]
            }));

            setChallengeBuilderOpen(false);
            setIsSendingChallenge(false);
            setActiveMatch({ opponent: challengeOpponent, stakedAmount: challengeStake, task: selectedChallengeTask });
          } else {
            const opponentId = challengeOpponent?.id || '6';
            const inviteMsg = {
              sender: 'You',
              text: `⚔️ Sent a Direct Task Challenge! Staked: ${challengeStake} XP. Task: ${selectedChallengeTask}. (Open DMs to accept when online)`,
              time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
              isMe: true
            };
            setDmMessages(prev => ({
              ...prev,
              [opponentId]: [...(prev[opponentId] || []), inviteMsg]
            }));

            setChallengeStatusText(`Opponent is offline. Invitation posted to their DMs inbox!`);
            setTimeout(() => {
              setChallengeBuilderOpen(false);
              setIsSendingChallenge(false);
            }, 2500);
          }
        }, 2000);
      }, 1500);
    } else {
      setTimeout(() => {
        setChallengeStatusText('Posting task challenge to matchmaking pool...');
        setTimeout(() => {
          const onlinePlayers = [
            { id: '1', handle: 'NeonPhoenix', level: 12, game: 'echoData: Core', online: true },
            { id: '2', handle: 'VortexTiger', level: 22, game: 'echoData: Core', online: true },
            { id: '3', handle: 'CipherBlade', level: 14, game: 'echoData: Core', online: true },
            { id: '5', handle: 'SolarRaptor', level: 16, game: 'echoData: Core', online: true }
          ].filter(p => p.handle !== (challengeOpponent?.handle || ''));
          
          const randomOpponent = onlinePlayers[Math.floor(Math.random() * onlinePlayers.length)] || onlinePlayers[0];
          setChallengeStatusText(`Random Lobby Opponent matched: ${randomOpponent.handle}! Entering arena...`);

          setTimeout(() => {
            setChallengeBuilderOpen(false);
            setIsSendingChallenge(false);
            setActiveMatch({ opponent: randomOpponent, stakedAmount: challengeStake, task: selectedChallengeTask });
          }, 1800);
        }, 2000);
      }, 1500);
    }
  };

  const CHALLENGE_TASKS = [
    '🎙️ Accent Battle',
    '📝 Word Swap',
    '🎥 Lip Sync',
    '🎲 Wild Card',
    '📖 Story Chain',
    '🕵️‍♂️ Gudachari Clash'
  ];

  useEffect(() => {
    if (!alarmRecording) return;
    if (alarmRecordSeconds <= 0) {
      setAlarmRecording(false);
      setAlarmSuccess(true);
      const timeout = setTimeout(() => {
        setAlarmOpen(false);
        setAlarmSeconds(0); // Close banner
        handleCompleteMatch(250); // Add 250 XP
        setAlarmRecordSeconds(3); // Reset
      }, 2000);
      return () => clearTimeout(timeout);
    }
    const interval = setInterval(() => {
      setAlarmRecordSeconds(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [alarmRecording, alarmRecordSeconds]);

  useEffect(() => {
    if (alarmSeconds <= 0) return;
    const interval = setInterval(() => {
      setAlarmSeconds(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [alarmSeconds]);

  // Daily login streak tracking
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const today = new Date().toDateString();
    const lastLogin = localStorage.getItem('echo_last_login');
    const streak = parseInt(localStorage.getItem('echo_login_streak') || '0');
    if (lastLogin === today) {
      setLoginStreak(streak);
      return;
    }
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const newStreak = lastLogin === yesterday ? streak + 1 : 1;
    localStorage.setItem('echo_login_streak', String(newStreak));
    localStorage.setItem('echo_last_login', today);
    setLoginStreak(newStreak);

    const MILESTONES = [
      { day: 3,  icon: '🥉', title: '3-Day Streak!',    reward: '+200 Bonus XP unlocked' },
      { day: 7,  icon: '🔥', title: '7-Day Legend!',    reward: '+500 Bonus XP + 1.5x multiplier active' },
      { day: 14, icon: '💎', title: '2-Week Champion!', reward: 'Medical category tasks unlocked' },
      { day: 30, icon: '👑', title: '30-Day Royalty!',  reward: 'Golden Chest drop + 3x XP multiplier' },
    ];
    const milestone = MILESTONES.find(m => m.day === newStreak);
    if (milestone) setMilestoneModal(milestone);
  }, []);

  // Dynamic Daytime Random Alarm Trigger (Once a day, between 9 AM and 9 PM)
  useEffect(() => {
    const today = new Date().toDateString();
    const lastTriggered = localStorage.getItem('echo_alarm_date');
    const currentHour = new Date().getHours();
    const isDaytime = currentHour >= 9 && currentHour < 21;

    if (lastTriggered === today || !isDaytime) {
      setAlarmSeconds(0);
      return;
    }

    // Simulate daytime alarm trigger event. 
    // Triggers 4 seconds after page load for demonstration, then persists to prevent double triggers today.
    const triggerTimeout = setTimeout(() => {
      setAlarmSeconds(120); // 2 minute countdown
      localStorage.setItem('echo_alarm_date', today);
    }, 4000);

    return () => clearTimeout(triggerTimeout);
  }, []);

  const handleCompleteMatch = async (xpDiff) => {
    if (!profile) return;
    const currentXp = typeof profile.xp_points === 'number' ? profile.xp_points : 0;
    const newXp = Math.max(0, currentXp + xpDiff);
    const newLevel = Math.max(1, Math.floor(newXp / 10000) + 1);

    // Trigger floating XP animation
    if (xpDiff > 0) setXpFloat({ amount: xpDiff, key: Date.now() });

    setProfile(prev => ({
      ...prev,
      xp_points: newXp,
      hatchling_level: newLevel
    }));

    await supabase.from('users').update({
      xp_points: newXp,
      hatchling_level: newLevel
    }).eq('id', profile.id);

    setActiveMatch(null);
  };

  const handleJoinUndercoverRoom = (roomKey) => {
    setActiveMatch({
      isUndercover: true,
      roomKey: roomKey,
      stakedAmount: 100,
      task: `🕵️‍♂️ Undercover: ${roomKey}`
    });
  };

  const handleJoinCoupleFinder = () => {
    setActiveMatch({
      isCoupleFinder: true,
      roomKey: 'couple',
      stakedAmount: 100,
      task: '💖 Couple Finder'
    });
  };

  const handleCompleteUndercover = async (xpDiff, xpEarned) => {
    const netXpChange = xpDiff + xpEarned;
    await handleCompleteMatch(netXpChange);
  };

  const handleCompleteCoupleFinder = async (pointsDiff, xpEarned, matchedPartner) => {
    await handleCompleteMatch(pointsDiff + xpEarned);

    if (pointsDiff > 0 && matchedPartner) {
      setActiveTab('messages');
      const partnerObj = {
        id: matchedPartner.id,
        handle: matchedPartner.handle,
        level: matchedPartner.level,
        game: 'echoData: Core',
        online: true
      };
      setActiveDmPlayer(partnerObj);

      const greetingMsg = {
        sender: matchedPartner.handle,
        text: `Hey! I'm so glad we connected in the Couple Finder room! Let's work together to unlock more challenges. 💖`,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        isMe: false
      };

      setDmMessages(prev => ({
        ...prev,
        [matchedPartner.id]: [...(prev[matchedPartner.id] || []), greetingMsg]
      }));
    }
  };

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const diff = tomorrow - now;
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${h}h ${m}m`);
    };
    updateTimer();
    const timer = setInterval(updateTimer, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!profile) return;
    const level = profile.hatchling_level || 1;
    document.body.classList.remove('theme-silver', 'theme-gold', 'theme-purple');
    if (level >= 1 && level <= 9) {
      document.body.classList.add('theme-silver');
    } else if (level >= 10 && level <= 19) {
      document.body.classList.add('theme-gold');
    } else if (level >= 20) {
      document.body.classList.add('theme-purple');
    }
    return () => {
      document.body.classList.remove('theme-silver', 'theme-gold', 'theme-purple');
    };
  }, [profile?.hatchling_level]);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }

      const today = new Date().toISOString().split('T')[0];

      const [{ data: profileData }, { data: txData }] = await Promise.all([
        supabase.from('users').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('wallet_transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
      ]);

      setProfile(profileData);
      setTransactions(txData || []);

      // Load today's assigned tasks
      let { data: taskData } = await supabase
        .from('daily_user_tasks')
        .select('*, tasks(*)')
        .eq('user_id', user.id)
        .eq('assigned_date', today);

      // Auto-assign tasks if none exist for today
      if (!taskData || taskData.length === 0) {
        const level = profileData?.hatchling_level || 1;
        const tier = level >= 20 ? 'Purple' : level >= 10 ? 'Gold' : 'Silver';
        const cap = TIER_CONFIG[tier]?.tasksPerDay || 3;
        const { data: availableTasks } = await supabase
          .from('tasks')
          .select('id')
          .eq('is_active', true)
          .limit(cap);

        if (availableTasks && availableTasks.length > 0) {
          const inserts = availableTasks.map(t => ({
            user_id: user.id,
            task_id: t.id,
            assigned_date: today,
            status: 'available',
          }));
          await supabase.from('daily_user_tasks').insert(inserts);

          // Re-fetch with full task data
          const { data: fresh } = await supabase
            .from('daily_user_tasks')
            .select('*, tasks(*)')
            .eq('user_id', user.id)
            .eq('assigned_date', today);
          taskData = fresh;
        } else {
          // Seeding client-side dynamic fallback tasks if database tasks table is empty
          taskData = [
            {
              id: 'mock-voice-1',
              status: 'available',
              tasks: {
                id: 'mock-voice-1',
                type: 'Voice Recording',
                title: '🤖 AI Speech Prompt: Dialect Training',
                difficulty: 'Easy',
                time_estimate: '3 mins',
                base_pay: 1.20
              }
            },
            {
              id: 'mock-text-2',
              status: 'available',
              tasks: {
                id: 'mock-text-2',
                type: 'Text / Translation',
                title: '🤖 AI Prompt Translation: EN → HI',
                difficulty: 'Medium',
                time_estimate: '5 mins',
                base_pay: 1.50
              }
            },
            {
              id: 'mock-video-3',
              status: 'available',
              tasks: {
                id: 'mock-video-3',
                type: 'Video Recording',
                title: '🤖 AI Facial Mapping: Lip-Sync Challenge',
                difficulty: 'Hard',
                time_estimate: '7 mins',
                base_pay: 2.50
              }
            }
          ];
        }
      }

      setTasks(taskData || []);
      setLoading(false);
    }
    load();
  }, [router]);

  if (!ready) return null;

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
        <style>{`
          @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
          .sk { background: linear-gradient(90deg, var(--bg-card,#1e293b) 25%, rgba(255,255,255,0.06) 50%, var(--bg-card,#1e293b) 75%); background-size: 800px 100%; animation: shimmer 1.4s infinite; border-radius: 8px; }
        `}</style>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div className="sk" style={{ width: '180px', height: '36px' }} />
          <div className="sk" style={{ width: '38px', height: '38px', borderRadius: '50%' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {[1, 2, 3].map(i => <div key={i} className="sk" style={{ height: '110px' }} />)}
        </div>
        <div className="sk" style={{ height: '64px', marginBottom: '1.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {[1, 2, 3].map(i => <div key={i} className="sk" style={{ height: '160px' }} />)}
        </div>
      </div>
    );
  }

  const level = profile?.hatchling_level || 1;
  let tier = 'Silver';
  if (level >= 10 && level <= 19) {
    tier = 'Gold';
  } else if (level >= 20) {
    tier = 'Purple';
  }
  const tierConfig = TIER_CONFIG[tier] || TIER_CONFIG.Silver;
  const streak = profile?.current_streak || 0;
  const todayEarnings = getTodayEarnings(transactions);

  // Build real tasks with status from daily_user_tasks
  const realTasks = tasks.map(dt => ({
    id: dt.id,
    type: dt.tasks?.type,
    title: dt.tasks?.title,
    difficulty: dt.tasks?.difficulty,
    timeEstimate: dt.tasks?.time_estimate,
    payout: ((dt.tasks?.base_pay || 0) * tierConfig.payMultiplier).toFixed(2),
    status: dt.status,
  }));

  // Real tasks within tier capacity — split into available vs completed
  const withinCapacity = realTasks.slice(0, tierConfig.tasksPerDay);
  const availableTasks = withinCapacity.filter(t => t.status === 'available');
  const completedTasks = withinCapacity.filter(t => t.status === 'completed');

  // Tasks beyond tier capacity — show as locked
  const lockedTasks = realTasks.slice(tierConfig.tasksPerDay);

  const walletState = {
    available: parseFloat(profile?.wallet_available || 0),
    pending: parseFloat(profile?.wallet_pending || 0),
    lifetime: parseFloat(profile?.lifetime_earnings || 0),
    history: transactions.map(t => ({
      desc: t.description || (t.type === 'withdrawal' ? 'Withdrawal' : 'Task Earning'),
      amount: t.type === 'withdrawal' ? -parseFloat(t.amount) : parseFloat(t.amount),
      status: t.status,
      date: new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })),
  };

  const firstName = profile?.full_name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const initials = getInitials(profile?.full_name, profile?.email);

  const streakMultiplier = loginStreak >= 30 ? 3 : loginStreak >= 7 ? 2 : loginStreak >= 3 ? 1.5 : 1;

  // Hatchling personality message
  const allTasksDone = availableTasks.length === 0 && completedTasks.length > 0;
  const noTasksStarted = availableTasks.length > 0 && completedTasks.length === 0;
  const hatchlingMsg = allTasksDone
    ? { emoji: '😴', msg: "All done! I'm fully fed today. See you tomorrow!" }
    : loginStreak >= 7
    ? { emoji: '🔥', msg: `${loginStreak} days in a row — we're unstoppable!` }
    : noTasksStarted
    ? { emoji: '🥚', msg: "I'm hungry! Feed me some voice data to grow!" }
    : { emoji: '💪', msg: 'Keep going! Every recording makes me stronger.' };

  // Tier progress (within current level, toward next level)
  const xpPoints = profile?.xp_points || 0;
  const xpInLevel = xpPoints % 10000;
  const levelProgressPct = (xpInLevel / 10000) * 100;
  const xpToNextLevel = 10000 - xpInLevel;
  const nextTierName = tier === 'Silver' ? 'Gold' : tier === 'Gold' ? 'Purple' : null;
  const levelsToNextTier = tier === 'Silver' ? Math.max(0, 10 - level) : tier === 'Gold' ? Math.max(0, 20 - level) : 0;

  return (
    <div className="premium-page-pad" style={{ minHeight: '100vh', padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>

      {/* Onboarding Tutorial Overlay */}
      {onboardingStep > 0 && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.08))',
            border: '1px solid var(--border-subtle)',
            borderRadius: '24px', padding: '2.5rem', maxWidth: '440px', width: '100%',
            textAlign: 'center', backdropFilter: 'blur(20px)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {onboardingStep === 1 ? '📋' : onboardingStep === 2 ? '⚔️' : '🥚'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {[1,2,3].map(s => (
                <div key={s} style={{ width: '28px', height: '4px', borderRadius: '2px',
                  background: s <= onboardingStep ? 'var(--accent-secondary)' : 'rgba(255,255,255,0.15)'
                }} />
              ))}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              {onboardingStep === 1 ? 'Complete Daily Tasks' : onboardingStep === 2 ? 'Challenge Friends' : 'Hatch Your Echo Egg'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '2rem' }}>
              {onboardingStep === 1
                ? 'Complete voice, text, and video tasks every day to earn XP and real rewards.'
                : onboardingStep === 2
                ? 'Challenge friends or random players to a Voice Duel. Stake XP and win big!'
                : 'Your Echo Egg levels up as you earn XP. Hatch rare creatures and unlock special abilities!'}
            </p>
            <button
              onClick={() => {
                if (onboardingStep < 3) { setOnboardingStep(s => s + 1); }
                else { setOnboardingStep(0); if (typeof window !== 'undefined') localStorage.setItem('echo_onboarded', '1'); }
              }}
              style={{
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: '#fff', border: 'none', borderRadius: '12px', padding: '0.85rem 2rem',
                fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', width: '100%'
              }}
            >
              {onboardingStep < 3 ? 'Next →' : "Let's Go! 🚀"}
            </button>
            <button onClick={() => { setOnboardingStep(0); if (typeof window !== 'undefined') localStorage.setItem('echo_onboarded', '1'); }}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', marginTop: '0.75rem' }}
            >Skip tutorial</button>
          </div>
        </div>
      )}

      {/* XP Float animation overlay */}
      {xpFloat && (
        <div
          key={xpFloat.key}
          className="xp-float-popup"
          onAnimationEnd={() => setXpFloat(null)}
        >
          +{xpFloat.amount.toLocaleString()} XP
        </div>
      )}

      {/* Streak Milestone Modal */}
      {milestoneModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 300,
          background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(14px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.14), rgba(16,185,129,0.08))',
            border: '1px solid rgba(245,158,11,0.45)',
            borderRadius: '28px', padding: '3rem 2.5rem', maxWidth: '400px', width: '100%',
            textAlign: 'center', animation: 'bounceIn 0.5s cubic-bezier(0.22,1,0.36,1)',
          }}>
            <div style={{ fontSize: '4.5rem', marginBottom: '0.75rem', lineHeight: 1 }}>{milestoneModal.icon}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '0.5rem' }}>
              Streak Milestone
            </div>
            <h2 style={{ fontSize: '1.9rem', fontWeight: '900', color: '#fff', margin: '0 0 0.5rem' }}>
              {milestoneModal.title}
            </h2>
            <div style={{
              display: 'inline-block', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: '20px', padding: '0.4rem 1.1rem', fontSize: '0.9rem', fontWeight: '700',
              color: 'var(--success)', margin: '0.5rem 0 1.25rem',
            }}>
              {milestoneModal.reward}
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.55', margin: '0 0 2rem' }}>
              You're building an unstoppable habit. Keep going to unlock bigger rewards!
            </p>
            <button
              onClick={() => setMilestoneModal(null)}
              className="premium-btn"
              style={{ width: 'auto', padding: '0.9rem 2.5rem', fontSize: '1rem' }}
            >
              Claim Reward 🎁
            </button>
          </div>
        </div>
      )}

      {/* Top bar: greeting + notification bell + avatar link */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', position: 'relative', zIndex: 10, flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 className="premium-title" style={{ fontSize: 'clamp(1.35rem, 5vw, 2rem)', margin: 0 }}>{greeting}, {firstName}</h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexShrink: 0 }}>
          {/* Streak badge */}
          {loginStreak >= 2 && (
            <div style={{
              background: loginStreak >= 7 ? 'linear-gradient(135deg,#f59e0b,#ef4444)' : 'rgba(245,158,11,0.15)',
              border: '1px solid rgba(245,158,11,0.4)', borderRadius: '20px',
              padding: '0.3rem 0.75rem', fontSize: '0.78rem', fontWeight: '800', color: '#fbbf24',
              display: 'flex', alignItems: 'center', gap: '0.3rem'
            }}>
              🔥 {loginStreak}d · {streakMultiplier}x XP
            </div>
          )}

          {/* Global Friends Shortcut */}
          <button
            onClick={() => setActiveTab('friends')}
            style={{
              background: activeTab === 'friends' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              border: activeTab === 'friends' ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              color: '#fff',
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '1.05rem',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === 'friends' ? '0 0 10px rgba(99, 102, 241, 0.25)' : 'none',
              borderStyle: 'solid'
            }}
            title="Friends"
          >
            👥
          </button>

          {/* Global DMs Shortcut */}
          <button
            onClick={() => {
              setActiveTab('messages');
              if (!activeDmPlayer) {
                setActiveDmPlayer({ id: '2', handle: 'VortexTiger', level: 18, game: 'echoData: Core', online: true });
              }
            }}
            style={{
              background: activeTab === 'messages' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              border: activeTab === 'messages' ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              color: '#fff',
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '1.05rem',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === 'messages' ? '0 0 10px rgba(99, 102, 241, 0.25)' : 'none',
              position: 'relative',
              borderStyle: 'solid'
            }}
            title="Direct Messages"
          >
            ✉️
            <span style={{
              position: 'absolute', top: '2px', right: '2px',
              width: '8px', height: '8px', borderRadius: '50%',
              background: 'var(--error, #ef4444)'
            }} />
          </button>

          <NotificationBell />
          <Link href="/settings">
            <div style={{
              width: '38px', height: '38px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-primary, #7c3aed), var(--accent-secondary, #06b6d4))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.95rem', fontWeight: '700', color: '#fff', cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(124,58,237,0.35)', flexShrink: 0, userSelect: 'none',
            }}>
              {initials}
            </div>
          </Link>
        </div>
      </div>

      {/* Activity Feed ticker */}
      <ActivityFeed />

      {/* Hatchling personality message */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.85rem',
        background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.18)',
        borderRadius: '12px', padding: '0.7rem 1.25rem', marginBottom: '1.25rem',
      }}>
        <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>{hatchlingMsg.emoji}</span>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Your Hatchling: </span>
          <span style={{ fontStyle: 'italic' }}>"{hatchlingMsg.msg}"</span>
        </div>
      </div>

      <div className="stat-widgets-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <StatWidget
          title="Today's Earnings"
          value={`$${todayEarnings.toFixed(2)}`}
          subtitle={todayEarnings > 0 ? 'Keep going!' : 'Complete tasks to earn'}
          icon="💰"
        />
        <StatWidget
          title="Quality Score"
          value={profile?.quality_score ? `${profile.quality_score}%` : '—'}
          subtitle={profile?.quality_score ? 'Keep it up!' : 'Complete tasks to build score'}
          icon="⭐"
        />
        <StreakProgress
          currentStreak={streak}
          tier={tier}
          tasksPerDay={tierConfig.tasksPerDay}
          payMultiplier={tierConfig.payMultiplier}
        />
        {/* Tier / Level Progress widget */}
        <div className="premium-glass-panel" style={{ padding: '1rem 1.25rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{
              fontSize: '1.25rem', background: 'rgba(245,158,11,0.08)', padding: '0.5rem',
              borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '40px', height: '40px', flexShrink: 0, border: '1px solid rgba(245,158,11,0.18)',
            }}>
              {tier === 'Purple' ? '👑' : tier === 'Gold' ? '🥇' : '🥈'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="premium-label" style={{ marginBottom: '0.1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Tier Progress
              </div>
              <div style={{
                fontSize: '1.3rem', fontWeight: '800',
                background: 'linear-gradient(135deg, var(--text-primary), var(--accent-secondary))',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: '1.1',
              }}>
                {tier} · Lv {level}
              </div>
              {/* XP bar within current level */}
              <div style={{ margin: '0.4rem 0 0.2rem', height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${levelProgressPct}%`,
                  background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                  borderRadius: '999px', transition: 'width 1s ease-out',
                  animation: 'xpBarFill 1.2s ease-out',
                }} />
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {nextTierName
                  ? `${xpToNextLevel.toLocaleString()} XP to next level · ${levelsToNextTier} lvl${levelsToNextTier !== 1 ? 's' : ''} to ${nextTierName}`
                  : 'Max tier reached!'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Echo Alarm Banner */}
      {alarmSeconds > 0 && (
        <div style={{
          background: 'linear-gradient(90deg, rgba(99,102,241,0.15), rgba(245,158,11,0.08))',
          border: '1px solid rgba(99,102,241,0.3)',
          borderRadius: '12px',
          padding: '0.85rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.4rem' }}>🚨</span>
            <div>
              <div style={{ fontSize: '0.9rem', color: 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                Echo Alarm Active!
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                Speak the sentence of the day in the next <span style={{ color: '#fff', fontWeight: '700' }}>{Math.floor(alarmSeconds / 60)}m {(alarmSeconds % 60).toString().padStart(2, '0')}s</span> to win a Golden Chest!
              </div>
            </div>
          </div>
          <button
            className="premium-btn"
            onClick={() => setAlarmOpen(true)}
            style={{ width: 'auto', padding: '0.5rem 1.25rem', fontSize: '0.85rem', background: 'var(--accent-secondary)' }}
          >
            🎙️ Speak Now
          </button>
        </div>
      )}

      {/* Echo Alarm Task Modal */}
      {alarmOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(5, 11, 20, 0.9)', backdropFilter: 'blur(10px)',
          zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
        }}>
          <div className="premium-glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem', borderRadius: '24px', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              🚨 Echo Alarm Challenge
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem', textTransform: 'uppercase' }}>
              Read the text clearly to submit your speech data
            </p>

            <div style={{
              background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)',
              padding: '1.5rem', borderRadius: '16px', fontSize: '1.1rem', fontWeight: '600',
              lineHeight: '1.5', color: '#fff', marginBottom: '1.5rem', fontStyle: 'italic'
            }}>
              "The speed of conversational AI models depends entirely on rich local speech patterns."
            </div>

            {alarmSuccess ? (
              <div style={{ padding: '1.5rem 0' }}>
                <span style={{ fontSize: '2.5rem' }}>🎉</span>
                <h4 style={{ color: 'var(--success)', fontWeight: '700', fontSize: '1.2rem', marginTop: '0.5rem' }}>Submission Approved!</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>+250 XP added to your Hatchling.</p>
              </div>
            ) : alarmRecording ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '60px', height: '60px', borderRadius: '50%',
                  background: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem', animation: 'pulse 1s infinite'
                }}>
                  🎙️
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--error)' }}>
                  Recording... {alarmRecordSeconds}s
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Keep reading the sentence aloud...</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <button
                  onClick={() => {
                    setAlarmRecording(true);
                    setAlarmRecordSeconds(3);
                  }}
                  className="premium-btn"
                  style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', border: 'none', cursor: 'pointer' }}
                >
                  🎙️
                </button>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tap to Record (3s minimum)</span>
              </div>
            )}
            
            {!alarmSuccess && !alarmRecording && (
              <button
                className="premium-btn premium-btn-secondary"
                onClick={() => setAlarmOpen(false)}
                style={{ marginTop: '1.5rem', width: '100%' }}
              >
                Close
              </button>
            )}
          </div>
        </div>
      )}

      {/* Skin Shop Modal */}
      {showSkinShop && (
        <SkinShop
          currentSkin={currentSkin}
          xpBalance={profile?.xp_points || 0}
          onPurchase={(skinId, cost) => {
            setCurrentSkin(skinId);
            if (typeof window !== 'undefined') localStorage.setItem('echo_active_skin', skinId);
            setProfile(prev => ({ ...prev, xp_points: Math.max(0, (prev?.xp_points || 0) - cost) }));
          }}
          onClose={() => setShowSkinShop(false)}
        />
      )}

      {/* UPI Withdraw Modal */}
      {showWithdraw && (
        <WithdrawModal
          xpBalance={profile?.xp_points || 0}
          onClose={() => setShowWithdraw(false)}
          onWithdraw={(xpSpent) => {
            setProfile(prev => ({ ...prev, xp_points: Math.max(0, (prev?.xp_points || 0) - xpSpent) }));
            setShowWithdraw(false);
          }}
        />
      )}

      {/* Mini Task Overlays */}
      {activeMiniTask === 'image' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <ImageDescriptionTask onComplete={(xp) => { setActiveMiniTask(null); setProfile(prev => ({ ...prev, xp_points: (prev?.xp_points || 0) + xp })); }} onCancel={() => setActiveMiniTask(null)} />
        </div>
      )}
      {activeMiniTask === 'emotion' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <EmotionReadingTask onComplete={(xp) => { setActiveMiniTask(null); setProfile(prev => ({ ...prev, xp_points: (prev?.xp_points || 0) + xp })); }} onCancel={() => setActiveMiniTask(null)} />
        </div>
      )}
      {activeMiniTask === 'speed' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <SpeedRoundTask onComplete={(xp) => { setActiveMiniTask(null); setProfile(prev => ({ ...prev, xp_points: (prev?.xp_points || 0) + xp })); }} onCancel={() => setActiveMiniTask(null)} />
        </div>
      )}

      {/* Social Live WebRTC Call Arena Overlay */}
      {activeMatch ? (
        activeMatch.isUndercover ? (
          <EchoUndercover
            roomKey={activeMatch.roomKey}
            stakedAmount={activeMatch.stakedAmount}
            onComplete={handleCompleteUndercover}
            onCancel={() => setActiveMatch(null)}
          />
        ) : activeMatch.isCoupleFinder ? (
          <CoupleFinder
            stakedAmount={activeMatch.stakedAmount}
            onComplete={handleCompleteCoupleFinder}
            onCancel={() => setActiveMatch(null)}
          />
        ) : (
          <div style={{ marginTop: '2rem' }}>
            <LiveVoiceArena
              opponent={activeMatch.opponent}
              stakedAmount={activeMatch.stakedAmount}
              challengeTask={activeMatch.task}
              onCompleteMatch={handleCompleteMatch}
              onCancelMatch={() => setActiveMatch(null)}
            />
          </div>
        )
      ) : (
        <>
          {/* Tab Selection */}
          <div className="dashboard-tab-bar">
            {[
              { id: 'tasks', label: '📋 Tasks' },
              { id: 'social', label: '👥 Lobby' },
              { id: 'undercover', label: '🎮 Games Lobby' },
              { id: 'studio', label: '🎬 Echo Studio' },
              { id: 'leaderboard', label: '🏅 Leaderboard' },
              { id: 'rewards', label: '💎 Rewards' },
            ].map(tab => (
              <button
                key={tab.id}
                className={`dashboard-tab-btn${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'messages' && !activeDmPlayer) {
                    setActiveDmPlayer({ id: '2', handle: 'VortexTiger', level: 18, game: 'echoData: Core', online: true });
                  }
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'friends' ? (
            <FriendsPanel
              onOpenDM={(player) => { setActiveDmPlayer(player); setActiveTab('messages'); }}
              onStartMatch={handleInitiateChallenge}
            />
          ) : activeTab === 'messages' ? (
            <DirectMessagesPanel
              players={[
                { id: '1', handle: 'NeonPhoenix', level: 12, game: 'echoData: Core', online: true },
                { id: '2', handle: 'VortexTiger', level: 18, game: 'echoData: Core', online: true },
                { id: '3', handle: 'CipherBlade', level: 14, game: 'echoData: Core', online: true },
                { id: '4', handle: 'QuantumNova', level: 11, game: 'echoData: Core', online: false },
                { id: '5', handle: 'SolarRaptor', level: 16, game: 'echoData: Core', online: true },
                { id: '6', handle: 'DeltaShadow', level: 9,  game: 'echoData: Core', online: true }
              ]}
              dmMessages={dmMessages}
              setDmMessages={setDmMessages}
              activeDmPlayer={activeDmPlayer}
              setActiveDmPlayer={setActiveDmPlayer}
              onStartMatch={handleInitiateChallenge}
            />
          ) : activeTab === 'studio' ? (
            <EchoStudio profile={profile} onCompleteStudio={handleCompleteMatch} />
          ) : activeTab === 'leaderboard' ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>Global Leaderboard</h2>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Top contributors this week by XP earned</p>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)', padding: '0.3rem 0.85rem', borderRadius: '20px' }}>
                  Refreshes Monday
                </div>
              </div>

              {/* User's rank callout */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem',
                background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)',
                borderRadius: '12px', padding: '0.85rem 1.25rem',
              }}>
                <span style={{ fontSize: '1.3rem' }}>📊</span>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  You're ranked <span style={{ fontWeight: '800', color: 'var(--accent-secondary)' }}>#4</span> this week.
                  Complete more tasks to climb!
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {[
                  { rank: 1, handle: 'VortexTiger',  xp: 48200, level: 4, tier: 'Gold',   isMe: false },
                  { rank: 2, handle: 'NeonPhoenix',   xp: 41500, level: 4, tier: 'Silver', isMe: false },
                  { rank: 3, handle: 'CipherBlade',   xp: 38700, level: 3, tier: 'Silver', isMe: false },
                  { rank: 4, handle: firstName || 'You', xp: xpPoints, level, tier,        isMe: true  },
                  { rank: 5, handle: 'SolarRaptor',   xp: 29100, level: 2, tier: 'Silver', isMe: false },
                  { rank: 6, handle: 'QuantumNova',   xp: 25800, level: 2, tier: 'Silver', isMe: false },
                  { rank: 7, handle: 'DeltaShadow',   xp: 21400, level: 2, tier: 'Silver', isMe: false },
                  { rank: 8, handle: 'ArcLancer',     xp: 17600, level: 1, tier: 'Silver', isMe: false },
                  { rank: 9, handle: 'ByteWarden',    xp: 13200, level: 1, tier: 'Silver', isMe: false },
                  { rank: 10, handle: 'PrismEcho',    xp: 9800,  level: 1, tier: 'Silver', isMe: false },
                ].map((player, i) => (
                  <div key={player.rank} className="leaderboard-row" style={{
                    animationDelay: `${i * 45}ms`,
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '0.85rem 1.25rem', borderRadius: '12px',
                    background: player.isMe ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                    border: player.isMe ? '1px solid rgba(99,102,241,0.4)' : '1px solid var(--border-subtle)',
                    transition: 'transform 0.15s, background 0.15s',
                  }}>
                    {/* Rank */}
                    <div style={{
                      width: '36px', flexShrink: 0, textAlign: 'center',
                      fontWeight: '800', fontSize: player.rank <= 3 ? '1.3rem' : '0.9rem',
                      color: player.rank === 1 ? '#fbbf24' : player.rank === 2 ? '#cbd5e1' : player.rank === 3 ? '#d97706' : 'var(--text-muted)',
                    }}>
                      {player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : player.rank === 3 ? '🥉' : `#${player.rank}`}
                    </div>
                    {/* Avatar circle */}
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                      background: player.isMe
                        ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
                        : 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.04))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: '700', color: '#fff',
                      border: player.isMe ? '2px solid rgba(99,102,241,0.6)' : '1px solid var(--border-subtle)',
                    }}>
                      {player.handle.slice(0, 2).toUpperCase()}
                    </div>
                    {/* Name + tier */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: '700', fontSize: '0.92rem', color: player.isMe ? 'var(--accent-secondary)' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {player.handle}
                        {player.isMe && <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '500' }}>(you)</span>}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>Lv {player.level} · {player.tier}</div>
                    </div>
                    {/* XP */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: '800', fontSize: '0.95rem', color: player.isMe ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                        {player.xp.toLocaleString()}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>XP this week</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'rewards' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Profile Card */}
              <ProfileCard profile={profile} />
              {/* Rewards quick actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                {[
                  { icon: '🎨', label: 'Hatchling Skins', sub: 'Customize your egg', action: () => setShowSkinShop(true), color: '#8b5cf6' },
                  { icon: '💸', label: 'Withdraw XP → ₹', sub: 'Min 500 XP = ₹5', action: () => setShowWithdraw(true), color: '#10b981' },
                  { icon: '👥', label: 'Refer Friends', sub: '+200 XP each', action: () => {}, color: '#f59e0b' },
                  { icon: '⚡', label: 'Buy Extra Task Slot', sub: `${bonusSlots} bonus slots active`, action: () => {
                    if ((profile?.xp_points || 0) >= 50) {
                      const newSlots = bonusSlots + 1;
                      setBonusSlots(newSlots);
                      if (typeof window !== 'undefined') localStorage.setItem('echo_bonus_slots', String(newSlots));
                      setProfile(prev => ({ ...prev, xp_points: (prev?.xp_points || 0) - 50 }));
                    }
                  }, color: '#06b6d4' },
                ].map((item, i) => (
                  <button key={i} onClick={item.action} style={{
                    background: `linear-gradient(135deg, ${item.color}18, transparent)`,
                    border: `1px solid ${item.color}44`, borderRadius: '16px', padding: '1.25rem',
                    cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{item.icon}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff' }}>{item.label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{item.sub}</div>
                  </button>
                ))}
              </div>
              {/* My Submissions — live status tracker */}
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#fff', margin: '0 0 1rem 0' }}>📋 My Submissions</h3>
                {transactions.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '14px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    No submissions yet. Complete a task to see your review status here.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {transactions.slice(0, 8).map((tx, i) => {
                      const statusMap = {
                        pending:   { label: 'Under Review', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)', icon: '🔍' },
                        completed: { label: 'Approved',     color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)', icon: '✅' },
                        failed:    { label: 'Rejected',     color: '#ef4444', bg: 'rgba(239,68,68,0.08)',  border: 'rgba(239,68,68,0.25)',  icon: '✕' },
                      };
                      const s = statusMap[tx.status] || statusMap.pending;
                      return (
                        <div key={tx.id || i} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.8rem 1.1rem', background: s.bg, border: `1px solid ${s.border}`, borderRadius: '12px' }}>
                          <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{s.icon}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {tx.description || 'Task Submission'}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{tx.date}</div>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div style={{ fontSize: '0.88rem', fontWeight: '700', color: s.color }}>{s.label}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                              {tx.amount > 0 ? `+$${tx.amount.toFixed(2)}` : '—'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Referral Panel */}
              <ReferralPanel />
              {/* New Mini Tasks */}
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#fff', margin: '0 0 1rem 0' }}>⚡ Quick Bonus Tasks</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {[
                    { icon: '🖼️', label: 'Image Describe', sub: '+150 XP · 10 seconds', type: 'image', color: '#6366f1' },
                    { icon: '😊', label: 'Emotion Read', sub: '+250 XP · 5 rounds', type: 'emotion', color: '#ec4899' },
                    { icon: '⚡', label: 'Speed Round', sub: '+500 XP · 60 seconds', type: 'speed', color: '#f59e0b' },
                  ].map((task, i) => (
                    <button key={i} onClick={() => setActiveMiniTask(task.type)} style={{
                      background: `linear-gradient(135deg, ${task.color}18, transparent)`,
                      border: `1px solid ${task.color}55`, borderRadius: '16px', padding: '1.25rem',
                      cursor: 'pointer', textAlign: 'left', transition: 'transform 0.2s',
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{task.icon}</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff' }}>{task.label}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{task.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'social' ? (
            <SocialLobby
              onStartMatch={handleInitiateChallenge}
              profile={profile}
              onOpenDM={(player) => {
                setActiveDmPlayer(player);
                setActiveTab('messages');
              }}
            />
          ) : activeTab === 'undercover' ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    🎮 Games & Matchmaking Lobby
                  </h2>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Join a social game room or compatibility matchmaker. Speak, debate, connect, and feed Hatchling with rich emotional data.
                  </p>
                </div>
                <div style={{
                  fontSize: '0.72rem', color: 'var(--accent-secondary)', fontWeight: '700',
                  background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)',
                  padding: '0.35rem 1rem', borderRadius: '20px'
                }}>
                  🔥 2.0x XP Boost Active
                </div>
              </div>

              {/* Room Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                {[
                  { key: 'college', title: '🏫 College Mystery', active: '4/6', lang: 'English / Hindi', mode: 'Medium', theme: 'Campus Lab heist', desc: 'The Chemistry lab final exam leak. Question suspect alibis to find the saboteur.', border: 'rgba(99, 102, 241, 0.35)', glow: 'rgba(99, 102, 241, 0.05)' },
                  { key: 'couple', title: '💖 Couple Finder', active: '5/6', lang: 'Hindi / English', mode: 'Easy', theme: 'Compatibility Match', desc: 'Answer 3 personality questions, sync speech frequencies in a private bonding challenge, and find your perfect match.', border: 'rgba(236, 72, 153, 0.5)', glow: 'rgba(236, 72, 153, 0.1)', isCoupleFinder: true },
                  { key: 'flirt', title: '🕵️‍♂️ Flirt Detective', active: '2/6', lang: 'English / Spanish', mode: 'Easy', theme: 'Romantic icebreaker', desc: 'Who stole the Hatchling\'s heart? State your ideal romantic date. Seductive pitch analysis.', border: 'rgba(236, 72, 153, 0.35)', glow: 'rgba(236, 72, 153, 0.05)' },
                  { key: 'crime', title: '🌃 Crime Night', active: '5/6', lang: 'English Only', mode: 'Hard', theme: 'Incubator heist', desc: 'The master vault was breached, leaving blue neon slime. Trace the hooded figure.', border: 'rgba(6, 182, 212, 0.35)', glow: 'rgba(6, 182, 212, 0.05)' },
                ].map((room) => (
                  <div key={room.key} className="premium-glass-panel" style={{
                    padding: '1.75rem',
                    borderRadius: '24px',
                    border: `1px solid ${room.border}`,
                    background: `linear-gradient(135deg, ${room.glow}, transparent)`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    minHeight: '260px',
                    transition: 'transform 0.2s ease'
                  }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.06)', padding: '0.2rem 0.5rem', borderRadius: '6px', color: 'var(--text-muted)', fontWeight: '700' }}>
                          {room.lang}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--success)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
                          {room.active} Players
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff', margin: '0 0 0.5rem 0' }}>
                        {room.title}
                      </h3>
                      
                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.7rem', fontWeight: '700' }}>
                        <span style={{ color: 'var(--accent-secondary)' }}>Theme: {room.theme}</span>
                        <span style={{ color: 'var(--text-muted)' }}>•</span>
                        <span style={{ color: room.mode === 'Hard' ? 'var(--error)' : 'var(--success)' }}>{room.mode}</span>
                      </div>

                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
                        {room.desc}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', alignItems: 'center' }}>
                      <button
                        className="premium-btn"
                        onClick={() => {
                          if (room.isCoupleFinder) {
                            handleJoinCoupleFinder();
                          } else {
                            handleJoinUndercoverRoom(room.key);
                          }
                        }}
                        style={{ flex: 1, padding: '0.65rem' }}
                      >
                        Join Room
                      </button>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '700' }}>
                        Stake: <span style={{ color: '#fff' }}>100 XP</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="dashboard-layout">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0, color: 'var(--text-primary)' }}>Today's Available Tasks</h2>
                    <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Based on your {tier} Tier capacity.</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Missions Refresh In</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--accent-secondary)' }}>⏱️ {timeLeft}</div>
                  </div>
                </div>

                {/* Daily Special Challenge Card */}
                {availableTasks.length > 0 && (
                  <div
                    className="special-task-card"
                    style={{
                      marginBottom: '1.5rem',
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(239,68,68,0.06))',
                      border: '1px solid rgba(245,158,11,0.35)',
                      padding: '1.25rem 1.5rem',
                      display: 'flex', alignItems: 'center', gap: '1.25rem',
                      position: 'relative', overflow: 'hidden', cursor: 'pointer',
                    }}
                    onClick={() => {
                      const t = availableTasks[0];
                      if (t.type === 'Voice Recording' || t.type === 'Reading Aloud') window.location.href = `/task/voice/${t.id}`;
                      else if (t.type === 'Text / Translation') window.location.href = `/task/text/${t.id}`;
                      else if (t.type === 'Video Recording') window.location.href = `/task/video/${t.id}`;
                      else window.location.href = `/task/voice/${t.id}`;
                    }}
                  >
                    {/* Shimmer overlay */}
                    <div style={{
                      position: 'absolute', inset: 0, pointerEvents: 'none',
                      background: 'linear-gradient(105deg, transparent 40%, rgba(245,158,11,0.07) 50%, transparent 60%)',
                      backgroundSize: '200% 100%',
                      animation: 'shimmer 3s infinite linear',
                    }} />
                    <div style={{
                      width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0,
                      background: 'linear-gradient(135deg, rgba(245,158,11,0.25), rgba(239,68,68,0.15))',
                      border: '1px solid rgba(245,158,11,0.4)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem',
                    }}>⚡</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '0.68rem', fontWeight: '800', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                          Daily Special
                        </span>
                        <span style={{ fontSize: '0.65rem', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '999px', padding: '0.1rem 0.5rem', fontWeight: '700' }}>
                          2× PAYOUT
                        </span>
                      </div>
                      <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {availableTasks[0]?.title || 'Featured Task'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        Refreshes at midnight · Limited bonus window
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '1.4rem', fontWeight: '900', color: '#fbbf24', lineHeight: 1 }}>
                        ${(parseFloat(availableTasks[0]?.payout || 0) * 2).toFixed(2)}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                        <s style={{ opacity: 0.5 }}>${availableTasks[0]?.payout}</s> bonus
                      </div>
                    </div>
                  </div>
                )}

                {/* Available tasks grid */}
                {availableTasks.length === 0 && completedTasks.length === 0 && realTasks.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)', borderRadius: '12px', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📋</div>
                    <p style={{ margin: 0, fontWeight: '600', color: 'var(--text-secondary)' }}>No tasks assigned yet.</p>
                    <p style={{ margin: '0.4rem 0 0', fontSize: '0.85rem' }}>Tasks will appear here once the admin activates them.</p>
                  </div>
                ) : availableTasks.length === 0 && completedTasks.length > 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)', borderRadius: '12px', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🎉</div>
                    <p style={{ margin: 0, fontWeight: '600', color: 'var(--text-secondary)' }}>{t('tasks_completed')}</p>
                    <p style={{ margin: '0.4rem 0 0', fontSize: '0.85rem' }}>{t('come_back_tomorrow')}</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {availableTasks.map(t => (
                      <TaskCard
                        key={t.id}
                        type={t.type}
                        title={t.title}
                        difficulty={t.difficulty}
                        timeEstimate={t.timeEstimate}
                        payout={t.payout}
                        onStart={() => {
                          if (t.type === 'Voice Recording' || t.type === 'Reading Aloud') window.location.href = `/task/voice/${t.id}`;
                          else if (t.type === 'Text / Translation') window.location.href = `/task/text/${t.id}`;
                          else if (t.type === 'Video Recording') window.location.href = `/task/video/${t.id}`;
                          else window.location.href = `/task/voice/${t.id}`;
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Completed tasks */}
                {completedTasks.length > 0 && (
                  <>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
                      Completed Today
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
                      {completedTasks.map(t => (
                        <CompletedTaskCard
                          key={t.id}
                          type={t.type}
                          title={t.title}
                          payout={t.payout}
                        />
                      ))}
                    </div>
                  </>
                )}

                {/* Locked / upcoming tasks */}
                {lockedTasks.length > 0 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0, color: 'var(--text-primary)' }}>Upcoming Missions</h2>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                      {lockedTasks.map((t) => (
                        <LockedTaskCard
                          key={`locked-${t.id}`}
                          type={t.type}
                          payout={t.payout}
                          unlockCondition="Unlocks Tomorrow"
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div style={{ position: 'sticky', top: '2rem' }}>
                <WalletPanel {...walletState} />
              </div>
            </div>
          )}
        </>
      )}

      {/* Task Challenge Builder Modal */}
      {challengeBuilderOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(5, 11, 20, 0.85)', backdropFilter: 'blur(12px)',
          zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
        }}>
          <div className="premium-glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '520px', padding: '2.5rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
            
            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⚔️ Create Task Challenge
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
              Initiate a voice match task challenge against peers or randoms.
            </p>

            {isSendingChallenge ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center' }}>
                <div style={{
                  width: '50px', height: '50px', borderRadius: '50%',
                  border: '3px solid rgba(99, 102, 241, 0.1)', borderTop: '3px solid var(--accent-secondary)',
                  margin: '0 auto 1.5rem', animation: 'spin 1s linear infinite'
                }} />
                <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: '700' }}>Processing Duel Request</h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                  {challengeStatusText}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
                
                {/* Mode Select */}
                <div className="premium-form-group">
                  <span className="premium-label">1. Select Assignment Target</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.25rem' }}>
                    <button
                      onClick={() => setChallengeMode('direct')}
                      style={{
                        padding: '0.75rem', borderRadius: '10px', fontSize: '0.82rem', fontWeight: '700',
                        background: challengeMode === 'direct' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.02)',
                        border: challengeMode === 'direct' ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                        color: challengeMode === 'direct' ? 'var(--accent-secondary)' : 'var(--text-muted)',
                        cursor: 'pointer', transition: 'all 0.2s'
                      }}
                    >
                      👤 Challenge Friend
                      <div style={{ fontSize: '0.7rem', fontWeight: '400', opacity: 0.8, marginTop: '0.2rem' }}>
                        Target: {challengeOpponent?.handle || challengeOpponent?.name || 'Selected Friend'}
                      </div>
                    </button>
                    <button
                      onClick={() => setChallengeMode('random')}
                      style={{
                        padding: '0.75rem', borderRadius: '10px', fontSize: '0.82rem', fontWeight: '700',
                        background: challengeMode === 'random' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.02)',
                        border: challengeMode === 'random' ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                        color: challengeMode === 'random' ? 'var(--accent-secondary)' : 'var(--text-muted)',
                        cursor: 'pointer', transition: 'all 0.2s'
                      }}
                    >
                      🌐 Open Lobby Duel
                      <div style={{ fontSize: '0.7rem', fontWeight: '400', opacity: 0.8, marginTop: '0.2rem' }}>
                        Match random online players
                      </div>
                    </button>
                  </div>
                </div>

                {/* Task Type Select */}
                <div className="premium-form-group">
                  <label className="premium-label">2. Select Task Prompt</label>
                  <select
                    className="premium-input premium-select"
                    value={selectedChallengeTask}
                    onChange={(e) => setSelectedChallengeTask(e.target.value)}
                    style={{ background: 'rgba(0,0,0,0.3)', width: '100%', fontSize: '0.85rem' }}
                  >
                    {CHALLENGE_TASKS.map((t, idx) => (
                      <option key={idx} value={t} style={{ background: '#121824', color: '#fff' }}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Staked Points Select */}
                <div className="premium-form-group">
                  <span className="premium-label">3. Select Stake Amount</span>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                    {[100, 200, 500].map((xp) => (
                      <button
                        key={xp}
                        onClick={() => setChallengeStake(xp)}
                        style={{
                          flex: 1, padding: '0.6rem 0', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700',
                          background: challengeStake === xp ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'rgba(255,255,255,0.03)',
                          border: challengeStake === xp ? 'none' : '1px solid var(--border-subtle)',
                          color: '#fff', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >
                        {xp} XP
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                  <button
                    className="premium-btn premium-btn-secondary"
                    onClick={() => setChallengeBuilderOpen(false)}
                    style={{ flex: 1, padding: '0.85rem' }}
                  >
                    Cancel
                  </button>
                  <button
                    className="premium-btn"
                    onClick={handleSendChallengeSubmit}
                    style={{ flex: 1.5, padding: '0.85rem' }}
                  >
                    🚀 Send Challenge
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
