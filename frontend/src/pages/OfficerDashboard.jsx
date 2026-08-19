import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Officer Sidebar (inline, reuses CSS variables) ──────────────────────────
function OfficerSidebar({ activeTab, setActiveTab }) {
  const navigate = useNavigate();

  const navItems = [
    { id: 'queue',    label: 'Document Queue',   icon: '📋' },
    { id: 'upload',   label: 'Upload Document',  icon: '📤' },
    { id: 'reviewed', label: 'Reviewed Files',   icon: '✅' },
    { id: 'help',     label: 'Help & Support',   icon: '❓' },
  ];

  const officerName = localStorage.getItem('full_name') || 'Officer';
  const officerEmail = localStorage.getItem('email') || '';

  return (
    <div style={{
      width: 'var(--sidebar-w)',
      flexShrink: 0,
      background: 'linear-gradient(180deg, #1A0A0F 0%, var(--imperial-dark) 55%, var(--imperial-red) 100%)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      zIndex: 100,
      color: '#ffffff',
    }}>
      {/* Brand */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '38px', height: '38px', background: 'var(--butter)',
          borderRadius: '10px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '20px', color: 'var(--imperial-dark)',
        }}>
          ⚖️
        </div>
        <div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '20px', fontWeight: '700' }}>GovFlow</div>
          <div style={{ fontSize: '10px', opacity: 0.7 }}>Officer Command Centre</div>
        </div>
      </div>

      {/* Officer Profile Card */}
      <div style={{
        margin: '16px 16px 8px', padding: '12px 14px',
        background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '12px',
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%', background: 'var(--butter)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
        }}>
          🛡️
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: '700' }}>{officerName}</div>
          {officerEmail && <div style={{ fontSize: '10px', opacity: 0.7 }}>{officerEmail}</div>}
        </div>
      </div>

      {/* Nav Menu */}
      <div style={{ marginTop: '16px', flex: 1, padding: '0 12px', overflowY: 'auto' }}>
        <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', opacity: 0.5, padding: '4px 12px', marginBottom: '8px' }}>
          Officer Navigation
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                padding: '11px 14px', borderRadius: 'var(--radius-sm)', border: 'none',
                background: isActive ? 'rgba(255,255,255,0.18)' : 'transparent',
                color: '#ffffff', fontSize: '13px', fontWeight: isActive ? '700' : '500',
                cursor: 'pointer', marginBottom: '4px', transition: 'all 0.15s ease',
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('full_name');
            localStorage.removeItem('email');
            localStorage.removeItem('role');
            navigate('/login/officer');
          }}
          style={{
            width: '100%', padding: '9px', background: 'rgba(0,0,0,0.25)',
            border: '1px solid rgba(255,255,255,0.15)', borderRadius: 'var(--radius-sm)',
            color: '#ffffff', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          }}
        >
          🚪 Sign Out
        </button>
      </div>
    </div>
  );
}

// ── Status Badge ────────────────────────────────────────────────────────────
const STATUS_BADGE = {
  processing:  { cls: 'badge-warning',  label: '⏳ Processing' },
  routed:      { cls: 'badge-info',     label: '📨 Routed' },
  completed:   { cls: 'badge-success',  label: '✅ Completed' },
  rejected:    { cls: 'badge-danger',   label: '❌ Rejected' },
  received:    { cls: 'badge-info',     label: '📥 Received' },
};

