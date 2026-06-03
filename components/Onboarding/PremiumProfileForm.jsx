import React, { useState } from 'react';

export default function PremiumProfileForm({ onNext, onBack }) {
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: 'Prefer not to say',
    country: 'United States',
    nativeLanguage: 'English',
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onNext(formData);
  };

  return (
    <div className="premium-glass-panel animate-fade-in">
      <h2 className="premium-title">Complete Your Profile</h2>
      <p className="premium-subtitle">This helps us match you with the right tasks.</p>

      <form onSubmit={handleSubmit}>
        <div className="premium-form-group">
          <label className="premium-label">Full Legal Name</label>
          <input 
            name="fullName"
            type="text" 
            className="premium-input" 
            placeholder="John Doe" 
            required 
            value={formData.fullName}
            onChange={handleChange}
          />
        </div>

        <div className="premium-form-group">
          <label className="premium-label">Date of Birth</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <select name="dobMonth" className="premium-input premium-select" value={formData.dobMonth || ''} onChange={handleChange} required>
              <option value="" disabled>Month</option>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => <option key={m} value={i+1}>{m}</option>)}
            </select>
            <select name="dobDay" className="premium-input premium-select" value={formData.dobDay || ''} onChange={handleChange} required>
              <option value="" disabled>Day</option>
              {Array.from({length: 31}, (_, i) => <option key={i+1} value={i+1}>{i+1}</option>)}
            </select>
            <select name="dobYear" className="premium-input premium-select" value={formData.dobYear || ''} onChange={handleChange} required>
              <option value="" disabled>Year</option>
              {Array.from({length: 80}, (_, i) => {
                const year = new Date().getFullYear() - 18 - i;
                return <option key={year} value={year}>{year}</option>
              })}
            </select>
          </div>
        </div>

        <div className="premium-form-group">
          <label className="premium-label">Gender</label>
          <select name="gender" className="premium-input premium-select" value={formData.gender} onChange={handleChange}>
            <option>Male</option>
            <option>Female</option>
            <option>Non-binary</option>
            <option>Prefer not to say</option>
          </select>
        </div>

        <div className="premium-form-group">
          <label className="premium-label">Country</label>
          <select name="country" className="premium-input premium-select" value={formData.country} onChange={handleChange}>
            <option>United States</option>
            <option>Canada</option>
            <option>United Kingdom</option>
            <option>India</option>
            <option>Australia</option>
          </select>
        </div>

        <div className="premium-form-group">
          <label className="premium-label">Native Language</label>
          <select name="nativeLanguage" className="premium-input premium-select" value={formData.nativeLanguage} onChange={handleChange}>
            <option>English</option>
            <option>Spanish</option>
            <option>French</option>
            <option>Hindi</option>
            <option>Mandarin</option>
          </select>
        </div>

        <div className="premium-checkbox-wrapper">
          <input type="checkbox" className="premium-checkbox" id="read" defaultChecked />
          <label htmlFor="read" className="premium-checkbox-label">I can confidently read in my native language.</label>
        </div>

        <div className="premium-checkbox-wrapper">
          <input type="checkbox" className="premium-checkbox" id="write" defaultChecked />
          <label htmlFor="write" className="premium-checkbox-label">I can confidently write in my native language.</label>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button type="button" className="premium-btn premium-btn-secondary" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="premium-btn">
            Continue to Consent
          </button>
        </div>
      </form>
    </div>
  );
}
