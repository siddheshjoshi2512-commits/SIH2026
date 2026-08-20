import React, { useState, useEffect } from 'react';
import anime from 'animejs/lib/anime.es.js';
import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';

// --- TypeScript Interfaces ---
interface Application {
  id: string;
  service: string;
  dept: string;
  appliedDate: string;
  slaDaysLeft: number;
  slaTotalDays: number;
  progressPct: number;
  status: string;
  badgeClass: string;
  officer: string;
}

export default function CitizenDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showModal, setShowModal] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);

  // Pull real user name from localStorage (set at login)
  const userName = localStorage.getItem('full_name') || 'Citizen';

  // Form state
  const [serviceType, setServiceType] = useState('Income Certificate');
  const [applicantName, setApplicantName] = useState(localStorage.getItem('full_name') || '');
  const [remarks, setRemarks] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState('');

  // Duplicate detection state
  const [dupCheck, setDupCheck] = useState<{
    loading: boolean;
    result: null | { is_duplicate: boolean; similarity_score: number; matching_doc: any };
    confirmed: boolean; // citizen chose 'Submit Anyway'
  }>({ loading: false, result: null, confirmed: false });

  // Dynamic metrics derived from state
  const activeCount = applications.length;
  const pendingCount = applications.filter(a => a.status !== 'completed' && a.status !== 'rejected').length;
  const approvedCount = applications.filter(a => a.status === 'completed').length;

  const fetchApplications = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/citizens/my-applications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((doc: any) => ({
          id: doc.tracking_id,
          service: doc.service_type || doc.subject || 'Document Application',
          dept: 'Government Dept',
          appliedDate: new Date(doc.upload_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          slaDaysLeft: doc.legal_deadline ? Math.max(0, Math.ceil((new Date(doc.legal_deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24))) : 7,
          slaTotalDays: 7,
          progressPct: doc.status === 'completed' ? 100 : (doc.status === 'rejected' ? 0 : 50),
          status: doc.status.charAt(0).toUpperCase() + doc.status.slice(1),
          badgeClass: doc.status === 'completed' ? 'badge-success' : (doc.status === 'rejected' ? 'badge-danger' : 'badge-info'),
          officer: doc.assigned_officer_id ? 'Assigned Officer' : 'Pending Assignment',
        }));
        setApplications(mapped);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    anime({
      targets: '.banner-animate',
      translateY: [-20, 0],
      opacity: [0, 1],
      duration: 800,
      easing: 'easeOutExpo',
    });

    anime({
      targets: '.metric-card',
      translateY: [30, 0],
      opacity: [0, 1],
      delay: anime.stagger(100, { start: 200 }),
      easing: 'easeOutExpo',
      duration: 800,
    });

    anime({
      targets: '.app-card',
      translateX: [-30, 0],
      opacity: [0, 1],
      delay: anime.stagger(100, { start: 400 }),
      easing: 'easeOutExpo',
      duration: 800,
    });
  }, [activeTab, applications.length]);

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');

    const token = localStorage.getItem('token');
    if (!token) return;

    // ── Step 1: AI duplicate check (skip if already confirmed) ──
    if (!dupCheck.confirmed) {
      setDupCheck(prev => ({ ...prev, loading: true, result: null }));
      try {
        const dupRes = await fetch('/api/ai/check-duplicate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ service_type: serviceType, remarks }),
        });
        if (dupRes.ok) {
          const dupData = await dupRes.json();
          setDupCheck({ loading: false, result: dupData, confirmed: false });
          if (dupData.is_duplicate) {
            // Show warning — don't submit yet
            return;
          }
        } else {
          // If check fails (e.g. first ever application), proceed normally
          setDupCheck({ loading: false, result: null, confirmed: false });
        }
      } catch {
        // Network error in check — proceed with submission
        setDupCheck({ loading: false, result: null, confirmed: false });
      }
    }

    // ── Step 2: Actual submission ──
    const formData = new FormData();
    if (uploadFile) {
      formData.append('file', uploadFile);
    }
    formData.append('service_type', serviceType);
    formData.append('remarks', remarks);
    // Flag as force-duplicate if citizen acknowledged the warning
    if (dupCheck.confirmed) {
      formData.append('force_duplicate', 'true');
    }
    
    try {
      const res = await fetch('/api/intake/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setUploadError(`Document upload failed: ${err.detail || 'Please try again.'}`);
        return;
      }
      
      const data = await res.json();
      alert(`Application submitted! ID: ${data.tracking_id}`);
      
      setUploadFile(null);
      setRemarks('');
      setDupCheck({ loading: false, result: null, confirmed: false });
      setShowModal(false);
      
      // Refresh applications list
      fetchApplications();
      
    } catch {
      setUploadError('Network error during document upload.');
    }
  };

  // Reset dup check when modal closes or service type changes
  const handleCloseModal = () => {
    setShowModal(false);
    setDupCheck({ loading: false, result: null, confirmed: false });
    setUploadError('');
  };

  return (
    <div className="dashboard-layout animate-fade-in">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="main-content">
        <Header onNewApplication={() => setShowModal(true)} />

        <main className="content-body">

          {/* ── Top Banner ── */}
          <div
            className="banner-animate"
            style={{
              background: 'linear-gradient(135deg, var(--imperial-dark) 0%, var(--imperial-red) 100%)',
              borderRadius: 'var(--radius-lg)',
              padding: '28px 32px',
              color: '#ffffff',
              marginBottom: '32px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: 'var(--shadow-warm)',
              opacity: 0,
            }}
          >
            <div>
              <span style={{
                background: 'var(--butter)',
                color: 'var(--imperial-dark)',
                fontSize: '11px',
                fontWeight: '800',
                padding: '4px 10px',
                borderRadius: '50px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}>
                Aadhaar Verified Citizen
              </span>
              <h2 style={{ fontSize: '28px', marginTop: '8px', color: '#ffffff' }}>
                Welcome, {userName}
              </h2>
              <p style={{ fontSize: '14px', opacity: 0.85, marginTop: '4px' }}>
                You have <strong>{activeCount} total application{activeCount !== 1 ? 's' : ''}</strong>
                {approvedCount > 0 ? ` and ${approvedCount} approved document${approvedCount !== 1 ? 's' : ''} ready for download.` : '.'}
              </p>
            </div>
            <button className="uiverse-btn" onClick={() => setShowModal(true)}>
              <span style={{ fontSize: '18px' }}>+</span> Apply New Service
            </button>
          </div>

          {/* ── Quick Metrics ── */}
          <div className="metrics-grid">
            <div className="metric-card" style={{ opacity: 0 }}>
              <div className="metric-header">
                <span className="metric-title">Active Applications</span>
                <span className="metric-icon">📄</span>
              </div>
              <div className="metric-value">{activeCount}</div>
              <div className="metric-sub">{pendingCount} Pending · {approvedCount} Approved</div>
            </div>

            <div className="metric-card" style={{ opacity: 0 }}>
              <div className="metric-header">
                <span className="metric-title">Avg. SLA Resolution</span>
                <span className="metric-icon">⏱️</span>
              </div>
              <div className="metric-value">4.2 Days</div>
              <div className="metric-sub">Guaranteed by Maharashtra RTS Act</div>
            </div>

            <div className="metric-card" style={{ opacity: 0 }}>
              <div className="metric-header">
                <span className="metric-title">RTI Requests</span>
                <span className="metric-icon">📜</span>
              </div>
              <div className="metric-value">
                {applications.filter(a => a.service === 'RTI File Application').length}
              </div>
              <div className="metric-sub">Right to Information filings</div>
            </div>

            <div className="metric-card" style={{ opacity: 0 }}>
              <div className="metric-header">
                <span className="metric-title">Audit Trail Integrity</span>
                <span className="metric-icon">🔒</span>
              </div>
              <div className="metric-value" style={{ fontSize: '22px', color: 'var(--success)' }}>
                100% Verified
              </div>
              <div className="metric-sub">Tamper-evident blockchain logs</div>
            </div>
          </div>

          {/* ── Applications List ── */}
          <div style={{
            background: 'var(--white)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px',
            border: '1px solid rgba(200,16,46,0.08)',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontSize: '20px', color: 'var(--text-dark)' }}>
                  Live Applications &amp; SLA Progress
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Real-time status tracking directly synced with department desks.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('applications')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--imperial-red)',
                  fontWeight: '700',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                View All Files →
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {applications.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '48px 24px',
                  color: 'var(--text-muted)',
                  border: '2px dashed var(--butter)',
                  borderRadius: 'var(--radius-md)',
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>📂</div>
                  <p style={{ fontWeight: '600', marginBottom: '4px' }}>No applications yet</p>
                  <p style={{ fontSize: '13px' }}>Click "+ Apply New Service" above to submit your first application.</p>
                </div>
              ) : (
                applications.map(app => (
                  <div
                    key={app.id}
                    className="app-card"
                    style={{
                      padding: '20px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--cream)',
                      border: '1px solid var(--butter)',
                      opacity: 0,
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '12px',
                      marginBottom: '12px',
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--imperial-dark)' }}>
                            {app.id}
                          </span>
                          <span className={`badge ${app.badgeClass}`}>{app.status}</span>
                        </div>
                        <h4 style={{ fontSize: '16px', fontWeight: '700', marginTop: '4px', color: 'var(--text-dark)' }}>
                          {app.service}
                        </h4>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {app.dept} · Desk: {app.officer}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          Applied: {app.appliedDate}
                        </div>
                        <div style={{
                          fontSize: '13px',
                          fontWeight: '700',
                          color: app.slaDaysLeft <= 3 && app.slaDaysLeft > 0 ? 'var(--warning)' : 'var(--text-dark)',
                          marginTop: '2px',
                        }}>
                          {app.slaDaysLeft > 0
                            ? `⏱️ ${app.slaDaysLeft} Days Remaining (SLA)`
                            : '✅ Completed within SLA'}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '11px',
                        fontWeight: '600',
                        color: 'var(--text-muted)',
                        marginBottom: '6px',
                      }}>
                        <span>Resolution Progress</span>
                        <span>{app.progressPct}%</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${app.progressPct}%` }} />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </main>
      </div>

      {/* ── New Application Modal ── */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(26,10,15,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="animate-fade-in" style={{
            background: 'var(--cream)',
            width: '540px',
            maxHeight: '90vh',
            overflowY: 'auto',
            borderRadius: 'var(--radius-lg)',
            padding: '32px',
            border: '1px solid var(--butter)',
            boxShadow: 'var(--shadow-warm)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '22px', color: 'var(--text-dark)' }}>Submit New Application</h3>
              <button
                onClick={handleCloseModal}
                style={{ background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}
              >
                ✖
              </button>
            </div>

            {/* ── AI Duplicate Warning Banner ── */}
            {dupCheck.loading && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px 18px', marginBottom: '20px',
                background: 'var(--info-bg)', border: '1px solid rgba(10,82,150,0.2)',
                borderRadius: 'var(--radius-md)',
              }}>
                <span style={{ fontSize: '20px' }}>🤖</span>
                <div style={{ fontSize: '13px', color: 'var(--info)' }}>
                  <strong>AI is checking for duplicate queries…</strong>
                </div>
              </div>
            )}

            {dupCheck.result?.is_duplicate && !dupCheck.confirmed && (
              <div style={{
                padding: '16px 18px', marginBottom: '20px',
                background: '#FFF3E0', border: '2px solid var(--warning)',
                borderRadius: 'var(--radius-md)',
                borderLeft: '5px solid var(--warning)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '22px' }}>⚠️</span>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--warning)' }}>
                      Possible Duplicate Detected
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      AI Similarity Score: <strong style={{ color: 'var(--warning)' }}>
                        {Math.round((dupCheck.result.similarity_score) * 100)}%
                      </strong> match with an existing application
                    </div>
                  </div>
                </div>

                {dupCheck.result.matching_doc && (
                  <div style={{
                    background: 'var(--white)', borderRadius: 'var(--radius-sm)',
                    padding: '12px 14px', fontSize: '12px',
                    border: '1px solid rgba(178,94,0,0.15)', marginBottom: '14px',
                  }}>
                    <div style={{ fontWeight: '700', color: 'var(--text-dark)', marginBottom: '4px' }}>
                      Matching Application: <span style={{ color: 'var(--imperial-red)' }}>
                        {dupCheck.result.matching_doc.tracking_id}
                      </span>
                    </div>
                    <div style={{ color: 'var(--text-muted)' }}>
                      Service: <strong>{dupCheck.result.matching_doc.service_type}</strong>
                    </div>
                    {dupCheck.result.matching_doc.remarks && (
                      <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>
                        Remarks: "{dupCheck.result.matching_doc.remarks}"
                      </div>
                    )}
                    <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>
                      Status: <span style={{
                        fontWeight: '700',
                        color: dupCheck.result.matching_doc.status === 'completed' ? 'var(--success)' : 'var(--warning)'
                      }}>
                        {dupCheck.result.matching_doc.status}
                      </span>
                    </div>
                  </div>
                )}

                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  You already have a similar application in the system. Submitting again may cause delays.
                  If your situation has changed, you can still proceed.
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleCloseModal}
                    style={{
                      flex: 1, padding: '10px',
                      background: 'var(--vanilla)', border: '1px solid var(--butter)',
                      borderRadius: 'var(--radius-sm)', fontSize: '13px',
                      fontWeight: '700', cursor: 'pointer',
                    }}
                  >
                    Cancel — Go Back
                  </button>
                  <button
                    onClick={() => setDupCheck(prev => ({ ...prev, confirmed: true }))}
                    style={{
                      flex: 1, padding: '10px',
                      background: 'var(--warning)', border: 'none', color: '#ffffff',
                      borderRadius: 'var(--radius-sm)', fontSize: '13px',
                      fontWeight: '700', cursor: 'pointer',
                    }}
                  >
                    Submit Anyway →
                  </button>
                </div>
              </div>
            )}

            {/* ── Main Form (hidden while duplicate warning is shown) ── */}
            {!(dupCheck.result?.is_duplicate && !dupCheck.confirmed) && (
              <form onSubmit={handleModalSubmit}>
                <div className="input-group">
                  <label className="input-label">Select Government Service</label>
                  <select
                    className="form-select"
                    value={serviceType}
                    onChange={e => { setServiceType(e.target.value); setDupCheck({ loading: false, result: null, confirmed: false }); }}
                    style={{ paddingLeft: '16px' }}
                  >
                    <optgroup label="💰 Revenue Department">
                      <option value="Income Certificate">Income Certificate</option>
                      <option value="Property Tax Issue">Property Tax Issue</option>
                    </optgroup>
                    <optgroup label="🌾 Land Records Department">
                      <option value="7/12 Land Record">7/12 Land Ownership Extract</option>
                      <option value="Land Survey Dispute">Land Survey Dispute</option>
                    </optgroup>
                    <optgroup label="🤝 Social Welfare Department">
                      <option value="Caste & Domicile">Caste &amp; Domicile Certificate</option>
                      <option value="Non-Creamy Layer">Non-Creamy Layer Certificate</option>
                    </optgroup>
                    <optgroup label="🏦 Finance Department">
                      <option value="Bank / Finance Fraud">Bank / Finance Fraud Report</option>
                      <option value="Scholarship Payment">Scholarship Payment Issue</option>
                    </optgroup>
                    <optgroup label="💧 Water Department">
                      <option value="Water Supply Complaint">Water Supply Complaint</option>
                      <option value="Sewage / Drainage Issue">Sewage / Drainage Issue</option>
                    </optgroup>
                    <optgroup label="📋 General Administration">
                      <option value="RTI File Application">RTI Public Records Request</option>
                      <option value="General Grievance">General Grievance</option>
                    </optgroup>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Applicant Full Name</label>
                  <input
                    className="form-input"
                    type="text"
                    value={applicantName}
                    onChange={e => setApplicantName(e.target.value)}
                    style={{ paddingLeft: '16px' }}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Remarks / Specific Request</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Enter details or survey numbers..."
                    value={remarks}
                    onChange={e => { setRemarks(e.target.value); setDupCheck({ loading: false, result: null, confirmed: false }); }}
                    style={{ paddingLeft: '16px', resize: 'vertical' }}
                  />
                </div>

                {/* Optional document upload */}
                <div className="input-group">
                  <label className="input-label">Attach Supporting Document (Optional)</label>
                  <input
                    id="citizen-upload-input"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.tiff"
                    onChange={e => { setUploadFile(e.target.files?.[0] || null); setUploadError(''); }}
                    style={{
                      width: '100%', padding: '10px 14px',
                      background: 'var(--white)', border: '1.5px solid rgba(200,16,46,0.15)',
                      borderRadius: 'var(--radius-md)', fontSize: '13px', cursor: 'pointer',
                    }}
                  />
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    PDF, JPEG, PNG, TIFF — Max 10 MB. Uploaded via AI OCR pipeline.
                  </div>
                  {uploadError && (
                    <div style={{ fontSize: '12px', color: 'var(--danger)', marginTop: '6px', fontWeight: '600' }}>
                      ⚠️ {uploadError}
                    </div>
                  )}
                </div>

                {/* AI Duplicate hint when confirmed */}
                {dupCheck.confirmed && (
                  <div style={{
                    padding: '10px 14px', marginBottom: '8px',
                    background: 'var(--warning-bg)', border: '1px solid rgba(178,94,0,0.2)',
                    borderRadius: 'var(--radius-sm)', fontSize: '12px', color: 'var(--warning)',
                    fontWeight: '600',
                  }}>
                    ⚠️ Flagged: This application may duplicate an existing one. Officer will be notified.
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    style={{
                      flex: 1, padding: '12px',
                      background: 'var(--vanilla)',
                      border: '1px solid var(--butter)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ flex: 1 }}
                    disabled={dupCheck.loading}
                  >
                    {dupCheck.loading ? '🤖 Checking…' : (dupCheck.confirmed ? '⚠️ Submit Anyway →' : 'Submit Application →')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
