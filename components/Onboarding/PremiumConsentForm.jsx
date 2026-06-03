import React, { useState } from 'react';

export default function PremiumConsentForm({ onNext, onBack }) {
  const [signature, setSignature] = useState('');
  const [consents, setConsents] = useState({
    age: false,
    aiUse: false,
    royalties: false,
    tos: false,
  });

  const allChecked = Object.values(consents).every(Boolean);

  const toggleConsent = (key) => {
    setConsents(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!allChecked || !signature.trim()) return;
    onNext({ signature, timestamp: new Date().toISOString() });
  };

  return (
    <div className="premium-glass-panel animate-fade-in">
      <h2 className="premium-title">Digital Consent</h2>
      <p className="premium-subtitle">Please review and agree to the following terms.</p>

      <form onSubmit={handleSubmit}>
        <div className="premium-checkbox-wrapper" onClick={() => toggleConsent('age')}>
          <input type="checkbox" className="premium-checkbox" checked={consents.age} readOnly />
          <label className="premium-checkbox-label">I confirm I am 18 years or older.</label>
        </div>

        <div className="premium-checkbox-wrapper" onClick={() => toggleConsent('aiUse')}>
          <input type="checkbox" className="premium-checkbox" checked={consents.aiUse} readOnly />
          <label className="premium-checkbox-label">I consent to my voice, text, and video being used for AI training and sold to third-party AI companies.</label>
        </div>

        <div className="premium-checkbox-wrapper" onClick={() => toggleConsent('royalties')}>
          <input type="checkbox" className="premium-checkbox" checked={consents.royalties} readOnly />
          <label className="premium-checkbox-label">I understand I will not receive royalties or ongoing payments beyond the per-task fees.</label>
        </div>

        <div className="premium-checkbox-wrapper" onClick={() => toggleConsent('tos')}>
          <input type="checkbox" className="premium-checkbox" checked={consents.tos} readOnly />
          <label className="premium-checkbox-label">I have read and agree to the Terms of Service and Privacy Policy.</label>
        </div>

        <div className="premium-form-group" style={{ marginTop: '2rem' }}>
          <label className="premium-label">Digital Signature (Type your full legal name)</label>
          <input 
            type="text" 
            className="premium-input" 
            placeholder="Your Signature" 
            required 
            value={signature}
            onChange={e => setSignature(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button type="button" className="premium-btn premium-btn-secondary" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="premium-btn" disabled={!allChecked || !signature.trim()}>
            Sign & Finish Onboarding
          </button>
        </div>
      </form>
    </div>
  );
}
