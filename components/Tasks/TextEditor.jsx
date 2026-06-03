import React, { useState } from 'react';

export default function TextEditor({ prompt, minWords = 50, onSubmit }) {
  const [text, setText] = useState('');
  
  const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
  const isCompliant = wordCount >= minWords;

  return (
    <div className="premium-glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      
      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
        <h3 className="premium-label" style={{ marginBottom: '0.5rem', color: 'var(--accent-secondary)' }}>Source Text / Prompt</h3>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: 'var(--text-primary)', margin: 0 }}>
          {prompt}
        </p>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <label className="premium-label">Your Translation / Response</label>
          <span style={{ fontSize: '0.85rem', color: isCompliant ? 'var(--success)' : 'var(--warning)' }}>
            {wordCount} / {minWords} words minimum
          </span>
        </div>
        <textarea
          className="premium-input"
          style={{ flex: 1, resize: 'none', minHeight: '200px', fontSize: '1.1rem', lineHeight: '1.5' }}
          placeholder="Start typing here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          className="premium-btn" 
          style={{ width: '200px' }} 
          disabled={!isCompliant}
          onClick={() => onSubmit(text)}
        >
          Submit Text
        </button>
      </div>

    </div>
  );
}
