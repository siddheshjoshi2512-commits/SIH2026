import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div
      className="animate-fade-in"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(145deg, var(--imperial-dark) 0%, var(--imperial-red) 55%, #D63050 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative radial glows */}
      <div style={{
        position: 'absolute', top: '-160px', right: '-160px',
        width: '480px', height: '480px',
        background: 'radial-gradient(circle, rgba(245,230,163,0.14) 0%, rgba(245,230,163,0) 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-100px', left: '-100px',
        width: '360px', height: '360px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
        <div style={{
          width: '52px', height: '52px', background: 'var(--butter)',
          borderRadius: '14px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '26px', color: 'var(--imperial-dark)',
        }}>
          🏛️
        </div>
        <div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '30px', fontWeight: '800', color: '#ffffff', lineHeight: 1 }}>
            GovFlow
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', letterSpacing: '0.5px', marginTop: '2px' }}>
            AI-Powered Government Document System
          </div>
        </div>
      </div>

      {/* Tagline */}
      <h1 style={{
        fontFamily: 'Playfair Display, serif',
        fontSize: 'clamp(28px, 5vw, 48px)',
        fontWeight: '800',
        color: '#ffffff',
        textAlign: 'center',
        lineHeight: 1.2,
        maxWidth: '640px',
        marginBottom: '12px',
      }}>
        Your Government,{' '}
        <span style={{ color: 'var(--butter)' }}>at your fingertips</span>
      </h1>
      <p style={{
        fontSize: '15px', color: 'rgba(255,255,255,0.85)', textAlign: 'center',
        maxWidth: '520px', lineHeight: '1.65', marginBottom: '48px',
      }}>
        Track applications, RTI filings, and grievances in real time. Powered by AI for faster, fairer government service.
      </p>

      {/* Feature Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginBottom: '52px' }}>
        {[
          ['📄', 'Submit & track applications 24×7'],
          ['⏱️', 'Real-time SLA deadline visibility'],
          ['🔔', 'Multilingual notifications'],
          ['🔒', 'Tamper-evident audit trail'],
        ].map(([icon, text]) => (
          <div
            key={text}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: '50px', padding: '8px 16px', fontSize: '13px', color: '#ffffff',
            }}
          >
            <span>{icon}</span>
            <span>{text}</span>
          </div>
        ))}
      </div>

      {/* Role Selection Cards */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center',
        width: '100%', maxWidth: '700px',
      }}>
        {/* Citizen Card */}
        <Link
          to="/login/citizen"
          id="home-citizen-login"
          style={{
            flex: '1 1 280px', maxWidth: '320px',
            background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.25)',
            borderRadius: 'var(--radius-lg)',
            padding: '32px 28px',
            color: '#ffffff',
            textDecoration: 'none',
            display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px',
            transition: 'all 0.25s cubic-bezier(0.23, 1, 0.32, 1)',
            cursor: 'pointer',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.20)';
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.20)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{
            width: '48px', height: '48px', background: 'var(--butter)',
            borderRadius: '12px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '24px',
          }}>
            👤
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'Playfair Display, serif' }}>
              Citizen Portal
            </div>
            <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '4px', lineHeight: '1.5' }}>
              Submit applications, track grievances, file RTI requests, and download approved documents.
            </div>
          </div>
          <div style={{
            marginTop: 'auto', fontSize: '13px', fontWeight: '700',
            color: 'var(--butter)', display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            Citizen Sign In →
          </div>
        </Link>

        {/* Officer Card */}
        <Link
          to="/login/officer"
          id="home-officer-login"
          style={{
            flex: '1 1 280px', maxWidth: '320px',
            background: 'rgba(245,230,163,0.12)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(245,230,163,0.30)',
            borderRadius: 'var(--radius-lg)',
            padding: '32px 28px',
            color: '#ffffff',
            textDecoration: 'none',
            display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px',
            transition: 'all 0.25s cubic-bezier(0.23, 1, 0.32, 1)',
            cursor: 'pointer',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(245,230,163,0.22)';
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.20)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(245,230,163,0.12)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{
            width: '48px', height: '48px', background: 'var(--butter)',
            borderRadius: '12px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '24px',
          }}>
            ⚖️
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'Playfair Display, serif' }}>
              Officer Portal
            </div>
            <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '4px', lineHeight: '1.5' }}>
              Process documents, verify AI-extracted data, manage SLA queues, and route files to departments.
            </div>
          </div>
          <div style={{
            marginTop: 'auto', fontSize: '13px', fontWeight: '700',
            color: 'var(--butter)', display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            Officer Sign In →
          </div>
        </Link>
      </div>

      {/* Footer */}
      <div style={{ marginTop: '52px', fontSize: '11px', color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
        Ministry of Electronics &amp; Information Technology · Government of India
      </div>
    </div>
  );
}
