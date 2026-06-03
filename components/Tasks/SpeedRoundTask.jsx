import { useState, useEffect, useRef, useCallback } from 'react';
import { playSound } from '../../lib/sounds';

// ─── Task Data ────────────────────────────────────────────────────────────────
const PROMPTS = [
  'Say: "Hello, how are you?"',
  'Say your city name',
  'Count to 5 in your language',
  'Say today\'s weather',
  'Name 3 foods you like',
  'Describe this: 🌅',
  'Say: "Thank you very much"',
  'Name your favourite sport',
  'Say a greeting in Hindi',
  'Describe: 🏙️',
];

const TOTAL_TASKS = 10;
const TOTAL_TIME = 60; // seconds
const XP_PER_TASK = 50;
const BONUS_XP = 500;
const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// ─── Component ────────────────────────────────────────────────────────────────
export default function SpeedRoundTask({ onComplete, onCancel }) {
  const [taskIndex, setTaskIndex] = useState(0);    // 0-9
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [btnFlash, setBtnFlash] = useState(false);

  const timerRef = useRef(null);
  const finishedRef = useRef(false);

  const finishGame = useCallback(
    (doneCount) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearInterval(timerRef.current);
      setIsFinished(true);

      const allDone = doneCount >= TOTAL_TASKS;
      const xp = doneCount * XP_PER_TASK + (allDone ? BONUS_XP : 0);

      playSound(allDone ? 'levelUp' : 'taskComplete');
      setTimeout(() => onComplete(xp), 1000);
    },
    [onComplete]
  );

  const handleStart = () => {
    setIsStarted(true);
    playSound('duelStart');

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setCompletedCount((c) => {
            finishGame(c);
            return c;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleDone = useCallback(() => {
    if (!isStarted || isFinished) return;
    playSound('xpDing');
    setBtnFlash(true);
    setTimeout(() => setBtnFlash(false), 300);

    const nextIndex = taskIndex + 1;
    const newCompleted = taskIndex + 1;
    setCompletedCount(newCompleted);

    if (nextIndex >= TOTAL_TASKS) {
      finishGame(newCompleted);
    } else {
      setTaskIndex(nextIndex);
    }
  }, [isStarted, isFinished, taskIndex, finishGame]);

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  // ── Derived Values ──
  const timeProgress = timeLeft / TOTAL_TIME;
  const ringOffset = RING_CIRCUMFERENCE * (1 - timeProgress);
  const timerColor =
    timeLeft > 30 ? '#7c3aed' : timeLeft > 15 ? '#f59e0b' : '#ef4444';

  const totalXp = completedCount * XP_PER_TASK + (completedCount >= TOTAL_TASKS ? BONUS_XP : 0);

  // ── Finished Screen ──
  if (isFinished) {
    const allDone = completedCount >= TOTAL_TASKS;
    return (
      <div style={styles.overlay}>
        <div style={styles.card}>
          <div style={styles.finishScreen}>
            <span style={styles.finishEmoji}>{allDone ? '🏆' : '⚡'}</span>
            <h2 style={styles.finishTitle}>
              {allDone ? 'Perfect Speed Round!' : 'Time\'s Up!'}
            </h2>
            <p style={styles.finishTasks}>
              {completedCount}/{TOTAL_TASKS} tasks completed
            </p>
            <p style={styles.finishXp}>+{totalXp} XP</p>
            {allDone && (
              <div style={styles.bonusBadge}>🎁 +{BONUS_XP} Bonus XP!</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        {/* ── Header ── */}
        <div style={styles.header}>
          <span style={styles.taskLabel}>⚡ Speed Round</span>
          <button style={styles.cancelBtn} onClick={onCancel}>✕</button>
        </div>

        {/* ── Progress Bar (tasks done) ── */}
        <div style={styles.progressSection}>
          <div style={styles.progressHeader}>
            <span style={styles.progressLabel}>Tasks</span>
            <span style={styles.progressCount}>
              {completedCount}/{TOTAL_TASKS}
            </span>
          </div>
          <div style={styles.progressTrack}>
            {Array.from({ length: TOTAL_TASKS }).map((_, i) => (
              <div
                key={i}
                style={{
                  ...styles.progressSegment,
                  background:
                    i < completedCount
                      ? 'linear-gradient(90deg, #7c3aed, #a78bfa)'
                      : i === completedCount
                      ? 'rgba(124,58,237,0.3)'
                      : 'rgba(255,255,255,0.06)',
                  transform: i === completedCount ? 'scaleY(1.4)' : 'scaleY(1)',
                }}
              />
            ))}
          </div>
        </div>

        {/* ── Timer Ring + Task Display ── */}
        <div style={styles.mainSection}>
          {/* Big Timer Ring */}
          <div style={styles.ringWrap}>
            <svg width="144" height="144" style={{ display: 'block' }}>
              {/* Track */}
              <circle
                cx="72"
                cy="72"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="10"
              />
              {/* Progress */}
              <circle
                cx="72"
                cy="72"
                r={RING_RADIUS}
                fill="none"
                stroke={timerColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
                style={{
                  transform: 'rotate(-90deg)',
                  transformOrigin: '72px 72px',
                  transition: 'stroke-dashoffset 0.9s linear, stroke 0.4s ease',
                  filter: `drop-shadow(0 0 8px ${timerColor}80)`,
                }}
              />
            </svg>
            {/* Timer Number */}
            <div style={styles.timerOverlay}>
              <span
                style={{
                  ...styles.timerNum,
                  color: timerColor,
                }}
              >
                {timeLeft}
              </span>
              <span style={styles.timerSub}>sec</span>
            </div>
          </div>

          {/* Task Number */}
          <div style={styles.taskNumBadge}>
            Task {isStarted ? taskIndex + 1 : '—'}/{TOTAL_TASKS}
          </div>

          {/* Task Text */}
          <div style={styles.promptCard}>
            <p style={styles.promptText}>
              {isStarted ? PROMPTS[taskIndex] : 'Ready to begin?'}
            </p>
          </div>
        </div>

        {/* ── XP Preview ── */}
        <div style={styles.xpPreview}>
          <span style={styles.xpPreviewLabel}>⚡ Potential XP</span>
          <span style={styles.xpPreviewNum}>
            {TOTAL_TASKS * XP_PER_TASK + BONUS_XP}
          </span>
        </div>

        {/* ── Action Button ── */}
        <div style={styles.actionRow}>
          {!isStarted ? (
            <button style={styles.startBtn} onClick={handleStart}>
              🚀 Start Speed Round
            </button>
          ) : (
            <button
              style={{
                ...styles.doneBtn,
                background: btnFlash
                  ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                  : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                transform: btnFlash ? 'scale(0.97)' : 'scale(1)',
                boxShadow: btnFlash
                  ? '0 0 24px rgba(34,197,94,0.4)'
                  : '0 0 16px rgba(124,58,237,0.3)',
              }}
              onClick={handleDone}
            >
              {btnFlash ? '✓ Done!' : 'Done ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(9,13,22,0.88)',
    backdropFilter: 'blur(14px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '16px',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))',
    borderRadius: '24px',
    backdropFilter: 'blur(20px)',
    overflow: 'hidden',
    boxShadow: '0 28px 80px rgba(0,0,0,0.65)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 20px 12px',
  },
  taskLabel: {
    fontSize: '15px',
    fontWeight: 700,
    color: 'var(--text-primary, #e2e8f0)',
    letterSpacing: '0.4px',
  },
  cancelBtn: {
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
  },
  progressSection: {
    padding: '0 20px 16px',
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px',
  },
  progressLabel: {
    fontSize: '12px',
    color: 'var(--text-muted, #94a3b8)',
    fontWeight: 500,
  },
  progressCount: {
    fontSize: '12px',
    color: '#a78bfa',
    fontWeight: 700,
  },
  progressTrack: {
    display: 'flex',
    gap: '3px',
    height: '10px',
    alignItems: 'center',
  },
  progressSegment: {
    flex: 1,
    height: '8px',
    borderRadius: '4px',
    transition: 'all 0.3s ease',
  },
  mainSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '8px 20px 16px',
  },
  ringWrap: {
    position: 'relative',
    width: '144px',
    height: '144px',
  },
  timerOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerNum: {
    fontSize: '42px',
    fontWeight: 900,
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
    transition: 'color 0.4s ease',
  },
  timerSub: {
    fontSize: '12px',
    color: 'var(--text-muted, #94a3b8)',
    fontWeight: 500,
    marginTop: '2px',
  },
  taskNumBadge: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#a78bfa',
    background: 'rgba(124,58,237,0.15)',
    border: '1px solid rgba(124,58,237,0.3)',
    borderRadius: '20px',
    padding: '4px 14px',
  },
  promptCard: {
    width: '100%',
    background: 'rgba(124,58,237,0.08)',
    border: '1px solid rgba(124,58,237,0.2)',
    borderRadius: '16px',
    padding: '20px 24px',
    minHeight: '72px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--text-primary, #e2e8f0)',
    textAlign: 'center',
    margin: 0,
    lineHeight: 1.4,
  },
  xpPreview: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 20px',
    background: 'rgba(124,58,237,0.06)',
    borderTop: '1px solid rgba(124,58,237,0.12)',
  },
  xpPreviewLabel: {
    fontSize: '13px',
    color: 'var(--text-muted, #94a3b8)',
  },
  xpPreviewNum: {
    fontSize: '20px',
    fontWeight: 800,
    color: '#a78bfa',
  },
  actionRow: {
    padding: '16px 20px 24px',
  },
  startBtn: {
    width: '100%',
    padding: '16px',
    background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
    border: 'none',
    borderRadius: '14px',
    color: '#fff',
    fontSize: '17px',
    fontWeight: 800,
    cursor: 'pointer',
    letterSpacing: '0.3px',
    boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
    transition: 'transform 0.15s ease',
  },
  doneBtn: {
    width: '100%',
    padding: '16px',
    border: 'none',
    borderRadius: '14px',
    color: '#fff',
    fontSize: '18px',
    fontWeight: 800,
    cursor: 'pointer',
    letterSpacing: '0.3px',
    transition: 'all 0.2s ease',
  },
  finishScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
    gap: '10px',
  },
  finishEmoji: {
    fontSize: '72px',
    lineHeight: 1,
  },
  finishTitle: {
    fontSize: '24px',
    fontWeight: 800,
    color: 'var(--text-primary, #e2e8f0)',
    margin: 0,
    textAlign: 'center',
  },
  finishTasks: {
    fontSize: '15px',
    color: 'var(--text-muted, #94a3b8)',
    margin: 0,
  },
  finishXp: {
    fontSize: '40px',
    fontWeight: 900,
    color: '#a78bfa',
    margin: 0,
  },
  bonusBadge: {
    padding: '8px 20px',
    background: 'rgba(234,179,8,0.15)',
    border: '1px solid rgba(234,179,8,0.3)',
    borderRadius: '20px',
    color: '#fbbf24',
    fontSize: '14px',
    fontWeight: 700,
  },
};
