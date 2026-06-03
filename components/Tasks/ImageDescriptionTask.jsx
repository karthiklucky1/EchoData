import { useState, useEffect, useRef, useCallback } from 'react';
import { playSound } from '../../lib/sounds';

// ─── Image Data ───────────────────────────────────────────────────────────────
const IMAGES = [
  {
    emoji: '🌅',
    label: 'Sunset over mountains',
    gradient: 'linear-gradient(135deg, #ff6b35 0%, #f7c59f 50%, #ffe0b2 100%)',
    accent: '#ff6b35',
  },
  {
    emoji: '🏙️',
    label: 'Busy city market',
    gradient: 'linear-gradient(135deg, #1a237e 0%, #283593 50%, #42a5f5 100%)',
    accent: '#42a5f5',
  },
  {
    emoji: '🌊',
    label: 'Ocean waves',
    gradient: 'linear-gradient(135deg, #006064 0%, #00838f 50%, #80deea 100%)',
    accent: '#00acc1',
  },
  {
    emoji: '🎪',
    label: 'Village fair',
    gradient: 'linear-gradient(135deg, #880e4f 0%, #c2185b 50%, #f48fb1 100%)',
    accent: '#e91e63',
  },
  {
    emoji: '🌿',
    label: 'Forest path',
    gradient: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #a5d6a7 100%)',
    accent: '#43a047',
  },
  {
    emoji: '🚂',
    label: 'Old railway station',
    gradient: 'linear-gradient(135deg, #37474f 0%, #546e7a 50%, #b0bec5 100%)',
    accent: '#78909c',
  },
  {
    emoji: '🍛',
    label: 'Street food stall',
    gradient: 'linear-gradient(135deg, #e65100 0%, #f57c00 50%, #ffcc80 100%)',
    accent: '#fb8c00',
  },
  {
    emoji: '🎭',
    label: 'Cultural festival',
    gradient: 'linear-gradient(135deg, #4a148c 0%, #7b1fa2 50%, #ce93d8 100%)',
    accent: '#ab47bc',
  },
];

