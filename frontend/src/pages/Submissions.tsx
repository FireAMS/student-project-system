import { useState, useEffect } from 'react';
import { getSubmissions, uploadSubmission, getProjects, getUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Submission {
  submissionId: number;
  projectId: string;
  version: number;
  fileUrl: string;
  timeStamp: string;
}

interface Feedback {
  feedbackId: number;
  projectId: string;
  supervisorId: string;
  comment: string;
  createdAt: string;
}

interface Project {
  _id: string;
  projectId: string;
  title: string;
  studentId: string;
  supervisorId: string;
  status: string;
}

interface UserProfile {
  userId: number;
  name: string;
  rollNum: string;
  role: string;
}

interface Props {
  darkMode: boolean;
  initialProjectId?: string | null;
}

export default function Submissions({ darkMode, initialProjectId }: Props) {
  const { user } = useAuth();

  const [uploadProjectId, setUploadProjectId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [searched, setSearched] = useState(false);

  const [comment, setComment] = useState('');
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const [viewingFile, setViewingFile] = useState<string | null>(null);

  const t = {
    bg:      darkMode ? '#0d1420' : '#ffffff',
    border:  darkMode ? '#1a2535' : '#e2e8f0',
    text:    darkMode ? '#ffffff' : '#1a202c',
    subtext: darkMode ? '#4a6080' : '#718096',
    input:   darkMode ? '#080c14' : '#f7fafc',
    hover:   darkMode ? '#0f1825' : '#f7fafc',
  };

  const loadSearchData = async () => {
    const [proj, usr] = await Promise.all([getProjects(), getUsers()]);
    const projects = Array.isArray(proj) ? proj : [];
    const users = Array.isArray(usr) ? usr : [];
    const visible = user?.role === 'supervisor'
      ? projects.filter((p: Project) => p.supervisorId === String(user.userId))
      : projects;
    setAllUsers(users);
    return { visible, users };
  };

  useEffect(() => {
    if (initialProjectId) {
      setSearchQuery(initialProjectId);
      const autoSearch = async () => {
        const { visible } = await loadSearchData();
        const found = visible.find((p: Project) => p.projectId === initialProjectId);
        if (found) {
          setFilteredProjects([found]);
          setSearched(true);
          handleSelectProject(found);
        }
      };
      autoSearch();
    }
  }, [initialProjectId]);

  const handleSearch = async () => {
    setSearched(true);
    const { visible, users } = await loadSearchData();

    if (!searchQuery.trim()) {
      setFilteredProjects(visible);
      return;
    }

    const q = searchQuery.toLowerCase();
    const filtered = visible.filter((p: Project) => {
      if (user?.role === 'student') {
        return p.title?.toLowerCase().includes(q);
      }
      if (p.title?.toLowerCase().includes(q)) return true;
      const student = users.find((u: UserProfile) => String(u.userId) === String(p.studentId));
      if (student?.rollNum?.toLowerCase().includes(q)) return true;
      if (student?.name?.toLowerCase().includes(q)) return true;
      return false;
    });

    setFilteredProjects(filtered);
    setSelectedProject(null);
    setSubmissions([]);
    setFeedbacks([]);
  };

  const handleSelectProject = async (project: Project) => {
    setSelectedProject(project);
    setLoadingDetails(true);
    setViewingFile(null);
    const [subs, feeds] = await Promise.all([
      getSubmissions(project.projectId),
      axios.get(`http://localhost:3000/submissions/feedback/${project.projectId}`)
        .then(r => r.data).catch(() => [])
    ]);
    setSubmissions(Array.isArray(subs) ? subs : []);
    setFeedbacks(Array.isArray(feeds) ? feeds : []);
    setLoadingDetails(false);
  };

  const handleUpload = async () => {
    if (!file || !uploadProjectId) return;
    setUploading(true);
    await uploadSubmission(file, uploadProjectId);
    setUploadSuccess(true);
    setFile(null);
    setUploadProjectId('');
    setTimeout(() => setUploadSuccess(false), 3000);
    setUploading(false);
  };

  const handleSendFeedback = async () => {
    if (!comment || !selectedProject) return;
    setSendingFeedback(true);
    await axios.post('http://localhost:3000/submissions/feedback', {
      projectId: selectedProject.projectId,
      supervisorId: String(user?.userId),
      comment,
      submissionId: submissions[0]?.submissionId || 0,
    });
    setFeedbackSuccess(true);
    setComment('');
    const feeds = await axios.get(
      `http://localhost:3000/submissions/feedback/${selectedProject.projectId}`
    ).then(r => r.data).catch(() => []);
    setFeedbacks(Array.isArray(feeds) ? feeds : []);
    setTimeout(() => setFeedbackSuccess(false), 3000);
    setSendingFeedback(false);
  };

  const getStudentInfo = (studentId: string) => {
    return allUsers.find(u => String(u.userId) === String(studentId));
  };

  const isPdf = (url: string) => url?.toLowerCase().includes('.pdf');

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: t.text, fontSize: 26, fontWeight: 700, margin: '0 0 6px', letterSpacing: -0.5 }}>
          Submissions
        </h1>
        <p style={{ color: t.subtext, fontSize: 14, margin: 0 }}>
          {user?.role === 'supervisor'
            ? 'Review submissions and send feedback'
            : 'Upload and track your project submissions'}
        </p>
      </div>

      {/* Top Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: user?.role === 'student' ? '1fr 1fr' : '1fr',
        gap: 20,
        marginBottom: 24
      }}>

        {/* Upload Card - students only */}
        {user?.role === 'student' && (
          <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24 }}>
            <h3 style={{ color: t.text, fontWeight: 600, fontSize: 15, margin: '0 0 20px' }}>
              📤 Upload Submission
            </h3>
            {uploadSuccess && (
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '10px 14px', color: '#10b981', fontSize: 13, marginBottom: 16 }}>
                ✓ Uploaded to S3 successfully!
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>
                Project ID
              </label>
              <input
                value={uploadProjectId}
                onChange={e => setUploadProjectId(e.target.value)}
                placeholder="PROJ-XXXXXXXX"
                style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#00c6ff'}
                onBlur={e => e.target.style.borderColor = t.border}
              />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>
                File
              </label>
              <div
                onClick={() => document.getElementById('fileInput')?.click()}
                style={{ border: `2px dashed ${t.border}`, borderRadius: 10, padding: 24, textAlign: 'center', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = '#00c6ff'}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = t.border}
              >
                <input id="fileInput" type="file" style={{ display: 'none' }}
                  onChange={e => setFile(e.target.files?.[0] || null)} />
                {file
                  ? <p style={{ color: '#00c6ff', fontSize: 13, margin: 0 }}>📄 {file.name}</p>
                  : <p style={{ color: t.subtext, fontSize: 13, margin: 0 }}>Click to select file (PDF, ZIP, DOC)</p>
                }
              </div>
            </div>
            <button
              onClick={handleUpload}
              disabled={uploading || !file || !uploadProjectId}
              style={{
                width: '100%', padding: 11, borderRadius: 10, border: 'none',
                background: (!file || !uploadProjectId) ? (darkMode ? '#1a2535' : '#e2e8f0') : 'linear-gradient(135deg, #00c6ff, #0072ff)',
                color: (!file || !uploadProjectId) ? t.subtext : '#fff',
                fontWeight: 600, fontSize: 13, cursor: (!file || !uploadProjectId) ? 'not-allowed' : 'pointer'
              }}
            >
              {uploading ? 'Uploading...' : 'Upload File'}
            </button>
          </div>
        )}

        {/* Search Card */}
        <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24 }}>
          <h3 style={{ color: t.text, fontWeight: 600, fontSize: 15, margin: '0 0 20px' }}>
            🔍 Search Projects
          </h3>
          <div style={{ marginBottom: 14 }}>
            <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>
              {user?.role === 'supervisor' ? 'Title, student name or roll number' : 'Search by project name'}
            </label>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder={user?.role === 'supervisor' ? 'e.g. Cloud Project or 2470482' : 'e.g. Cloud Project'}
              style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#00c6ff'}
              onBlur={e => e.target.style.borderColor = t.border}
            />
          </div>
          <button
            onClick={handleSearch}
            style={{ width: '100%', padding: 11, borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #00c6ff, #0072ff)', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
          >
            Search
          </button>
          {searched && (
            <p style={{ color: t.subtext, fontSize: 12, marginTop: 12, textAlign: 'center' }}>
              Found <span style={{ color: '#00c6ff', fontWeight: 600 }}>{filteredProjects.length}</span> project(s)
            </p>
          )}
        </div>
      </div>

      {/* Project Results List */}
      {searched && filteredProjects.length > 0 && (
        <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '14px 24px', borderBottom: `1px solid ${t.border}` }}>
            <h3 style={{ color: t.text, fontWeight: 600, fontSize: 14, margin: 0 }}>
              Click a project to view submissions
            </h3>
          </div>
          {filteredProjects.map((p, i) => {
            const student = getStudentInfo(p.studentId);
            const isSelected = selectedProject?._id === p._id;
            return (
              <div
                key={i}
                onClick={() => handleSelectProject(p)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 24px', borderBottom: `1px solid ${t.border}`,
                  cursor: 'pointer', transition: 'background 0.15s',
                  background: isSelected ? (darkMode ? 'rgba(0,198,255,0.08)' : 'rgba(0,198,255,0.05)') : 'transparent',
                  borderLeft: isSelected ? '3px solid #00c6ff' : '3px solid transparent',
                }}
                onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = t.hover; }}
                onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(0,198,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00c6ff', fontWeight: 700, fontSize: 14 }}>
                    {p.title?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p style={{ color: t.text, fontSize: 13, fontWeight: 500, margin: '0 0 2px' }}>{p.title}</p>
                    <p style={{ color: t.subtext, fontSize: 11, margin: 0 }}>
                      {student ? `${student.name} — ${student.rollNum}` : `Student #${p.studentId}`}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: t.subtext, fontSize: 11 }}>{p.projectId}</span>
                  <span style={{ color: '#00c6ff', fontSize: 12 }}>→</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Details */}
      {selectedProject && (
        <div>
          {loadingDetails ? (
            <p style={{ color: t.subtext, textAlign: 'center', padding: 30 }}>Loading...</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

              {/* Left: Submissions + PDF Viewer */}
              <div>
                <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 16 }}>
                  <div style={{ padding: '14px 20px', borderBottom: `1px solid ${t.border}` }}>
                    <h3 style={{ color: t.text, fontWeight: 600, fontSize: 14, margin: 0 }}>
                      📄 Submissions ({submissions.length})
                    </h3>
                  </div>
                  {submissions.length === 0 ? (
                    <p style={{ color: t.subtext, textAlign: 'center', padding: 24, fontSize: 13 }}>No submissions yet</p>
                  ) : (
                    submissions.map((s, i) => (
                      <div key={i} style={{ padding: '12px 20px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <p style={{ color: t.text, fontSize: 13, fontWeight: 500, margin: '0 0 2px' }}>Version {s.version}</p>
                          <p style={{ color: t.subtext, fontSize: 11, margin: 0 }}>{new Date(s.timeStamp).toLocaleString()}</p>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {isPdf(s.fileUrl) && (
                            <button
                              onClick={() => setViewingFile(viewingFile === s.fileUrl ? null : s.fileUrl)}
                              style={{ padding: '6px 12px', borderRadius: 7, border: '1px solid rgba(0,198,255,0.3)', background: viewingFile === s.fileUrl ? 'rgba(0,198,255,0.2)' : 'rgba(0,198,255,0.1)', color: '#00c6ff', fontSize: 11, cursor: 'pointer', fontWeight: 500 }}
                            >
                              {viewingFile === s.fileUrl ? '✕ Close' : '👁 View'}
                            </button>
                          )}
                          <a href={s.fileUrl} target="_blank" rel="noreferrer"
                            style={{ padding: '6px 12px', borderRadius: 7, border: '1px solid rgba(0,198,255,0.3)', background: 'rgba(0,198,255,0.1)', color: '#00c6ff', fontSize: 11, textDecoration: 'none', fontWeight: 500 }}>
                            ↗ Open
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* PDF Inline Viewer */}
                {viewingFile && (
                  <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, overflow: 'hidden' }}>
                    <div style={{ padding: '12px 20px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ color: t.text, fontWeight: 600, fontSize: 13, margin: 0 }}>📄 Document Viewer</h3>
                      <button onClick={() => setViewingFile(null)} style={{ background: 'none', border: 'none', color: t.subtext, cursor: 'pointer', fontSize: 16 }}>✕</button>
                    </div>
                    <iframe
                      src={viewingFile}
                      title="Document Viewer"
                      style={{ width: '100%', height: 500, border: 'none' }}
                    />
                  </div>
                )}
              </div>

             {/* Right: Feedback Panel */}
<div>
  <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 16 }}>
    <div style={{ padding: '14px 20px', borderBottom: `1px solid ${t.border}` }}>
      <h3 style={{ color: t.text, fontWeight: 600, fontSize: 14, margin: 0 }}>
        💬 Feedback ({feedbacks.length})
      </h3>
    </div>
    {feedbacks.length === 0 ? (
      <p style={{ color: t.subtext, textAlign: 'center', padding: 24, fontSize: 13 }}>
        {user?.role === 'student' 
          ? 'No feedback from your supervisor yet' 
          : 'No feedback yet'}
      </p>
    ) : (
      feedbacks.map((f, i) => (
        <div key={i} style={{ padding: '14px 20px', borderBottom: `1px solid ${t.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{
              padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
              background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
              color: '#10b981'
            }}>
              💬 Supervisor Feedback
            </span>
            <span style={{ color: t.subtext, fontSize: 11 }}>
              {new Date(f.createdAt).toLocaleString()}
            </span>
          </div>
          <p style={{ color: t.text, fontSize: 13, margin: 0, lineHeight: 1.6 }}>
            {f.comment}
          </p>
        </div>
      ))
    )}
  </div>

  {/* Send feedback form — supervisor only */}
  {user?.role === 'supervisor' && (
    <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 20 }}>
      <h3 style={{ color: t.text, fontWeight: 600, fontSize: 14, margin: '0 0 16px' }}>
        ✍️ Add Feedback
      </h3>
      {feedbackSuccess && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '10px 14px', color: '#10b981', fontSize: 13, marginBottom: 14 }}>
          ✓ Feedback sent!
        </div>
      )}
      <textarea
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder="Write your feedback here..." rows={4}
        style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box', resize: 'vertical' }}
        onFocus={e => e.target.style.borderColor = '#00c6ff'}
        onBlur={e => e.target.style.borderColor = t.border}
      />
      <button
        onClick={handleSendFeedback}
        disabled={sendingFeedback || !comment}
        style={{
          width: '100%', marginTop: 12, padding: 11, borderRadius: 10, border: 'none',
          background: !comment ? (darkMode ? '#1a2535' : '#e2e8f0') : 'linear-gradient(135deg, #00c6ff, #0072ff)',
          color: !comment ? t.subtext : '#fff',
          fontWeight: 600, fontSize: 13, cursor: !comment ? 'not-allowed' : 'pointer'
        }}
      >
        {sendingFeedback ? 'Sending...' : 'Send Feedback'}
      </button>
    </div>
  )}

  {/* Info for student */}
  {user?.role === 'student' && (
    <div style={{
      background: t.bg, border: `1px solid ${t.border}`,
      borderRadius: 16, padding: 20, textAlign: 'center'
    }}>
      <p style={{ color: t.subtext, fontSize: 13, margin: 0 }}>
        📬 Feedback from your supervisor will appear above once submitted.
      </p>
    </div>
  )}
</div>
            </div>
          )}
        </div>
      )}

      {/* No results */}
      {searched && filteredProjects.length === 0 && (
        <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 40, textAlign: 'center' }}>
          <p style={{ color: t.subtext, fontSize: 14, margin: 0 }}>
            No projects found for "{searchQuery}"
          </p>
        </div>
      )}
    </div>
  );
}