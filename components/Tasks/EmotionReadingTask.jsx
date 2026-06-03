import { useState, useEffect, useRef, useCallback } from 'react';
import { playSound } from '../../lib/sounds';

// ─── Emotion Data ─────────────────────────────────────────────────────────────
const EMOTIONS = [
  { id: 'happy',     emoji: '😊', label: 'Happy' },
  { id: 'sad',       emoji: '😢', label: 'Sad' },
  { id: 'angry',     emoji: '😠', label: 'Angry' },
  { id: 'surprised', emoji: '😲', label: 'Surprised' },
  { id: 'scared',    emoji: '😨', label: 'Scared' },
  { id: 'confused',  emoji: '🤔', label: 'Confused' },
];

const TOTAL_ROUNDS = 5;
const XP_CORRECT = 50;
const XP_WRONG = 10;
const ADVANCE_DELAY = 1500; // ms

function pickRandom(arr, exclude = null) {
  const pool = exclude ? arr.filter((e) => e.id !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EmotionReadingTask({ onComplete, onCancel }) {
  const [round, setRound] = useState(1);
  const [totalXp, setTotalXp] = useState(0);
  const [target, setTarget] = useState(() => pickRandom(EMOTIONS));
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [selectedId, setSelectedId] = useState(null);
  const [isFinished, setIsFinished] = useState(false);
  const advanceRef = useRef(null);

  const nextRound = useCallback(
    (earnedXp) => {
      const newTotal = totalXp + earnedXp;
      setTotalXp(newTotal);

      if (round >= TOTAL_ROUNDS) {
        setIsFinished(true);
        playSound('levelUp');
        setTimeout(() => onComplete(newTotal), 1000);
        return;
      }

      advanceRef.current = setTimeout(() => {
        setRound((r) => r + 1);
        setTarget(pickRandom(EMOTIONS, target.id));
        setFeedback(null);
        setSelectedId(null);
      }, ADVANCE_DELAY);
    },
    [round, totalXp, target, onComplete]
  );

  const handleAnswer = useCallback(
    (emotion) => {
      if (feedback !== null) return; // already answered this round

      const isCorrect = emotion.id === target.id;
      const earnedXp = isCorrect ? XP_CORRECT : XP_WRONG;

      setSelectedId(emotion.id);
      setFeedback(isCorrect ? 'correct' : 'wrong');
      playSound(isCorrect ? 'xpDing' : 'buttonClick');

      nextRound(earnedXp);
    },
    [feedback, target, nextRound]
  );

  useEffect(() => {
    return () => {
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, []);

  // ── Finished State ──
  if (isFinished) {
    return (
      <div style={styles.overlay}>
        <div style={styles.card}>
          <div style={styles.finishScreen}>
            <span style={styles.finishEmoji}>🎉</span>
            <h2 style={styles.finishTitle}>Round Complete!</h2>
            <p style={styles.finishXp}>+{totalXp} XP Earned</p>
            <p style={styles.finishSub}>Great emotion recognition!</p>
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
          <div style={styles.headerLeft}>
            <span style={styles.taskLabel}>Emotion Reading</span>
            <span style={styles.roundBadge}>Round {round}/{TOTAL_ROUNDS}</span>
          </div>
          <button style={styles.cancelBtn} onClick={onCancel}>✕</button>
        </div>

        {/* ── Progress Bar ── */}
        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${((round - 1) / TOTAL_ROUNDS) * 100}%`,
            }}
          />
        </div>

        {/* ── XP Counter ── */}
        <div style={styles.xpRow}>
          <span style={styles.xpLabel}>⚡ XP Earned</span>
          <span style={styles.xpCount}>{totalXp}</span>
        </div>

        {/* ── Emotion Display ── */}
        <div
          style={{
            ...styles.emotionPanel,
            background:
              feedback === 'correct'
                ? 'rgba(34,197,94,0.15)'
                : feedback === 'wrong'
                ? 'rgba(239,68,68,0.15)'
                : 'rgba(124,58,237,0.08)',
            borderColor:
              feedback === 'correct'
                ? 'rgba(34,197,94,0.4)'
                : feedback === 'wrong'
                ? 'rgba(239,68,68,0.4)'
                : 'rgba(124,58,237,0.2)',
          }}
        >
          <span style={styles.targetEmoji}>{target.emoji}</span>
          <p style={styles.question}>What emotion is this?</p>

          {feedback && (
            <div
              style={{
                ...styles.feedbackBadge,
                background:
                  feedback === 'correct'
                    ? 'rgba(34,197,94,0.2)'
                    : 'rgba(239,68,68,0.2)',
                color: feedback === 'correct' ? '#4ade80' : '#f87171',
                borderColor:
                  feedback === 'correct'
                    ? 'rgba(34,197,94,0.4)'
                    : 'rgba(239,68,68,0.4)',
              }}
            >
              {feedback === 'correct'
                ? `✓ Correct! +${XP_CORRECT} XP`
                : `✗ It was ${target.label}! +${XP_WRONG} XP`}
            </div>
          )}
        </div>

        {/* ── Answer Buttons ── */}
        <div style={styles.optionsGrid}>
          {EMOTIONS.map((emotion) => {
            const isSelected = selectedId === emotion.id;
            const isTarget = emotion.id === target.id;
            const showResult = feedback !== null;

            let btnBg = 'rgba(255,255,255,0.04)';
            let btnBorder = 'rgba(255,255,255,0.1)';
            let btnColor = 'var(--text-primary, #e2e8f0)';

            if (showResult) {
              if (isTarget) {
                btnBg = 'rgba(34,197,94,0.15)';
                btnBorder = 'rgba(34,197,94,0.5)';
                btnColor = '#4ade80';
              } else if (isSelected && !isTarget) {
                btnBg = 'rgba(239,68,68,0.15)';
                btnBorder = 'rgba(239,68,68,0.5)';
                btnColor = '#f87171';
              }
            }

            return (
              <button
                key={emotion.id}
                style={{
                  ...styles.optionBtn,
                  background: btnBg,
                  border: `1px solid ${btnBorder}`,
                  color: btnColor,
                  transform: isSelected ? 'scale(0.96)' : 'scale(1)',
                  cursor: feedback !== null ? 'default' : 'pointer',
                }}
                onClick={() => handleAnswer(emotion)}
                disabled={feedback !== null}
              >
                <span style={styles.optionEmoji}>{emotion.emoji}</span>
                <span style={styles.optionLabel}>{emotion.label}</span>
              </button>
            );
          })}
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
    background: 'rgba(9,13,22,0.85)',
    backdropFilter: 'blur(12px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '16px',
  },
  card: {
    width: '100%',
    maxWidth: '460px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))',
    borderRadius: '24px',
    backdropFilter: 'blur(20px)',
    overflow: 'hidden',
    boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 20px 12px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  taskLabel: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--text-primary, #e2e8f0)',
  },
  roundBadge: {
    fontSize: '12px',
    background: 'rgba(124,58,237,0.2)',
    color: '#a78bfa',
    border: '1px solid rgba(124,58,237,0.3)',
    borderRadius: '20px',
    padding: '2px 10px',
    fontWeight: 600,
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
  progressTrack: {
    height: '3px',
    background: 'rgba(255,255,255,0.06)',
    margin: '0 20px',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #7c3aed, #a78bfa)',
    borderRadius: '4px',
    transition: 'width 0.5s ease',
  },
  xpRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 20px 8px',
  },
  xpLabel: {
    fontSize: '13px',
    color: 'var(--text-muted, #94a3b8)',
  },
  xpCount: {
    fontSize: '22px',
    fontWeight: 800,
    color: '#a78bfa',
    fontVariantNumeric: 'tabular-nums',
  },
  emotionPanel: {
    margin: '0 20px 16px',
    borderRadius: '20px',
    border: '1px solid',
    padding: '28px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    transition: 'all 0.3s ease',
    minHeight: '180px',
    justifyContent: 'center',
  },
  targetEmoji: {
    fontSize: '80px',
    lineHeight: 1,
    filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.4))',
  },
  question: {
    fontSize: '15px',
    color: 'var(--text-muted, #94a3b8)',
    margin: 0,
    textAlign: 'center',
    fontWeight: 500,
  },
  feedbackBadge: {
    padding: '6px 16px',
    borderRadius: '20px',
    border: '1px solid',
    fontSize: '13px',
    fontWeight: 700,
    letterSpacing: '0.3px',
  },
  optionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
    padding: '0 20px 24px',
  },
  optionBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    padding: '14px 8px',
    borderRadius: '14px',
    transition: 'all 0.2s ease',
    outline: 'none',
  },
  optionEmoji: {
    fontSize: '28px',
    lineHeight: 1,
  },
  optionLabel: {
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '0.2px',
  },
  finishScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
    gap: '12px',
  },
  finishEmoji: {
    fontSize: '64px',
    lineHeight: 1,
  },
  finishTitle: {
    fontSize: '24px',
    fontWeight: 800,
    color: 'var(--text-primary, #e2e8f0)',
    margin: 0,
  },
  finishXp: {
    fontSize: '36px',
    fontWeight: 900,
    color: '#a78bfa',
    margin: 0,
  },
  finishSub: {
    fontSize: '14px',
    color: 'var(--text-muted, #94a3b8)',
    margin: 0,
  },
};