const RECORD_DURATION = 10; // seconds
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// ─── Component ────────────────────────────────────────────────────────────────
export default function ImageDescriptionTask({ onComplete, onCancel }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RECORD_DURATION);
  const [isRecording, setIsRecording] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const timerRef = useRef(null);

  const currentImage = IMAGES[currentIndex];
  const progress = timeLeft / RECORD_DURATION;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const completeTask = useCallback(() => {
    if (isCompleting) return;
    setIsCompleting(true);
    clearInterval(timerRef.current);
    playSound('taskComplete');
    setTimeout(() => onComplete(150), 600);
  }, [isCompleting, onComplete]);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setTimeLeft(RECORD_DURATION);
    playSound('buttonClick');

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsRecording(false);
          completeTask();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [completeTask]);

  const handleNext = () => {
    clearInterval(timerRef.current);
    setIsRecording(false);
    setTimeLeft(RECORD_DURATION);
    playSound('buttonClick');

    if (currentIndex >= IMAGES.length - 1) {
      completeTask();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  // Auto-start recording when image changes
  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  // Stroke color based on time left
  const strokeColor =
    timeLeft > 6 ? '#7c3aed' : timeLeft > 3 ? '#f59e0b' : '#ef4444';

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        {/* ── Header ── */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={styles.taskLabel}>Image Description</span>
            <span style={styles.indexBadge}>
              {currentIndex + 1} / {IMAGES.length}
            </span>
          </div>
          <button style={styles.cancelBtn} onClick={onCancel}>
            ✕
          </button>
        </div>

        {/* ── XP Badge ── */}
        <div style={styles.xpBanner}>
          <span style={styles.xpText}>🏆 +150 XP</span>
          <span style={styles.xpSub}>Describe what you see aloud</span>
        </div>

        {/* ── Image Panel ── */}
        <div
          style={{
            ...styles.imagePanel,
            background: currentImage.gradient,
          }}
        >
          <div style={styles.emojiWrap}>
            <span style={styles.emoji}>{currentImage.emoji}</span>
          </div>
          <p style={styles.imageLabel}>{currentImage.label}</p>
        </div>

        {/* ── Recording Control ── */}
        <div style={styles.recordSection}>
          {/* Circular Progress Ring */}
          <div style={styles.ringWrap}>
            <svg width="128" height="128" style={styles.ringsvg}>
              {/* Track */}
              <circle
                cx="64"
                cy="64"
                r={RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
              />
              {/* Progress */}
              <circle
                cx="64"
                cy="64"
                r={RADIUS}
                fill="none"
                stroke={strokeColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                style={{
                  transform: 'rotate(-90deg)',
                  transformOrigin: '64px 64px',
                  transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s ease',
                }}
              />
            </svg>

            {/* Mic Button */}
            <button
              style={{
                ...styles.micBtn,
                background: isRecording
                  ? 'rgba(239,68,68,0.18)'
                  : 'rgba(124,58,237,0.18)',
                border: `2px solid ${isRecording ? '#ef4444' : '#7c3aed'}`,
                boxShadow: isRecording
                  ? '0 0 20px rgba(239,68,68,0.4)'
                  : '0 0 16px rgba(124,58,237,0.3)',
              }}
              onClick={isRecording ? undefined : startRecording}
            >
              <span style={styles.micIcon}>
                {isRecording ? '🔴' : '🎙️'}
              </span>
              <span style={styles.micTimer}>
                {isRecording ? `${timeLeft}s` : 'Tap'}
              </span>
            </button>
          </div>

          <p style={styles.hint}>
            {isRecording
              ? 'Describing… auto-completes when done'
              : 'Tap the mic to start recording'}
          </p>
        </div>

        {/* ── Action Buttons ── */}
        <div style={styles.actions}>
          <button
            style={styles.nextBtn}
            onClick={handleNext}
            disabled={isCompleting}
          >
            {currentIndex >= IMAGES.length - 1 ? 'Finish ✓' : 'Next Image →'}
          </button>
        </div>

        {/* ── Image Dot Nav ── */}
        <div style={styles.dotNav}>
          {IMAGES.map((_, i) => (
            <div
              key={i}
              style={{
                ...styles.dot,
                background:
                  i === currentIndex
                    ? currentImage.accent
                    : i < currentIndex
                    ? 'rgba(124,58,237,0.4)'
                    : 'rgba(255,255,255,0.12)',
                transform: i === currentIndex ? 'scale(1.3)' : 'scale(1)',
              }}
            />
          ))}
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
    maxWidth: '480px',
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
    letterSpacing: '0.3px',
  },
  indexBadge: {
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
    transition: 'background 0.2s',
  },
  xpBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 20px',
    background: 'rgba(124,58,237,0.1)',
    borderTop: '1px solid rgba(124,58,237,0.15)',
    borderBottom: '1px solid rgba(124,58,237,0.15)',
  },
  xpText: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#a78bfa',
  },
  xpSub: {
    fontSize: '12px',
    color: 'var(--text-muted, #94a3b8)',
  },
  imagePanel: {
    margin: '20px',
    borderRadius: '16px',
    minHeight: '200px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 24px',
    transition: 'background 0.5s ease',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  },
  emojiWrap: {
    background: 'rgba(0,0,0,0.2)',
    borderRadius: '50%',
    width: '96px',
    height: '96px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    backdropFilter: 'blur(8px)',
  },
  emoji: {
    fontSize: '52px',
    lineHeight: 1,
  },
  imageLabel: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#fff',
    textAlign: 'center',
    margin: 0,
    textShadow: '0 2px 8px rgba(0,0,0,0.4)',
  },
  recordSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    padding: '0 20px 8px',
  },
  ringWrap: {
    position: 'relative',
    width: '128px',
    height: '128px',
  },
  ringsvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  micBtn: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2px',
    transition: 'all 0.25s ease',
  },
  micIcon: {
    fontSize: '26px',
    lineHeight: 1,
  },
  micTimer: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--text-primary, #e2e8f0)',
  },
  hint: {
    fontSize: '12px',
    color: 'var(--text-muted, #94a3b8)',
    textAlign: 'center',
    margin: 0,
  },
  actions: {
    padding: '8px 20px 16px',
    display: 'flex',
    gap: '10px',
  },
  nextBtn: {
    flex: 1,
    padding: '14px',
    background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
    border: 'none',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
    letterSpacing: '0.3px',
  },
  dotNav: {
    display: 'flex',
    justifyContent: 'center',
    gap: '6px',
    padding: '0 20px 20px',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    transition: 'all 0.3s ease',
  },
};
