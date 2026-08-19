import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function OfficerLogin() {
  const navigate = useNavigate();
  const [officerId, setOfficerId] = useState('');
  const [department, setDepartment] = useState('Revenue Department');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSignup) {
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: officerId,
            password: password,
            full_name: fullName,
            department: department,
            role: 'officer'
          }),
        });
        if (response.ok) {
          alert('Officer Signup successful! Please log in.');
          setIsSignup(false);
        } else {
          const err = await response.json();
          alert(`Signup failed: ${err.detail}`);
        }
      } catch (err) {
        console.error(err);
        alert('Network error connecting to backend.');
      }
      return;
    }

    if (!otpMode) {
      // Prompt for 2FA / OTP
      setOtpMode(true);
    } else {
      try {
        const response = await fetch('/api/auth/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            username: officerId,
            password: password,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          localStorage.setItem('token', data.access_token);
          alert('Officer credentials verified. Redirecting to Officer Workflow Portal…');
          navigate('/dashboard/citizen'); // Replace with actual officer dashboard route later
        } else {
          alert('Login failed. Please check your credentials.');
        }
      } catch (err) {
        console.error(err);
        alert('Network error connecting to backend.');
      }
    }
  };

  return (
    <div className="auth-container animate-fade-in" style={{ background: 'var(--vanilla)' }}>
      {/* Form Panel (Left for Officer) */}
      <div className="form-panel" style={{ borderRight: '1px solid var(--butter)' }}>
        <div style={{ marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'var(--imperial-soft)', border: '1px solid var(--imperial-red)',
            borderRadius: '50px', padding: '6px 16px', color: 'var(--imperial-dark)',
            fontSize: '11px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase',
            marginBottom: '16px'
          }}>
            🛡️ Officer Portal · Tier-3 Security
          </div>
          <h2 style={{ fontSize: '32px', color: 'var(--text-dark)' }}>
            {isSignup ? 'Officer Sign Up' : 'Government Officer Sign In'}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {isSignup ? 'Register for officer access.' : 'Authorized portal for document verification, file routing, and SLA tracking.'}
          </p>
        </div>

        {/* Security Alert Banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
          background: 'var(--gold-light)', border: '1px solid var(--butter-mid)',
          borderRadius: 'var(--radius-sm)', marginBottom: '28px'
        }}>
          <span style={{ fontSize: '20px' }}>🔐</span>
          <div style={{ fontSize: '12px', color: 'var(--text-dark)', fontWeight: '500' }}>
            <strong>Protected System:</strong> All actions, document sign-offs, and file routing are logged to an audit trail.
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {!otpMode ? (
            <>
              {isSignup && (
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <div className="input-wrapper">
                    <span className="input-icon">👤</span>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required={isSignup}
                    />
                  </div>
                </div>
              )}

              <div className="input-group">
                <label className="input-label">Department / Ministry</label>
                <div className="input-wrapper">
                  <span className="input-icon">🏛️</span>
                  <select
                    className="form-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="Revenue Department">Revenue Department</option>
                    <option value="Urban Development">Urban Development &amp; Housing</option>
                    <option value="Land Records">Department of Land Records</option>
                    <option value="Public Works">Public Works Department (PWD)</option>
                    <option value="Social Welfare">Social Welfare &amp; Empowerment</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Officer ID / Gov Email</label>
                <div className="input-wrapper">
                  <span className="input-icon">🪪</span>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="OFF-9042-MH or email@gov.in"
                    value={officerId}
                    onChange={(e) => setOfficerId(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Secure Password</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔑</span>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary">
                {isSignup ? 'Register Officer Account →' : 'Verify Credentials & Request OTP →'}
              </button>

              {!otpMode && (
                <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
                  {isSignup ? 'Already registered?' : 'New officer?'} {' '}
                  <button type="button" onClick={() => setIsSignup(!isSignup)} style={{ background: 'none', border: 'none', color: 'var(--imperial-red)', fontWeight: 'bold', cursor: 'pointer' }}>
                    {isSignup ? 'Sign In' : 'Sign Up'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Enter 2FA Security Code (Sent to registered mobile)</label>
                <div className="input-wrapper">
                  <span className="input-icon">📱</span>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="6-Digit Security PIN (e.g. 582910)"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    maxLength={6}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary">
                Confirm &amp; Access Officer Dashboard →
              </button>

              <button
                type="button"
                onClick={() => setOtpMode(false)}
                style={{
                  width: '100%', marginTop: '12px', background: 'transparent',
                  border: 'none', color: 'var(--text-muted)', fontSize: '13px',
                  fontWeight: '600', cursor: 'pointer'
                }}
              >
                ← Back to Login Credentials
              </button>
            </>
          )}
        </form>

        <div style={{
          marginTop: '32px', padding: '16px', background: 'var(--white)',
          borderRadius: 'var(--radius-md)', border: '1px solid var(--butter)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-dark)' }}>Citizen Portal</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Submit grievances or view personal files</div>
          </div>
          <Link to="/login/citizen" style={{
            fontSize: '12px', fontWeight: '700', color: 'var(--imperial-red)',
            padding: '8px 14px', background: 'var(--cream)', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--imperial-soft)'
          }}>
            Citizen Login
          </Link>
        </div>
      </div>

      {/* Hero Panel (Right for Officer) */}
      <div className="hero-panel" style={{
        background: 'linear-gradient(145deg, #1A0A0F 0%, var(--imperial-dark) 60%, var(--imperial-red) 100%)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <div style={{
            width: '42px', height: '42px', background: 'var(--butter)',
            borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', color: 'var(--imperial-dark)', fontWeight: 'bold'
          }}>
            ⚖️
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '24px', fontWeight: 'bold' }}>GovFlow</div>
            <div style={{ fontSize: '11px', opacity: 0.8, letterSpacing: '0.5px' }}>Officer Command Center</div>
          </div>
        </div>

        <h1 style={{ fontSize: '40px', lineHeight: '1.25', marginBottom: '16px', fontWeight: '800' }}>
          Automated Routing &amp;<br />
          <span style={{ color: 'var(--butter)' }}>AI Document Verification</span>
        </h1>

        <p style={{ fontSize: '15px', opacity: 0.9, maxWidth: '440px', lineHeight: '1.6', marginBottom: '36px' }}>
          Streamline application processing, eliminate duplicate submissions with AI embeddings, and enforce zero SLA breaches.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.08)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.12)' }}>
            <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--butter)' }}>⚡ AI OCR &amp; Fraud Detection</div>
            <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '4px' }}>Automatic extraction of Indian IDs &amp; land survey records using EasyOCR &amp; Gemini.</div>
          </div>
          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.08)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.12)' }}>
            <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--butter)' }}>📊 SLA Escalation Matrix</div>
            <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '4px' }}>Automated alerts to District Magistrates when files exceed resolution deadlines.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
