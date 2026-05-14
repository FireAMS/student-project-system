import { useState, useEffect } from 'react';
import { getProjects, createProject, deleteProject, updateProjectStatus, getUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Project {
  _id: string;
  projectId: string;
  title: string;
  description: string;
  studentId: string;
  supervisorId: string;
  status: string;
}

interface UserProfile {
  userId: number;
  name: string;
  rollNum: string;
  role: string;
  department: string;
}

interface ProjectForm {
  title: string;
  description: string;
  studentId: string;
  supervisorId: string;
}


interface Props { 
  darkMode: boolean; 
  navigateToSubmissions: (projectId: string) => void;
}

const statusStyles: Record<string, { bg: string; border: string; text: string }> = {
  PENDING:  { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  text: '#f59e0b' },
  APPROVED: { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)',  text: '#10b981' },
  REJECTED: { bg: 'rgba(255,77,109,0.1)',  border: 'rgba(255,77,109,0.3)',  text: '#ff4d6d' },
};

export default function Projects({ darkMode, navigateToSubmissions }: Props) {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState<ProjectForm>({
    title: '', description: '', studentId: '', supervisorId: ''
  });

  // Theme
  const t = {
    bg:      darkMode ? '#0d1420' : '#ffffff',
    border:  darkMode ? '#1a2535' : '#e2e8f0',
    text:    darkMode ? '#ffffff' : '#1a202c',
    subtext: darkMode ? '#4a6080' : '#718096',
    input:   darkMode ? '#080c14' : '#f7fafc',
    hover:   darkMode ? '#0f1825' : '#f7fafc',
    header:  darkMode ? '#4a6080' : '#718096',
  };

  const load = () => {
    setLoading(true);
    Promise.all([getProjects(), getUsers()]).then(([proj, usr]) => {
      setProjects(Array.isArray(proj) ? proj : []);
      setUsers(Array.isArray(usr) ? usr : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Filter projects based on role
  const visibleProjects = projects.filter(p => {
    if (user?.role === 'supervisor') {
      return p.supervisorId === String(user.userId);
    }
    if (user?.role === 'student') {
      return p.studentId === String(user.userId);
    }
    return true; // admin sees all
  });

  // Get rollNum from userId
  const getRollNum = (userId: string) => {
    const found = users.find(u => String(u.userId) === String(userId));
    return found ? found.rollNum : userId;
  };

  const getStudentName = (userId: string) => {
    const found = users.find(u => String(u.userId) === String(userId));
    return found ? found.name : `Student #${userId}`;
  };

  const getSupervisorName = (userId: string) => {
    const found = users.find(u => String(u.userId) === String(userId));
    return found ? found.name : `Supervisor #${userId}`;
  };

  const handleCreate = async () => {
    if (!form.title || !form.studentId || !form.supervisorId) {
      setFormError('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    const res = await createProject({
      ...form,
      studentId: String(user?.userId), // student creates for themselves
      supervisorId: form.supervisorId,
      projectId: ''
    });
    if (res?.error) {
      setFormError(res.error);
      setSubmitting(false);
      return;
    }
    setShowForm(false);
    setForm({ title: '', description: '', studentId: '', supervisorId: '' });
    load();
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this project?')) return;
    await deleteProject(id);
    load();
  };

  const handleStatus = async (id: string, status: string) => {
    await updateProjectStatus(id, status);
    load();
  };

  const filtered = visibleProjects.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.projectId?.toLowerCase().includes(search.toLowerCase())
  );

  // Supervisors list for the form dropdown
  const supervisors = users.filter(u => u.role === 'supervisor');

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ color: t.text, fontSize: 26, fontWeight: 700, margin: '0 0 6px', letterSpacing: -0.5 }}>Projects</h1>
          <p style={{ color: t.subtext, fontSize: 14, margin: 0 }}>{filtered.length} project(s)</p>
        </div>
        {/* Only students can create projects */}
        {user?.role === 'student' && (
          <button onClick={() => setShowForm(!showForm)} style={{
            padding: '10px 20px', borderRadius: 12, border: 'none',
            background: showForm ? '#1a2535' : 'linear-gradient(135deg, #00c6ff, #0072ff)',
            color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer',
            boxShadow: showForm ? 'none' : '0 4px 16px rgba(0,114,255,0.4)'
          }}>
            {showForm ? '✕ Cancel' : '+ New Project'}
          </button>
        )}
      </div>

      {/* ── Create Form (students only) ── */}
      {showForm && user?.role === 'student' && (
        <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <h3 style={{ color: t.text, fontSize: 15, fontWeight: 600, margin: '0 0 20px' }}>New Project</h3>

          {formError && (
            <div style={{
              background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)',
              borderRadius: 10, padding: '10px 14px', color: '#ff4d6d', fontSize: 13, marginBottom: 16
            }}>{formError}</div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Title */}
            <div>
              <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>Title *</label>
              <input value={form.title} placeholder="My Project Title"
                onChange={e => setForm({ ...form, title: e.target.value })}
                style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#00c6ff'}
                onBlur={e => e.target.style.borderColor = t.border} />
            </div>

            {/* Supervisor dropdown */}
            <div>
              <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>Supervisor *</label>
              <select value={form.supervisorId} onChange={e => setForm({ ...form, supervisorId: e.target.value })}
                style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}>
                <option value="">Select supervisor...</option>
                {supervisors.map(s => (
                  <option key={s.userId} value={String(s.userId)}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div style={{ marginTop: 16 }}>
            <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>Description</label>
            <textarea value={form.description} placeholder="Project description..." rows={3}
              onChange={e => setForm({ ...form, description: e.target.value })}
              style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box', resize: 'vertical' }}
              onFocus={e => e.target.style.borderColor = '#00c6ff'}
              onBlur={e => e.target.style.borderColor = t.border} />
          </div>

          <button onClick={handleCreate} disabled={submitting} style={{
            marginTop: 16, padding: '10px 24px', borderRadius: 10, border: 'none',
            background: 'linear-gradient(135deg, #00c6ff, #0072ff)',
            color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer', opacity: submitting ? 0.6 : 1
          }}>{submitting ? 'Creating...' : 'Create Project'}</button>
        </div>
      )}

      {/* ── Search ── */}
      <div style={{ marginBottom: 20 }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by title or ID..."
          style={{ width: 280, padding: '10px 14px', borderRadius: 10, border: `1px solid ${t.border}`, background: t.bg, color: t.text, fontSize: 13, outline: 'none' }}
          onFocus={e => e.target.style.borderColor = '#00c6ff'}
          onBlur={e => e.target.style.borderColor = t.border} />
      </div>

      {/* ── Table ── */}
      <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${t.border}` }}>
              {['Project ID', 'Title', 'Student', 'Supervisor', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ color: t.header, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, padding: '14px 20px', textAlign: 'left' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: t.subtext }}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: t.subtext }}>No projects found</td></tr>
            ) : (
              filtered.map((p, i) => {
                const s = statusStyles[p.status] || statusStyles['PENDING'];
                return (
              <tr key={i} 
                onClick={() => user?.role === 'supervisor' ? navigateToSubmissions(p.projectId) : undefined}
                style={{ 
                  borderBottom: `1px solid ${t.border}`, transition: 'background 0.15s',
                  cursor: user?.role === 'supervisor' ? 'pointer' : 'default'
                }}
                onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = t.hover}
                onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'}>
                    <td style={{ padding: '14px 20px', color: '#00c6ff', fontSize: 13, fontWeight: 500 }}>{p.projectId}</td>
                    <td style={{ padding: '14px 20px', color: t.text, fontSize: 13 }}>{p.title}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13 }}>
                      <div style={{ color: t.text, fontWeight: 500 }}>{getStudentName(p.studentId)}</div>
                      <div style={{ color: t.subtext, fontSize: 11 }}>{getRollNum(p.studentId)}</div>
                    </td>
                    <td style={{ padding: '14px 20px', color: t.subtext, fontSize: 13 }}>{getSupervisorName(p.supervisorId)}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                        background: s.bg, border: `1px solid ${s.border}`, color: s.text,
                        textTransform: 'uppercase', letterSpacing: 0.5
                      }}>{p.status || 'PENDING'}</span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {(user?.role === 'supervisor' || user?.role === 'admin') && p.status !== 'APPROVED' && (
                          <ActionBtn color="#10b981" title="Approve" onClick={() => handleStatus(p._id, 'APPROVED')}>✓</ActionBtn>
                        )}
                        {(user?.role === 'supervisor' || user?.role === 'admin') && p.status !== 'REJECTED' && (
                          <ActionBtn color="#f59e0b" title="Reject" onClick={() => handleStatus(p._id, 'REJECTED')}>✕</ActionBtn>
                        )}
                        {user?.role === 'admin' && (
                          <ActionBtn color="#ff4d6d" title="Delete" onClick={() => handleDelete(p._id)}>🗑</ActionBtn>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ActionBtn({ color, onClick, title, children }: {
  color: string; onClick: () => void; title: string; children: React.ReactNode;
}) {
  return (
    <button onClick={onClick} title={title} style={{
      width: 30, height: 30, borderRadius: 7, border: `1px solid ${color}30`,
      background: `${color}15`, color, fontSize: 12, cursor: 'pointer', transition: 'all 0.2s'
    }}
      onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = `${color}30`}
      onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = `${color}15`}>
      {children}
    </button>
  );
}