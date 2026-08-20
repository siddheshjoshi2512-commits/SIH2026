import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function OfficerLogin() {
  const navigate = useNavigate();
  const [officerId, setOfficerId] = useState(''); // email/ID
  const [department, setDepartment] = useState('Revenue');
  const [password, setPassword] = useState('');
  
  // Signup State
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');

  // OTP / 2FA prototype state (frontend-only simulation — no real OTP backend)
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState('');
  const [pendingToken, setPendingToken] = useState(null);
  const [pendingName, setPendingName] = useState('');

  // Step 1: authenticate or register against real backend
  const handleCredentialsSubmit = async (e) => {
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
          alert('Officer Registration successful! Please verify credentials & request OTP to sign in.');
          setIsSignup(false);
        } else {
          const err = await response.json();
          alert(`Registration failed: ${err.detail}`);
        }
      } catch (err) {
        console.error(err);
        alert('Network error connecting to backend.');
      }
      return;
    }

    try {
      const response = await fetch('/api/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username: officerId, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Hold token in state until OTP simulation is confirmed
        setPendingToken(data.access_token);
        setPendingName(data.full_name || officerId);
        setOtpMode(true);
      } else {
        alert('Login failed. Please check your Officer ID / email and password.');
      }
    } catch {
      alert('Network error connecting to backend.');
    }
  };

  // Step 2: OTP is a frontend-only prototype — any 6-digit code is accepted
  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      alert('Please enter a valid 6-digit security code.');
      return;
    }
    // Commit the token now that the prototype 2FA step is done
    localStorage.setItem('token', pendingToken);
    if (pendingName) localStorage.setItem('full_name', pendingName);
    localStorage.setItem('email', officerId);
    localStorage.setItem('role', 'officer');
    navigate('/dashboard/officer');
  };

  return (
    <div className="auth-container animate-fade-in" style={{ background: 'var(--vanilla)' }}>
      {/* ── Form Panel (Left) ────────────────────────────────────────────── */}
      <div className="form-panel" style={{ borderRight: '1px solid var(--butter)' }}>
        <div style={{ marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'var(--imperial-soft)', border: '1px solid var(--imperial-red)',
            borderRadius: '50px', padding: '6px 16px', color: 'var(--imperial-dark)',
            fontSize: '11px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase',
            marginBottom: '16px',
          }}>
            🛡️ Officer Portal · Tier-3 Security
          </div>
          
          {/* Tab Switcher for Sign In / Sign Up */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
            <span 
              onClick={() => setIsSignup(false)} 
              style={{ fontSize: '32px', color: !isSignup ? 'var(--text-dark)' : 'var(--text-muted)', cursor: 'pointer', fontWeight: '800' }}
            >
              Sign In
            </span>
            <span style={{ fontSize: '32px', color: 'var(--butter)' }}>/</span>
            <span 
              onClick={() => setIsSignup(true)} 
              style={{ fontSize: '32px', color: isSignup ? 'var(--text-dark)' : 'var(--text-muted)', cursor: 'pointer', fontWeight: '800' }}
            >
              Register
            </span>
          </div>

          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {otpMode
              ? 'Enter the 6-digit security code sent to your registered mobile number.'
              : isSignup 
                ? 'Register your official Government ID to access departmental workflow.'
                : 'Authorized portal for document verification, file routing, and SLA tracking.'}
          </p>
        </div>

        {/* Security Alert Banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
          background: 'var(--gold-light)', border: '1px solid var(--butter-mid)',
          borderRadius: 'var(--radius-sm)', marginBottom: '28px',
        }}>
          <span style={{ fontSize: '20px' }}>🔐</span>
          <div style={{ fontSize: '12px', color: 'var(--text-dark)', fontWeight: '500' }}>
            <strong>Protected System:</strong> All actions, document sign-offs, and file routing are logged to an audit trail.
          </div>
        </div>

        {/* ── Step 1: Credentials form ── */}
        {!otpMode && (
          <form onSubmit={handleCredentialsSubmit}>
            {isSignup && (
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <div className="input-wrapper">
                  <span className="input-icon">👤</span>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Officer Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={isSignup}
                  />
                </div>
              </div>
            )}

            {/* Department dropdown (Required for both Login & Signup) */}
            <div className="input-group">
              <label className="input-label">Department / Ministry</label>
              <div className="input-wrapper">
                <span className="input-icon">🏛️</span>
                <select
                  className="form-select"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                >
                  <option value="Revenue">💰 Revenue Department</option>
                  <option value="Land Records">🌾 Land Records Department</option>
                  <option value="Social Welfare">🤝 Social Welfare Department</option>
                  <option value="Finance">🏦 Finance Department</option>
                  <option value="Water">💧 Water Department</option>
                  <option value="General Administration">📋 General Administration</option>
                  <option value="Urban Development">🏗️ Urban Development</option>
                  <option value="Public Works">🛣️ Public Works (PWD)</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Officer Email</label>
              <div className="input-wrapper">
                <span className="input-icon">🪪</span>
                <input
                  className="form-input"
                  type="email"
                  placeholder="officer@gov.in"
                  value={officerId}
                  onChange={e => setOfficerId(e.target.value)}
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
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary">
              {isSignup ? 'Register Officer Account →' : 'Verify Credentials & Request OTP →'}
            </button>
          </form>
        )}

        {/* ── Step 2: OTP simulation form ── */}
        {otpMode && (
          <form onSubmit={handleOtpSubmit}>
            {/* Prototype notice */}
            <div style={{
              padding: '10px 14px', background: 'var(--warning-bg)', border: '1px solid rgba(178,94,0,0.25)',
              borderRadius: 'var(--radius-sm)', marginBottom: '20px',
              fontSize: '12px', color: 'var(--warning)', lineHeight: '1.5',
            }}>
              ⚠️ <strong>Prototype:</strong> OTP is simulated — enter any 6-digit number to proceed. Real OTP delivery is not yet integrated.
            </div>

            <div className="input-group">
              <label className="input-label">Enter 2FA Security Code (sent to registered mobile)</label>
              <div className="input-wrapper">
                <span className="input-icon">📱</span>
                <input
                  className="form-input"
                  type="text"
                  placeholder="6-Digit Security PIN (e.g. 582910)"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  maxLength={6}
                  inputMode="numeric"
                  pattern="\d{6}"
                />
              </div>
            </div>

            <button type="submit" className="btn-primary">
              Confirm &amp; Access Officer Dashboard →
            </button>

            <button
              type="button"
              onClick={() => { setOtpMode(false); setOtp(''); setPendingToken(null); }}
              style={{
                width: '100%', marginTop: '12px', background: 'transparent',
                border: 'none', color: 'var(--text-muted)', fontSize: '13px',
                fontWeight: '600', cursor: 'pointer', padding: '8px',
              }}
            >
              ← Back to Login Credentials
            </button>
          </form>
        )}

        {/* Citizen Portal link */}
        <div style={{
          marginTop: '32px', padding: '16px', background: 'var(--white)',
          borderRadius: 'var(--radius-md)', border: '1px solid var(--butter)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-dark)' }}>Citizen Portal</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Submit grievances or view personal files</div>
          </div>
          <Link to="/login/citizen" style={{
            fontSize: '12px', fontWeight: '700', color: 'var(--imperial-red)',
            padding: '8px 14px', background: 'var(--cream)', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--imperial-soft)',
          }}>
            Citizen Login
          </Link>
        </div>
      </div>

      {/* ── Hero Panel (Right) ───────────────────────────────────────────── */}
      <div className="hero-panel" style={{
        background: 'linear-gradient(145deg, #1A0A0F 0%, var(--imperial-dark) 60%, var(--imperial-red) 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <div style={{
            width: '42px', height: '42px', background: 'var(--butter)',
            borderRadius: '11px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '22px', color: 'var(--imperial-dark)',
          }}>
            ⚖️
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '24px', fontWeight: 'bold' }}>GovFlow</div>
            <div style={{ fontSize: '11px', opacity: 0.8, letterSpacing: '0.5px' }}>Officer Command Centre</div>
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
