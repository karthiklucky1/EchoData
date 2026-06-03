import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function PremiumSignupForm({ onNext }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { phone } }
      });
      if (error) throw error;
      onNext({ email, phone, authId: data?.user?.id });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-glass-panel animate-fade-in">
      <h2 className="premium-title">Join EchoData</h2>
      <p className="premium-subtitle">Get paid to train the next generation of AI.</p>

      {errorMsg && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.75rem', marginBottom: '1rem', color: 'var(--error)', fontSize: '0.9rem' }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="premium-form-group">
          <label className="premium-label">Email Address</label>
          <input 
            type="email" 
            className="premium-input" 
            placeholder="you@example.com" 
            required 
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        
        <div className="premium-form-group">
          <label className="premium-label">Phone Number (For OTP Verification)</label>
          <input 
            type="tel" 
            className="premium-input" 
            placeholder="+1 (555) 000-0000" 
            required 
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
        </div>

        <div className="premium-form-group">
          <label className="premium-label">Password</label>
          <input 
            type="password" 
            className="premium-input" 
            placeholder="Minimum 12 characters" 
            required 
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="premium-btn" disabled={loading}>
          {loading ? 'Creating Account...' : 'Create Account & Verify Phone'}
        </button>
      </form>
    </div>
  );
}
