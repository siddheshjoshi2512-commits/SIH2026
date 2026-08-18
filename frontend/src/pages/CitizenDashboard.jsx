import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';

export default function CitizenDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showModal, setShowModal] = useState(false);
  const [slaProgress, setSlaProgress] = useState(0);

  // Form state for New Application Modal
  const [serviceType, setServiceType] = useState('Income Certificate');
  const [applicantName, setApplicantName] = useState('Aarav Sharma');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    // Animate SLA meter on load
    const timer = setTimeout(() => {
      setSlaProgress(68);
    }, 200);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const handleModalSubmit = (e) => {
    e.preventDefault();
    alert(`Application submitted successfully for ${serviceType}! Application ID: APP-2026-` + Math.floor(1000 + Math.random() * 9000));
    setShowModal(false);
  };

  const applicationsList = [
    {
      id: 'APP-2026-8912',
      service: 'Income Certificate',
      dept: 'Revenue Department',
      appliedDate: '12 Aug 2026',
      slaDaysLeft: 3,
      slaTotalDays: 7,
      progressPct: 68,
      status: 'Under Review',
      badgeClass: 'badge-warning',
      officer: 'Mr. S. K. Kulkarni (Tehsildar)'
    },
    {
      id: 'APP-2026-7410',
      service: '7/12 Land Extract',
      dept: 'Department of Land Records',
      appliedDate: '04 Aug 2026',
      slaDaysLeft: 0,
      slaTotalDays: 5,
      progressPct: 100,
      status: 'Approved & Digitally Signed',
      badgeClass: 'badge-success',
      officer: 'Auto-verified via Digital Locker'
    },
    {
      id: 'RTI-2026-0391',
      service: 'RTI - PWD Road Tender Specs',
      dept: 'Public Works Department',
      appliedDate: '28 Jul 2026',
      slaDaysLeft: 12,
      slaTotalDays: 30,
      progressPct: 40,
      status: 'Information Gathering',
      badgeClass: 'badge-info',
      officer: 'PIO - Ward 14 Office'
    }
  ];

  return (
    <div className="dashboard-layout animate-fade-in">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="main-content">
        <Header onNewApplication={() => setShowModal(true)} />

        <main className="content-body">
          {/* Top Banner */}
          <div style={{
            background: 'linear-gradient(135deg, var(--imperial-dark) 0%, var(--imperial-red) 100%)',
            borderRadius: 'var(--radius-lg)', padding: '28px 32px', color: '#ffffff',
            marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            boxShadow: 'var(--shadow-warm)'
          }}>
            <div>
              <span style={{
                background: 'var(--butter)', color: 'var(--imperial-dark)', fontSize: '11px',
                fontWeight: '800', padding: '4px 10px', borderRadius: '50px', textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Aadhaar Verified Citizen
              </span>
              <h2 style={{ fontSize: '28px', marginTop: '8px', color: '#ffffff' }}>Welcome, Aarav Sharma</h2>
              <p style={{ fontSize: '14px', opacity: 0.85, marginTop: '4px' }}>
                You have <strong>1 application nearing SLA deadline</strong> and 1 approved document ready for download.
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              style={{
                padding: '12px 22px', background: 'var(--butter)', color: 'var(--imperial-dark)',
                border: 'none', borderRadius: 'var(--radius-md)', fontWeight: '700', fontSize: '14px',
                cursor: 'pointer', boxShadow: 'var(--shadow-md)'
              }}
            >
              Apply New Service +
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-title">Active Applications</span>
                <span className="metric-icon">📄</span>
              </div>
              <div className="metric-value">3</div>
              <div className="metric-sub">2 Pending · 1 Approved</div>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-title">Avg. SLA Resolution</span>
                <span className="metric-icon">⏱️</span>
              </div>
              <div className="metric-value">4.2 Days</div>
              <div className="metric-sub">Guaranteed by Maharashtra RTS Act</div>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-title">RTI Requests</span>
                <span className="metric-icon">📜</span>
              </div>
              <div className="metric-value">1</div>
              <div className="metric-sub">12 Days remaining for response</div>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-title">Audit Trail Integrity</span>
                <span className="metric-icon">🔒</span>
              </div>
              <div className="metric-value" style={{ fontSize: '22px', color: 'var(--success)' }}>100% Verified</div>
              <div className="metric-sub">Tamper-evident blockchain logs</div>
            </div>
          </div>

          {/* Applications SLA Track & List */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '28px', border: '1px solid rgba(200,16,46,0.08)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontSize: '20px', color: 'var(--text-dark)' }}>Live Applications &amp; SLA Progress</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Real-time status tracking directly synced with department desks.</p>
              </div>
              <button
                onClick={() => setActiveTab('applications')}
                style={{ background: 'transparent', border: 'none', color: 'var(--imperial-red)', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
              >
                View All Files →
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {applicationsList.map((app) => (
                <div key={app.id} style={{
                  padding: '20px', borderRadius: 'var(--radius-md)', background: 'var(--cream)',
                  border: '1px solid var(--butter)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--imperial-dark)' }}>{app.id}</span>
                        <span className={`badge ${app.badgeClass}`}>{app.status}</span>
                      </div>
                      <h4 style={{ fontSize: '16px', fontWeight: '700', marginTop: '4px', color: 'var(--text-dark)' }}>{app.service}</h4>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {app.dept} · Desk: {app.officer}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Applied: {app.appliedDate}</div>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: app.slaDaysLeft <= 3 && app.slaDaysLeft > 0 ? 'var(--warning)' : 'var(--text-dark)', marginTop: '2px' }}>
                        {app.slaDaysLeft > 0 ? `⏱️ ${app.slaDaysLeft} Days Remaining (SLA)` : '✅ Completed within SLA'}
                      </div>
                    </div>
                  </div>

                  {/* Progress Meter */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      <span>Resolution Progress</span>
                      <span>{app.progressPct}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${app.progressPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* New Application Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(26,10,15,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="animate-fade-in" style={{
            background: 'var(--cream)', width: '520px', borderRadius: 'var(--radius-lg)',
            padding: '32px', border: '1px solid var(--butter)', boxShadow: 'var(--shadow-warm)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '22px', color: 'var(--text-dark)' }}>Submit New Application</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}
              >
                ✖
              </button>
            </div>

            <form onSubmit={handleModalSubmit}>
              <div className="input-group">
                <label className="input-label">Select Government Service</label>
                <select
                  className="form-select"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  style={{ paddingLeft: '16px' }}
                >
                  <option value="Income Certificate">Income Certificate (Revenue Dept)</option>
                  <option value="7/12 Land Record">7/12 Land Ownership Extract</option>
                  <option value="Caste & Domicile">Caste &amp; Domicile Certificate</option>
                  <option value="Non-Creamy Layer">Non-Creamy Layer Certificate</option>
                  <option value="RTI File Application">RTI Public Records Request</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Applicant Full Name</label>
                <input
                  className="form-input"
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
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
                  onChange={(e) => setRemarks(e.target.value)}
                  style={{ paddingLeft: '16px', resize: 'vertical' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1, padding: '12px', background: 'var(--vanilla)',
                    border: '1px solid var(--butter)', borderRadius: 'var(--radius-md)',
                    fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Submit File →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