// ── Main Officer Dashboard ──────────────────────────────────────────────────
export default function OfficerDashboard() {
  const [activeTab, setActiveTab] = useState('queue');
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [queueError, setQueueError] = useState('');

  // Upload state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState('');

  // Status update
  const [updatingId, setUpdatingId] = useState(null);

  const officerName = localStorage.getItem('full_name') || 'Officer';

  // Fetch officer's document queue from backend
  const fetchQueue = async () => {
    setLoading(true);
    setQueueError('');
    const token = localStorage.getItem('token');
    if (!token) {
      setQueueError('Not authenticated. Please log in again.');
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/officers/my-queue', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDocs(data);
      } else if (res.status === 401) {
        setQueueError('Session expired. Please log in again.');
      } else {
        setQueueError('Failed to load document queue.');
      }
    } catch {
      setQueueError('Network error — is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'queue' || activeTab === 'reviewed') {
      fetchQueue();
    }
  }, [activeTab]);

  // Update a document's status
  const handleStatusUpdate = async (docId, newStatus) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setUpdatingId(docId);
    try {
      const res = await fetch(`/api/officers/${docId}/status?status=${newStatus}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchQueue();
      } else {
        alert('Failed to update status.');
      }
    } catch {
      alert('Network error updating status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Upload a document
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError('Please select a file to upload.');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
      setUploadError('Not authenticated. Please log in again.');
      return;
    }
    setUploading(true);
    setUploadError('');
    setUploadResult(null);
    const formData = new FormData();
    formData.append('file', uploadFile);
    try {
      const res = await fetch('/api/intake/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setUploadResult(data);
        setUploadFile(null);
        // Reset file input
        document.getElementById('officer-file-input').value = '';
      } else {
        const err = await res.json().catch(() => ({}));
        setUploadError(err.detail || 'Upload failed. Please try again.');
      }
    } catch {
      setUploadError('Network error — is the backend running?');
    } finally {
      setUploading(false);
    }
  };

  // ── Queue Tab ──────────────────────────────────────────────────────────────
  const renderQueue = () => {
    const filtered = activeTab === 'reviewed'
      ? docs.filter(d => d.status === 'completed' || d.status === 'rejected')
      : docs.filter(d => d.status !== 'completed' && d.status !== 'rejected');

    return (
      <div>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '20px', color: 'var(--text-dark)' }}>
            {activeTab === 'reviewed' ? 'Reviewed Files' : 'Document Queue'}
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {activeTab === 'reviewed'
              ? 'Documents you have completed or rejected.'
              : 'Documents routed to you for review and processing.'}
          </p>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '28px', marginBottom: '12px' }}>⏳</div>
            <p>Loading documents…</p>
          </div>
        )}

        {queueError && (
          <div style={{
            padding: '16px', background: 'var(--danger-bg)', border: '1px solid var(--imperial-soft)',
            borderRadius: 'var(--radius-md)', color: 'var(--danger)', fontSize: '14px', marginBottom: '20px',
          }}>
            ⚠️ {queueError}
          </div>
        )}

        {!loading && !queueError && filtered.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '56px 24px', color: 'var(--text-muted)',
            border: '2px dashed var(--butter)', borderRadius: 'var(--radius-md)',
          }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>📭</div>
            <p style={{ fontWeight: '600', marginBottom: '4px' }}>
              {activeTab === 'reviewed' ? 'No reviewed files yet' : 'Queue is empty'}
            </p>
            <p style={{ fontSize: '13px' }}>
              {activeTab === 'reviewed' ? 'Files you approve or reject will appear here.' : 'No pending documents assigned to you right now.'}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {filtered.map(doc => {
            const badge = STATUS_BADGE[doc.status] || { cls: 'badge-info', label: doc.status };
            return (
              <div
                key={doc.id}
                style={{
                  padding: '20px', borderRadius: 'var(--radius-md)',
                  background: 'var(--cream)', border: '1px solid var(--butter)',
                }}
              >
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--imperial-dark)' }}>
                        {doc.tracking_id}
                      </span>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: '700', marginTop: '4px', color: 'var(--text-dark)' }}>
                      {doc.filename}
                    </div>
                    {doc.subject && (
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Subject: {doc.subject}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--text-muted)' }}>
                    {doc.sender_name && <div>From: {doc.sender_name}</div>}
                    {doc.urgency_score != null && (
                      <div style={{
                        marginTop: '4px', fontWeight: '700',
                        color: doc.urgency_score >= 7 ? 'var(--danger)' : doc.urgency_score >= 4 ? 'var(--warning)' : 'var(--success)',
                      }}>
                        Urgency: {doc.urgency_score.toFixed(1)} / 10
                      </div>
                    )}
                  </div>
                </div>

                {/* AI extracted text preview */}
                {doc.extracted_text && (
                  <div style={{
                    padding: '10px 14px', background: 'var(--info-bg)', borderRadius: 'var(--radius-sm)',
                    fontSize: '12px', color: 'var(--info)', marginBottom: '14px',
                    maxHeight: '72px', overflow: 'hidden', lineHeight: '1.5',
                  }}>
                    <strong>AI Extract:</strong> {doc.extracted_text.slice(0, 200)}{doc.extracted_text.length > 200 ? '…' : ''}
                  </div>
                )}

                {/* Status actions (only for pending docs) */}
                {(doc.status === 'routed' || doc.status === 'processing' || doc.status === 'received') && (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleStatusUpdate(doc.id, 'completed')}
                      disabled={updatingId === doc.id}
                      style={{
                        padding: '8px 16px', background: 'var(--success)', color: '#ffffff',
                        border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '12px',
                        fontWeight: '700', cursor: 'pointer', opacity: updatingId === doc.id ? 0.6 : 1,
                      }}
                    >
                      ✅ Mark Completed
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(doc.id, 'rejected')}
                      disabled={updatingId === doc.id}
                      style={{
                        padding: '8px 16px', background: 'var(--danger)', color: '#ffffff',
                        border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '12px',
                        fontWeight: '700', cursor: 'pointer', opacity: updatingId === doc.id ? 0.6 : 1,
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ── Upload Tab ─────────────────────────────────────────────────────────────
  const renderUpload = () => (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h3 style={{ fontSize: '20px', color: 'var(--text-dark)' }}>Upload Document</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
          Upload a government document for AI-powered OCR extraction, urgency scoring, and routing.
        </p>
      </div>

      {/* Info banner */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 18px',
        background: 'var(--info-bg)', border: '1px solid rgba(10,82,150,0.2)',
        borderRadius: 'var(--radius-md)', marginBottom: '28px',
      }}>
        <span style={{ fontSize: '20px' }}>⚡</span>
        <div style={{ fontSize: '13px', color: 'var(--info)', lineHeight: '1.55' }}>
          <strong>AI Processing:</strong> Uploaded documents are automatically processed using EasyOCR and Gemini for text extraction, subject classification, urgency scoring, and deadline detection.
        </div>
      </div>

      <form onSubmit={handleUpload}>
        {/* Drop zone */}
        <div
          style={{
            border: '2px dashed rgba(200,16,46,0.30)',
            borderRadius: 'var(--radius-lg)',
            padding: '40px 24px',
            textAlign: 'center',
            background: uploadFile ? 'var(--imperial-pale)' : 'var(--cream)',
            marginBottom: '24px',
            transition: 'background 0.2s',
          }}
        >
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📂</div>
          <p style={{ fontWeight: '700', color: 'var(--text-dark)', marginBottom: '8px' }}>
            {uploadFile ? `Selected: ${uploadFile.name}` : 'Select a document to upload'}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Supported: PDF, JPEG, PNG, TIFF — Max 10 MB
          </p>
          <label
            htmlFor="officer-file-input"
            style={{
              display: 'inline-block', padding: '10px 24px',
              background: 'var(--imperial-red)', color: '#ffffff',
              borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: '700',
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(200,16,46,0.2)',
            }}
          >
            Browse Files
          </label>
          <input
            id="officer-file-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.tiff,.tif"
            onChange={e => { setUploadFile(e.target.files[0] || null); setUploadError(''); setUploadResult(null); }}
            style={{ display: 'none' }}
          />
        </div>

        {uploadError && (
          <div style={{
            padding: '12px 16px', background: 'var(--danger-bg)', border: '1px solid var(--imperial-soft)',
            borderRadius: 'var(--radius-sm)', color: 'var(--danger)', fontSize: '13px', marginBottom: '16px',
          }}>
            ⚠️ {uploadError}
          </div>
        )}

        {uploadResult && (
          <div style={{
            padding: '16px 20px', background: 'var(--success-bg)', border: '1px solid rgba(26,122,74,0.25)',
            borderRadius: 'var(--radius-md)', marginBottom: '20px',
          }}>
            <div style={{ fontWeight: '700', color: 'var(--success)', marginBottom: '8px' }}>
              ✅ Document uploaded and processed successfully!
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-dark)' }}>
              <div><strong>Tracking ID:</strong> {uploadResult.tracking_id}</div>
              {uploadResult.subject && <div><strong>Subject:</strong> {uploadResult.subject}</div>}
              {uploadResult.urgency_score != null && <div><strong>Urgency Score:</strong> {uploadResult.urgency_score.toFixed(1)} / 10</div>}
              <div><strong>Status:</strong> {uploadResult.status}</div>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn-primary"
          disabled={uploading || !uploadFile}
          style={{ opacity: uploading || !uploadFile ? 0.65 : 1 }}
        >
          {uploading ? '⏳ Processing…' : '📤 Upload & Process Document →'}
        </button>
      </form>
    </div>
  );

  // ── Help Tab ───────────────────────────────────────────────────────────────
  const renderHelp = () => (
    <div>
      <h3 style={{ fontSize: '20px', color: 'var(--text-dark)', marginBottom: '20px' }}>Help & Support</h3>
      {[
        ['How do I process a document?', 'Go to Document Queue → select a document → click "Mark Completed" or "Reject" after review.'],
        ['Why is my queue empty?', 'Documents are routed to you after upload and AI processing. Check back after uploading a file.'],
        ['What does the urgency score mean?', 'AI assigns 0–10 urgency based on statutory deadlines. Scores ≥ 7 require priority action.'],
        ['How do I upload a document?', 'Click "Upload Document" in the sidebar, choose a file (PDF/image), and submit. AI will extract and route it automatically.'],
      ].map(([q, a]) => (
        <div key={q} style={{
          padding: '18px 20px', background: 'var(--white)', border: '1px solid var(--butter)',
          borderRadius: 'var(--radius-md)', marginBottom: '12px',
        }}>
          <div style={{ fontWeight: '700', color: 'var(--imperial-dark)', marginBottom: '6px', fontSize: '14px' }}>❓ {q}</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{a}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="dashboard-layout animate-fade-in">
      <OfficerSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="main-content">
        {/* Officer Header */}
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--imperial-dark)' }}>
              🛡️ Officer Command Centre
            </span>
            <span style={{
              fontSize: '11px', background: 'var(--imperial-soft)', color: 'var(--imperial-dark)',
              padding: '3px 10px', borderRadius: '50px', fontWeight: '700', letterSpacing: '0.5px',
            }}>
              Tier-3 Security
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px',
              fontWeight: '600', color: 'var(--success)', background: 'var(--success-bg)',
              padding: '5px 12px', borderRadius: '50px',
            }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
              Audit Trail Active
            </div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>
              Welcome, {officerName}
            </div>
          </div>
        </header>

        <main className="content-body">
          {/* Welcome Banner */}
          <div style={{
            background: 'linear-gradient(135deg, #1A0A0F 0%, var(--imperial-dark) 60%, var(--imperial-red) 100%)',
            borderRadius: 'var(--radius-lg)', padding: '24px 32px', color: '#ffffff',
            marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            boxShadow: 'var(--shadow-warm)',
          }}>
            <div>
              <span style={{
                background: 'var(--butter)', color: 'var(--imperial-dark)', fontSize: '11px',
                fontWeight: '800', padding: '4px 10px', borderRadius: '50px',
                textTransform: 'uppercase', letterSpacing: '1px',
              }}>
                Government Officer Portal
              </span>
              <h2 style={{ fontSize: '26px', marginTop: '8px', color: '#ffffff' }}>
                Welcome, {officerName}
              </h2>
              <p style={{ fontSize: '14px', opacity: 0.85, marginTop: '4px' }}>
                {docs.length > 0
                  ? `You have ${docs.filter(d => d.status !== 'completed' && d.status !== 'rejected').length} pending document(s) in your queue.`
                  : 'Your document queue is ready. Upload a file or check your assigned documents.'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('upload')}
              style={{
                padding: '12px 22px', background: 'var(--butter)', color: 'var(--imperial-dark)',
                border: 'none', borderRadius: 'var(--radius-md)', fontWeight: '700', fontSize: '14px',
                cursor: 'pointer', boxShadow: 'var(--shadow-md)', whiteSpace: 'nowrap',
              }}
            >
              📤 Upload Document
            </button>
          </div>

          {/* Quick Stats */}
          <div className="metrics-grid" style={{ marginBottom: '32px' }}>
            {[
              { title: 'In Queue', value: docs.filter(d => d.status !== 'completed' && d.status !== 'rejected').length, icon: '📋', sub: 'Pending review' },
              { title: 'Completed', value: docs.filter(d => d.status === 'completed').length, icon: '✅', sub: 'Files processed' },
              { title: 'Rejected', value: docs.filter(d => d.status === 'rejected').length, icon: '❌', sub: 'Files rejected' },
              { title: 'Total Assigned', value: docs.length, icon: '📂', sub: 'All time' },
            ].map(m => (
              <div key={m.title} className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">{m.title}</span>
                  <span className="metric-icon">{m.icon}</span>
                </div>
                <div className="metric-value">{m.value}</div>
                <div className="metric-sub">{m.sub}</div>
              </div>
            ))}
          </div>

          {/* Tab Content */}
          <div style={{
            background: 'var(--white)', borderRadius: 'var(--radius-lg)',
            padding: '28px', border: '1px solid rgba(200,16,46,0.08)',
            boxShadow: 'var(--shadow-sm)',
          }}>
            {(activeTab === 'queue' || activeTab === 'reviewed') && renderQueue()}
            {activeTab === 'upload' && renderUpload()}
            {activeTab === 'help' && renderHelp()}
          </div>
        </main>
      </div>
    </div>
  );
}
