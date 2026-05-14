import { useState, useEffect } from 'react';
import { getProjects } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Project {
  _id: string;
  projectId: string;
  title: string;
  studentId: string;
  supervisorId: string;
  status: string;
}

interface Props { setPage: (page: any) => void; darkMode: boolean; }

export default function Dashboard({ setPage, darkMode }: Props) {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const t = {
    bg:      darkMode ? '#0d1420' : '#ffffff',
    border:  darkMode ? '#1a2535' : '#e2e8f0',
    text:    darkMode ? '#ffffff' : '#1a202c',
    subtext: darkMode ? '#4a6080' : '#718096',
    hover:   darkMode ? '#0f1825' : '#f7fafc',
  };

  useEffect(() => {
    getProjects()
      .then(data => { setProjects(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Filter by role
  const visibleProjects = projects.filter(p => {
    if (user?.role === 'supervisor') return p.supervisorId === String(user.userId);
    if (user?.role === 'student') return p.studentId === String(user.userId);
    return true;
  });

  const stats = [
    { label: 'Total Projects', value: visibleProjects.length,                                               icon: '◈', color: '#00c6ff' },
    { label: 'Pending',        value: visibleProjects.filter(p => p.status === 'PENDING').length,   icon: '◷', color: '#f59e0b' },
    { label: 'Approved',       value: visibleProjects.filter(p => p.status === 'APPROVED').length,  icon: '◉', color: '#10b981' },
    { label: 'Rejected',       value: visibleProjects.filter(p => p.status === 'REJECTED').length,  icon: '◎', color: '#ff4d6d' },
  ];

  const statusStyles: Record<string, { bg: string; border: string; text: string }> = {
    PENDING:  { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  text: '#f59e0b' },
    APPROVED: { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)', text: '#10b981' },
    REJECTED: { bg: 'rgba(255,77,109,0.1)',  border: 'rgba(255,77,109,0.3)', text: '#ff4d6d' },
  };

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ marginBottom: 36 }}>
        <p style={{ color: t.subtext, fontSize: 13, margin: '0 0 6px' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <h1 style={{ color: t.text, fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: -0.5 }}>
          Welcome back,{' '}
          <span style={{ color: '#00c6ff' }}>{user?.email?.split('@')[0]}</span>
        </h1>
        <span style={{
          display: 'inline-block', marginTop: 8, padding: '4px 12px', borderRadius: 20,
          background: 'rgba(0,198,255,0.1)', border: '1px solid rgba(0,198,255,0.2)',
          color: '#00c6ff', fontSize: 12, fontWeight: 500, textTransform: 'capitalize'
        }}>{user?.role}</span>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 36 }}>
        {stats.map(stat => (
          <div key={stat.label} style={{
            background: t.bg, border: `1px solid ${t.border}`,
            borderRadius: 16, padding: '20px 22px', transition: 'border-color 0.2s'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: t.subtext, fontSize: 12, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {stat.label}
                </p>
                <p style={{ color: t.text, fontSize: 32, fontWeight: 700, margin: 0, letterSpacing: -1 }}>
                  {loading ? '—' : stat.value}
                </p>
              </div>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, color: stat.color, background: `${stat.color}15`
              }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Recent Projects ── */}
      <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ color: t.text, fontSize: 16, fontWeight: 600, margin: 0 }}>Recent Projects</h2>
          <button onClick={() => setPage('projects')} style={{
            padding: '7px 16px', borderRadius: 8, border: `1px solid ${t.border}`,
            background: 'transparent', color: '#00c6ff', fontSize: 12, cursor: 'pointer'
          }}>View all →</button>
        </div>

        {loading ? (
          <p style={{ color: t.subtext, textAlign: 'center', padding: 30, fontSize: 14 }}>Loading...</p>
        ) : visibleProjects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: t.subtext, fontSize: 14, marginBottom: 12 }}>No projects yet.</p>
            {user?.role === 'student' && (
              <button onClick={() => setPage('projects')} style={{
                padding: '9px 20px', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #00c6ff, #0072ff)',
                color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer'
              }}>Create First Project</button>
            )}
          </div>
        ) : (
          visibleProjects.slice(0, 5).map((p, i) => {
            const s = statusStyles[p.status] || statusStyles['PENDING'];
            return (
              <div key={i} onClick={() => setPage('projects')} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 24px', borderBottom: `1px solid ${t.border}`, 
                transition: 'background 0.15s',
                cursor: 'pointer'

              }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = t.hover}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'transparent'}>

                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, background: 'rgba(0,198,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#00c6ff', fontSize: 14, fontWeight: 700
                  }}>{p.title?.[0]?.toUpperCase()}</div>
                  <div>
                    <p style={{ color: t.text, fontSize: 14, fontWeight: 500, margin: '0 0 2px' }}>{p.title}</p>
                    <p style={{ color: t.subtext, fontSize: 12, margin: 0 }}>ID: {p.projectId}</p>
                  </div>
                </div>
                <span style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                  background: s.bg, border: `1px solid ${s.border}`, color: s.text,
                  textTransform: 'uppercase', letterSpacing: 0.5
                }}>{p.status || 'PENDING'}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}