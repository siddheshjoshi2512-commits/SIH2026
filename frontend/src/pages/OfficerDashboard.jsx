import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Officer Sidebar (inline, reuses CSS variables) ──────────────────────────
function OfficerSidebar({ activeTab, setActiveTab }) {
  const navigate = useNavigate();

  const navItems = [
    { id: 'queue',    label: 'Document Queue',   icon: '📋' },
    { id: 'upload',   label: 'Upload Document',  icon: '📤' },
    { id: 'reviewed', label: 'Reviewed Files',   icon: '✅' },
    { id: 'grouped',  label: 'Grouped Queries',  icon: '🧠' },
    { id: 'chatbot',  label: 'AI Risk Chatbot',  icon: '💬' },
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

import anime from 'animejs/lib/anime.es.js';

// ── Urgency Disc Graph ──────────────────────────────────────────────────────
function UrgencyDisc({ score }) {
  // Score is 0.0–1.0 from backend; display as percentage out of 100
  const pct = Math.round(score * 100);
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - score * circumference;
  
  let color = 'var(--success)';
  if (score >= 0.7) color = 'var(--danger)';
  else if (score >= 0.4) color = 'var(--warning)';

  return (
    <div style={{ position: 'relative', width: '54px', height: '54px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="54" height="54" style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx="27" cy="27" r={radius}
          stroke="rgba(0,0,0,0.06)" strokeWidth="5" fill="none"
        />
        <circle
          cx="27" cy="27" r={radius}
          stroke={color} strokeWidth="5" fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
        />
      </svg>
      <div style={{ position: 'absolute', fontSize: '13px', fontWeight: '800', color: 'var(--text-dark)' }}>
        {pct}%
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

  // Chatbot state
  const [chatbotInput, setChatbotInput] = useState('');
  const [chatbotResult, setChatbotResult] = useState(null);
  const [chatbotLoading, setChatbotLoading] = useState(false);
  const [chatbotError, setChatbotError] = useState('');

  // Grouped queries state
  const [groupedClusters, setGroupedClusters] = useState([]);
  const [groupedLoading, setGroupedLoading] = useState(false);
  const [groupedError, setGroupedError] = useState('');
  const [expandedCluster, setExpandedCluster] = useState(null);

  // Upload state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState('');

  // Status update
  const [updatingId, setUpdatingId] = useState(null);

  const officerName = localStorage.getItem('full_name') || 'Officer';

  // Scroll to AI result animation
  const handleScrollToAI = (docId) => {
    const el = document.getElementById(`ocr-${docId}`);
    if (el) {
      anime({
        targets: document.querySelector('.main-content'),
        scrollTop: el.offsetTop - 100,
        duration: 800,
        easing: 'easeInOutQuad'
      });
      anime({
        targets: el,
        backgroundColor: ['rgba(200,16,46,0.1)', '#ffffff'],
        boxShadow: ['0 0 15px rgba(200,16,46,0.3)', '0 2px 8px rgba(0,0,0,0.04)'],
        duration: 2000,
        easing: 'easeOutExpo'
      });
    }
  };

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
        
        // Stagger entrance animation for queue items
        setTimeout(() => {
          anime({
            targets: '.queue-card-animate',
            translateY: [20, 0],
            opacity: [0, 1],
            delay: anime.stagger(100),
            easing: 'easeOutExpo',
            duration: 800
          });
        }, 100);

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
    if (activeTab === 'grouped') {
      fetchGroupedQueries();
    }
  }, [activeTab]);

  // Fetch grouped/clustered queries for officer view
  const fetchGroupedQueries = async () => {
    setGroupedLoading(true);
    setGroupedError('');
    const token = localStorage.getItem('token');
    if (!token) { setGroupedError('Not authenticated.'); setGroupedLoading(false); return; }
    try {
      const res = await fetch('/api/ai/grouped-queries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGroupedClusters(data);
      } else if (res.status === 403) {
        setGroupedError('Officer access required.');
      } else {
        setGroupedError('Failed to load grouped queries.');
      }
    } catch {
      setGroupedError('Network error — is the backend running?');
    } finally {
      setGroupedLoading(false);
    }
  };

  // Chatbot submit
  const handleChatbotSubmit = async (e) => {
    e.preventDefault();
    if (!chatbotInput.trim()) return;
    
    setChatbotLoading(true);
    setChatbotError('');
    setChatbotResult(null);
    
    const token = localStorage.getItem('token');
    if (!token) {
      setChatbotError('Not authenticated.');
      setChatbotLoading(false);
      return;
    }
    
    try {
      const res = await fetch('/api/ai/chatbot/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: chatbotInput }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatbotResult(data);
      } else {
        const err = await res.json().catch(() => ({}));
        setChatbotError(err.detail || 'Analysis failed.');
      }
    } catch {
      setChatbotError('Network error — is the backend running?');
    } finally {
      setChatbotLoading(false);
    }
  };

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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {filtered.map(doc => {
            const badge = STATUS_BADGE[doc.status] || { cls: 'badge-info', label: doc.status };
            return (
              <div
                key={doc.id}
                className="queue-card-animate"
                style={{
                  opacity: 0,
                  padding: '24px', borderRadius: 'var(--radius-lg)',
                  background: 'var(--cream)', border: '1px solid var(--butter)',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
                }}
              >
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--imperial-dark)', letterSpacing: '0.5px' }}>
                        {doc.tracking_id}
                      </span>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '700', marginTop: '6px', color: 'var(--text-dark)' }}>
                      {doc.filename}
                    </div>
                    {(doc.subject || doc.service_type) && (
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ padding: '2px 8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', fontWeight: '600' }}>
                          {doc.service_type || 'General'}
                        </span>
                        {doc.subject}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    {doc.sender_name && <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>From: <strong style={{ color: 'var(--text-dark)' }}>{doc.sender_name}</strong></div>}
                    
                    {doc.extracted_text && (
                      <button 
                        onClick={() => handleScrollToAI(doc.id)}
                        style={{
                          background: 'var(--imperial-pale)', color: 'var(--imperial-red)', border: '1px solid var(--imperial-soft)',
                          padding: '6px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: '700', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.2s'
                        }}
                      >
                        🔍 Jump to AI Analysis
                      </button>
                    )}
                  </div>
                </div>

                {/* AI Extracted Panel with Disc Graph */}
                {doc.extracted_text && (
                  <div id={`ocr-${doc.id}`} style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, var(--cream) 100%)',
                    border: '1px solid var(--imperial-soft)',
                    borderLeft: '4px solid var(--imperial-red)',
                    padding: '20px 24px',
                    borderRadius: '0 12px 12px 0',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                    marginBottom: '24px',
                    display: 'flex',
                    gap: '28px',
                    alignItems: 'flex-start'
                  }}>
                    {doc.urgency_score != null && (
                      <div style={{ 
                        flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
                        background: '#ffffff', padding: '14px', borderRadius: '12px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)', border: '1px solid rgba(200,16,46,0.1)'
                      }}>
                        <div style={{ 
                          fontSize: '13px', textTransform: 'uppercase', color: 'var(--imperial-dark)', 
                          fontWeight: '800', marginBottom: '12px', letterSpacing: '0.5px' 
                        }}>
                          URGENCY: {Math.round(doc.urgency_score * 100)}%
                        </div>
                        <UrgencyDisc score={doc.urgency_score} />
                      </div>
                    )}
                    
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                        <span style={{ fontSize: '20px' }}>🤖</span>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--imperial-dark)' }}>GovFlow AI Extraction</span>
                        <span style={{ fontSize: '10px', background: 'var(--success-bg)', color: 'var(--success)', padding: '4px 10px', borderRadius: '50px', fontWeight: '800', textTransform: 'uppercase' }}>
                          Verified
                        </span>
                        {doc.legal_deadline && (
                          <span style={{ fontSize: '12px', color: 'var(--danger)', fontWeight: '800', marginLeft: 'auto', background: 'var(--danger-bg)', padding: '4px 12px', borderRadius: '50px' }}>
                            ⏰ Deadline: {new Date(doc.legal_deadline).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      
                      {doc.remarks && (
                        <div style={{ marginBottom: '14px', fontSize: '13px', color: 'var(--text-dark)', padding: '10px 14px', background: 'var(--warning-bg)', borderRadius: '8px', borderLeft: '3px solid var(--warning)' }}>
                          <strong>Citizen Remarks:</strong> {doc.remarks}
                        </div>
                      )}
                      
                      <div style={{ 
                        fontSize: '13px', color: 'var(--text-dark)', lineHeight: '1.7', 
                        fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace', 
                        background: '#ffffff', padding: '16px 20px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.04)',
                        maxHeight: '140px', overflowY: 'auto', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.02)'
                      }}>
                        {doc.extracted_text}
                      </div>
                    </div>
                  </div>
                )}

                {/* Status actions (only for pending docs) */}
                {(doc.status === 'routed' || doc.status === 'processing' || doc.status === 'received') && (
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', borderTop: '1px solid var(--butter)', paddingTop: '16px' }}>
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
          <div id={`upload-result`} style={{
            background: 'linear-gradient(135deg, #ffffff 0%, var(--cream) 100%)',
            border: '1px solid var(--imperial-soft)',
            borderLeft: '5px solid var(--success)',
            padding: '24px',
            borderRadius: '0 12px 12px 0',
            boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
            marginBottom: '30px',
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start'
          }}>
            {uploadResult.urgency_score != null && (
              <div style={{ 
                flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: '#ffffff', padding: '16px', borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)', border: '1px solid rgba(26,122,74,0.15)'
              }}>
                <div style={{ 
                  fontSize: '14px', textTransform: 'uppercase', color: 'var(--success)', 
                  fontWeight: '800', marginBottom: '12px', letterSpacing: '1px' 
                }}>
                  URGENCY: {Math.round(uploadResult.urgency_score * 100)}%
                </div>
                <UrgencyDisc score={uploadResult.urgency_score} />
              </div>
            )}
            
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ fontSize: '24px' }}>✅</span>
                <span style={{ fontWeight: '800', color: 'var(--success)', fontSize: '18px' }}>
                  Document Processed Successfully
                </span>
              </div>
              
              <div style={{ 
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', 
                marginBottom: '20px', fontSize: '14px', background: 'rgba(255,255,255,0.6)', 
                padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.03)'
              }}>
                <div><span style={{color:'var(--text-muted)'}}>Tracking ID:</span> <strong style={{ color: 'var(--imperial-dark)' }}>{uploadResult.tracking_id}</strong></div>
                <div><span style={{color:'var(--text-muted)'}}>Status:</span> <span className="badge badge-info" style={{fontSize:'12px'}}>{uploadResult.status}</span></div>
                {uploadResult.subject && <div style={{ gridColumn: 'span 2' }}><span style={{color:'var(--text-muted)'}}>Extracted Subject:</span> <strong>{uploadResult.subject}</strong></div>}
              </div>

              {uploadResult.extracted_text && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span style={{ fontSize: '18px' }}>🤖</span>
                    <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--imperial-dark)' }}>AI Text Extraction</span>
                    {uploadResult.legal_deadline && (
                      <span style={{ fontSize: '12px', color: 'var(--danger)', fontWeight: '800', marginLeft: 'auto', background: 'var(--danger-bg)', padding: '4px 10px', borderRadius: '50px' }}>
                        ⏰ Deadline: {new Date(uploadResult.legal_deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div style={{ 
                    fontSize: '13px', color: 'var(--text-dark)', lineHeight: '1.7', 
                    fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace', 
                    background: '#ffffff', padding: '16px 20px', borderRadius: '8px', border: '1px solid var(--success-bg)',
                    maxHeight: '150px', overflowY: 'auto', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                  }}>
                    {uploadResult.extracted_text}
                  </div>
                </div>
              )}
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

  // ── Grouped Queries Tab ────────────────────────────────────────────────────
  const renderGroupedQueries = () => (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
          <h3 style={{ fontSize: '20px', color: 'var(--text-dark)' }}>🧠 AI Grouped Queries</h3>
          <span style={{
            fontSize: '11px', background: 'var(--imperial-soft)', color: 'var(--imperial-dark)',
            padding: '3px 10px', borderRadius: '50px', fontWeight: '700', letterSpacing: '0.5px',
          }}>TF-IDF · DBSCAN</span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          All pending citizen applications automatically clustered by AI. Handle similar queries in bulk.
        </p>
      </div>

      {groupedLoading && (
        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>🤖</div>
          <p>AI is clustering queries…</p>
        </div>
      )}

      {groupedError && (
        <div style={{
          padding: '16px', background: 'var(--danger-bg)', border: '1px solid var(--imperial-soft)',
          borderRadius: 'var(--radius-md)', color: 'var(--danger)', fontSize: '14px', marginBottom: '20px',
        }}>
          ⚠️ {groupedError}
        </div>
      )}

      {!groupedLoading && !groupedError && groupedClusters.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '56px 24px', color: 'var(--text-muted)',
          border: '2px dashed var(--butter)', borderRadius: 'var(--radius-md)',
        }}>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>📭</div>
          <p style={{ fontWeight: '600', marginBottom: '4px' }}>No pending queries to cluster</p>
          <p style={{ fontSize: '13px' }}>All documents are completed or rejected.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {groupedClusters.map((cluster) => {
          const isExpanded = expandedCluster === cluster.cluster_id;
          const hasDuplicate = cluster.citizens.some(c => c.is_flagged_duplicate);
          return (
            <div
              key={cluster.cluster_id}
              style={{
                borderRadius: 'var(--radius-lg)',
                background: 'var(--cream)',
                border: `1px solid ${hasDuplicate ? 'rgba(178,94,0,0.35)' : 'var(--butter)'}`,
                boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                overflow: 'hidden',
                transition: 'box-shadow 0.2s',
              }}
            >
              {/* Cluster Header */}
              <div
                onClick={() => setExpandedCluster(isExpanded ? null : cluster.cluster_id)}
                style={{
                  padding: '20px 24px', cursor: 'pointer',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: isExpanded
                    ? 'linear-gradient(135deg, var(--imperial-pale) 0%, var(--cream) 100%)'
                    : 'var(--cream)',
                  borderBottom: isExpanded ? '1px solid var(--butter)' : 'none',
                  transition: 'background 0.2s',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    {/* Count badge */}
                    <span style={{
                      background: 'var(--imperial-red)', color: '#fff',
                      fontSize: '12px', fontWeight: '800',
                      padding: '3px 10px', borderRadius: '50px',
                      minWidth: '28px', textAlign: 'center',
                    }}>
                      {cluster.count} citizen{cluster.count !== 1 ? 's' : ''}
                    </span>
                    {/* Service type badge */}
                    <span style={{
                      background: 'var(--info-bg)', color: 'var(--info)',
                      fontSize: '11px', fontWeight: '700',
                      padding: '3px 10px', borderRadius: '50px',
                    }}>
                      {cluster.service_type}
                    </span>
                    {/* Duplicate flag badge */}
                    {hasDuplicate && (
                      <span style={{
                        background: 'var(--warning-bg)', color: 'var(--warning)',
                        fontSize: '11px', fontWeight: '700',
                        padding: '3px 10px', borderRadius: '50px',
                      }}>
                        ⚠️ Contains Duplicate
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-dark)', marginBottom: '4px' }}>
                    {cluster.representative_text
                      ? cluster.representative_text.charAt(0).toUpperCase() + cluster.representative_text.slice(1, 120)
                      : 'General Application'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Cluster #{cluster.cluster_id} · AI grouped {cluster.count} similar request{cluster.count !== 1 ? 's' : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0, marginLeft: '16px' }}>
                  <button
                    onClick={e => { e.stopPropagation(); alert(`Batch action logged for Cluster #${cluster.cluster_id} (${cluster.count} items)`); }}
                    style={{
                      padding: '7px 16px',
                      background: 'var(--imperial-red)', color: '#ffffff',
                      border: 'none', borderRadius: 'var(--radius-sm)',
                      fontSize: '12px', fontWeight: '700', cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Handle as Batch
                  </button>
                  <span style={{ fontSize: '16px', color: 'var(--text-muted)', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                    ▼
                  </span>
                </div>
              </div>

              {/* Expanded Citizen List */}
              {isExpanded && (
                <div style={{ padding: '0 24px 20px' }}>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', padding: '16px 0 10px' }}>
                    Citizens in this cluster
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {cluster.citizens.map((citizen, idx) => (
                      <div
                        key={citizen.tracking_id}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: '14px',
                          padding: '14px 16px',
                          background: citizen.is_flagged_duplicate ? 'rgba(255,243,224,0.8)' : 'var(--white)',
                          borderRadius: 'var(--radius-md)',
                          border: citizen.is_flagged_duplicate
                            ? '1px solid rgba(178,94,0,0.25)'
                            : '1px solid rgba(200,16,46,0.06)',
                        }}
                      >
                        {/* Avatar */}
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%',
                          background: 'var(--imperial-pale)', border: '2px solid var(--imperial-soft)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '14px', fontWeight: '800', color: 'var(--imperial-dark)',
                          flexShrink: 0,
                        }}>
                          {citizen.name.charAt(0).toUpperCase()}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-dark)' }}>
                              {citizen.name}
                            </span>
                            <span style={{ fontSize: '12px', color: 'var(--imperial-red)', fontWeight: '700', fontFamily: 'monospace' }}>
                              {citizen.tracking_id}
                            </span>
                            {citizen.is_flagged_duplicate && (
                              <span style={{
                                fontSize: '10px', background: 'var(--warning-bg)', color: 'var(--warning)',
                                padding: '2px 8px', borderRadius: '50px', fontWeight: '700',
                              }}>
                                ⚠️ Flagged Duplicate
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                            Submitted: {citizen.submitted_date}
                            {citizen.remarks && (
                              <span> · Remarks: <em>"{citizen.remarks.slice(0, 60)}{citizen.remarks.length > 60 ? '…' : ''}"</em></span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{
                    marginTop: '14px', padding: '12px 14px',
                    background: 'var(--imperial-pale)', borderRadius: 'var(--radius-sm)',
                    fontSize: '12px', color: 'var(--imperial-dark)',
                    display: 'flex', alignItems: 'center', gap: '8px',
                  }}>
                    <span>💡</span>
                    <span>
                      <strong>{cluster.count} citizens</strong> submitted semantically similar requests.
                      Resolving one may resolve all — use "Handle as Batch" to acknowledge.
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ── Chatbot Tab ────────────────────────────────────────────────────────────
  const renderChatbot = () => (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '20px', color: 'var(--text-dark)' }}>💬 AI Risk Chatbot</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
          Paste complaint text to analyze structural threat level and determine triage protocols.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <form onSubmit={handleChatbotSubmit} style={{
          background: 'var(--cream)', padding: '24px', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--butter)'
        }}>
          <textarea
            value={chatbotInput}
            onChange={(e) => setChatbotInput(e.target.value)}
            placeholder="📝 Paste complaint details here..."
            rows="5"
            style={{
              width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(0,0,0,0.1)', fontSize: '14px', fontFamily: 'inherit',
              resize: 'vertical', marginBottom: '16px'
            }}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={chatbotLoading || !chatbotInput.trim()}
            style={{ opacity: (chatbotLoading || !chatbotInput.trim()) ? 0.65 : 1, width: 'auto' }}
          >
            {chatbotLoading ? '⏳ Analyzing...' : '🔍 Analyze Risk'}
          </button>
        </form>

        {chatbotError && (
          <div style={{
            padding: '16px', background: 'var(--danger-bg)', border: '1px solid var(--imperial-soft)',
            borderRadius: 'var(--radius-md)', color: 'var(--danger)', fontSize: '14px'
          }}>
            ⚠️ {chatbotError}
          </div>
        )}

        {chatbotResult && (
          <div style={{
            background: '#ffffff', border: '1px solid var(--butter)', borderRadius: 'var(--radius-lg)',
            overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, var(--imperial-dark) 0%, var(--imperial-red) 100%)',
              padding: '20px 24px', color: '#fff'
            }}>
              <div style={{ fontSize: '11px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '800', marginBottom: '4px' }}>
                Classification Result
              </div>
              <div style={{ fontSize: '24px', fontWeight: '800' }}>
                [{chatbotResult.prediction}] RISK IDENTIFIED
              </div>
            </div>
            
            <div style={{ padding: '24px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px' }}>
                Confidence Metrics Breakdown
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {['HIGH', 'MEDIUM', 'LOW'].map(level => {
                  const prob = chatbotResult.probabilities[level] || 0;
                  const isMatch = chatbotResult.prediction === level;
                  let colorClass = level === 'HIGH' ? 'var(--danger)' : level === 'MEDIUM' ? 'var(--warning)' : 'var(--success)';
                  let bgClass = level === 'HIGH' ? 'var(--danger-bg)' : level === 'MEDIUM' ? 'var(--warning-bg)' : 'var(--success-bg)';
                  
                  return (
                    <div key={level} style={{
                      background: isMatch ? bgClass : 'var(--cream)',
                      border: `1px solid ${isMatch ? colorClass : 'var(--butter)'}`,
                      padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center',
                      transition: 'all 0.2s'
                    }}>
                      <div style={{ fontSize: '12px', fontWeight: '800', color: isMatch ? colorClass : 'var(--text-muted)', marginBottom: '8px' }}>
                        {level}
                      </div>
                      <div style={{ fontSize: '22px', fontWeight: '800', color: isMatch ? colorClass : 'var(--text-dark)' }}>
                        {(prob * 100).toFixed(1)}%
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div style={{ borderTop: '1px solid var(--butter)', paddingTop: '20px' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
                  Triage Protocol
                </div>
                <div style={{
                  padding: '16px', background: 'var(--info-bg)', borderRadius: 'var(--radius-md)',
                  borderLeft: '4px solid var(--info)', fontSize: '14px', fontWeight: '600', color: 'var(--text-dark)', lineHeight: '1.5'
                }}>
                  {chatbotResult.protocol}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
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
            {activeTab === 'grouped' && renderGroupedQueries()}
            {activeTab === 'chatbot' && renderChatbot()}
            {activeTab === 'help' && renderHelp()}
          </div>
        </main>
      </div>
    </div>
  );
}
