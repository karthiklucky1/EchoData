import React from 'react';

export default function ScriptReader({ sentences, currentIndex, onNext, onPrev, isRecording }) {
  const currentSentence = sentences[currentIndex];
  const progress = ((currentIndex + 1) / sentences.length) * 100;

  return (
    <div className="premium-glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      
      {/* Progress Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <span className="premium-label" style={{ margin: 0 }}>Script {currentIndex + 1} of {sentences.length}</span>
        <div style={{ width: '60%', background: 'rgba(255,255,255,0.1)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.3s ease' }} />
        </div>
      </div>

      {/* Main Teleprompter Text */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <h2 style={{ 
          fontSize: '2.5rem', 
          lineHeight: '1.4', 
          fontWeight: '600', 
          color: isRecording ? 'var(--text-primary)' : 'var(--text-muted)',
          transition: 'color 0.3s ease'
        }}>
          "{currentSentence}"
        </h2>
      </div>

      {/* Navigation Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '3rem' }}>
        <button 
          className="premium-btn premium-btn-secondary" 
          onClick={onPrev} 
          disabled={currentIndex === 0 || isRecording}
          style={{ width: '120px' }}
        >
          ← Previous
        </button>
        <button 
          className="premium-btn premium-btn-secondary" 
          onClick={onNext} 
          disabled={currentIndex === sentences.length - 1 || isRecording}
          style={{ width: '120px' }}
        >
          Next →
        </button>
      </div>
      
    </div>
  );
}
