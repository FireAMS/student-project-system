import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Submissions from './pages/Submissions';
import Users from './pages/Users';

type Page = 'dashboard' | 'projects' | 'submissions' | 'users';

function AppContent() {
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const [page, setPage] = useState<Page>('dashboard');
  const [authPage, setAuthPage] = useState<'login' | 'register'>('login');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const navigateToSubmissions = (projectId: string) => {
    setSelectedProjectId(projectId);
    setPage('submissions');
  };

  // ── Theme tokens ──
  const t = {
    bg:       darkMode ? '#080c14' : '#f0f4f8',
    sidebar:  darkMode ? '#0d1420' : '#ffffff',
    border:   darkMode ? '#1a2535' : '#e2e8f0',
    text:     darkMode ? '#ffffff' : '#1a202c',
    subtext:  darkMode ? '#4a6080' : '#718096',
    accent:   '#00c6ff',
    hover:    darkMode ? '#0f1825' : '#f7fafc',
    card:     darkMode ? '#0d1420' : '#ffffff',
    input:    darkMode ? '#080c14' : '#f7fafc',
  };

  if (!user) {
    return authPage === 'login'
      ? <Login onSwitch={() => setAuthPage('register')} darkMode={darkMode} />
      : <Register onSwitch={() => setAuthPage('login')} darkMode={darkMode} />;
  }

  const navItems = [
    { id: 'dashboard',   label: 'Dashboard',   icon: '⬡' },
    { id: 'projects',    label: 'Projects',     icon: '◈' },
    { id: 'submissions', label: 'Submissions',  icon: '◎' },
    ...(user.role === 'admin' ? [{ id: 'users', label: 'Users', icon: '◉' }] : []),
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: t.bg, fontFamily: "'DM Sans', sans-serif", transition: 'all 0.3s' }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 240, background: t.sidebar, borderRight: `1px solid ${t.border}`,
        display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', zIndex: 100,
        transition: 'all 0.3s'
      }}>
        {/* Logo */}
        <div style={{ padding: '28px 24px', borderBottom: `1px solid ${t.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, background: 'linear-gradient(135deg, #00c6ff, #0072ff)',
              borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontWeight: 800, color: '#fff'
            }}>S</div>
            <div>
              <div style={{ color: t.text, fontSize: 14, fontWeight: 700 }}>StudentPS</div>
              <div style={{ color: t.subtext, fontSize: 11 }}>Project System</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '16px 24px', borderBottom: `1px solid ${t.border}` }}>
          <div style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>
            Logged in as
          </div>
          <div style={{ color: t.text, fontSize: 13, fontWeight: 500 }}>{user.email}</div>
          <span style={{
            display: 'inline-block', marginTop: 6, padding: '2px 10px', borderRadius: 20,
            background: 'rgba(0,198,255,0.1)', border: '1px solid rgba(0,198,255,0.2)',
            color: '#00c6ff', fontSize: 11, textTransform: 'capitalize'
          }}>{user.role}</span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setPage(item.id as Page)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
              marginBottom: 4, transition: 'all 0.2s',
              background: page === item.id ? 'rgba(0,198,255,0.1)' : 'transparent',
              color: page === item.id ? '#00c6ff' : t.subtext,
              borderLeft: `2px solid ${page === item.id ? '#00c6ff' : 'transparent'}`,
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              <span style={{ fontSize: 13, fontWeight: page === item.id ? 600 : 400 }}>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Dark mode toggle + Logout */}
        <div style={{ padding: '16px 12px', borderTop: `1px solid ${t.border}` }}>
          {/* Toggle */}
          <button onClick={toggleDarkMode} style={{
            width: '100%', padding: '10px 14px', borderRadius: 10,
            border: `1px solid ${t.border}`, background: 'transparent',
            color: t.subtext, cursor: 'pointer', fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 8, transition: 'all 0.2s'
          }}>
            <span>{darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}</span>
            <div style={{
              width: 36, height: 20, borderRadius: 10, position: 'relative',
              background: darkMode ? '#1a2535' : '#00c6ff', transition: 'background 0.3s'
            }}>
              <div style={{
                position: 'absolute', top: 2, width: 16, height: 16, borderRadius: '50%',
                background: '#fff', transition: 'left 0.3s',
                left: darkMode ? 2 : 18,
              }} />
            </div>
          </button>

          {/* Logout */}
          <button onClick={logout} style={{
            width: '100%', padding: '10px 14px', borderRadius: 10,
            border: `1px solid ${t.border}`, background: 'transparent',
            color: t.subtext, cursor: 'pointer', fontSize: 13,
            display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.2s'
          }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.color = '#ff4d6d';
              (e.currentTarget as HTMLButtonElement).style.borderColor = '#ff4d6d';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.color = t.subtext;
              (e.currentTarget as HTMLButtonElement).style.borderColor = t.border;
            }}
          >⊗ <span>Sign Out</span></button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ marginLeft: 240, flex: 1, padding: '32px 36px', minHeight: '100vh' }}>
        {page === 'dashboard'   && <Dashboard setPage={setPage} darkMode={darkMode} />}
        {page === 'projects'    && <Projects darkMode={darkMode} navigateToSubmissions ={navigateToSubmissions} />}
        {page === 'submissions' && <Submissions darkMode={darkMode} initialProjectId ={selectedProjectId} />}
        {page === 'users'       && <Users darkMode={darkMode} />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}