import React from 'react';

export default function ParagraphReader({ paragraphs, currentIndex, onNext, onPrev, isRecording }) {
  const current = paragraphs[currentIndex];
  const progress = ((currentIndex + 1) / paragraphs.length) * 100;

  return (
    <div className="premium-glass-panel" style={{ padding: '2.5rem', minHeight: '420px', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <span className="premium-label" style={{ margin: 0 }}>
          Paragraph {currentIndex + 1} of {paragraphs.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isRecording && (
            <span style={{ fontSize: '0.78rem', color: 'var(--error)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--error)', display: 'inline-block', animation: 'pulse 1s infinite' }} />
              Recording
            </span>
          )}
          <div style={{ width: '120px', background: 'rgba(255,255,255,0.1)', height: '5px', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', transition: 'width 0.4s ease' }} />
          </div>
        </div>
      </div>

      {/* Paragraph text block */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
        <p style={{
          fontSize: '1.35rem',
          lineHeight: '2',
          fontWeight: '400',
          color: isRecording ? 'var(--text-primary)' : 'rgba(255,255,255,0.75)',
          transition: 'color 0.3s ease',
          textAlign: 'left',
          maxWidth: '700px',
          margin: 0,
          letterSpacing: '0.01em',
        }}>
          {current}
        </p>
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
        <button
          className="premium-btn premium-btn-secondary"
          onClick={onPrev}
          disabled={currentIndex === 0 || isRecording}
          style={{ width: '130px' }}
        >
          ← Previous
        </button>
        <button
          className="premium-btn premium-btn-secondary"
          onClick={onNext}
          disabled={currentIndex === paragraphs.length - 1 || isRecording}
          style={{ width: '130px' }}
        >
          Next →
        </button>
      </div>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>
    </div>
  );
}
