import { useState, useEffect } from 'react';
import { getUsers, createUser, deleteUser } from '../services/api';

interface UserProfile {
  userId: number;
  name: string;
  rollNum: string;
  role: string;
  department: string;
}

interface UserForm {
  name: string;
  rollNum: string;
  role: string;
  department: string;
}

interface Props { darkMode: boolean; }

const roleColors: Record<string, { text: string; bg: string; border: string }> = {
  student:    { text: '#00c6ff', bg: '#00c6ff15', border: '#00c6ff30' },
  supervisor: { text: '#10b981', bg: '#10b98115', border: '#10b98130' },
  admin:      { text: '#f59e0b', bg: '#f59e0b15', border: '#f59e0b30' },
};

export default function Users({ darkMode }: Props) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<UserForm>({ name: '', rollNum: '', role: 'student', department: '' });

  const t = {
    bg:      darkMode ? '#0d1420' : '#ffffff',
    border:  darkMode ? '#1a2535' : '#e2e8f0',
    text:    darkMode ? '#ffffff' : '#1a202c',
    subtext: darkMode ? '#4a6080' : '#718096',
    input:   darkMode ? '#080c14' : '#f7fafc',
  };

  const load = () => {
    setLoading(true);
    getUsers()
      .then(data => { setUsers(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.rollNum) return;
    setSubmitting(true);
    await createUser(form);
    setShowForm(false);
    setForm({ name: '', rollNum: '', role: 'student', department: '' });
    load();
    setSubmitting(false);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this user?')) return;
    await deleteUser(id);
    load();
  };

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ color: t.text, fontSize: 26, fontWeight: 700, margin: '0 0 6px', letterSpacing: -0.5 }}>Users</h1>
          <p style={{ color: t.subtext, fontSize: 14, margin: 0 }}>{users.length} registered user profiles</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{
          padding: '10px 20px', borderRadius: 12, border: 'none',
          background: showForm ? '#1a2535' : 'linear-gradient(135deg, #00c6ff, #0072ff)',
          color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer',
          boxShadow: showForm ? 'none' : '0 4px 16px rgba(0,114,255,0.4)'
        }}>{showForm ? '✕ Cancel' : '+ New User'}</button>
      </div>

      {/* ── Create Form ── */}
      {showForm && (
        <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <h3 style={{ color: t.text, fontWeight: 600, fontSize: 15, margin: '0 0 20px' }}>New User Profile</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {([
              ['Full Name', 'name', 'John Doe'],
              ['Roll Number', 'rollNum', 'MCA2024001'],
              ['Department', 'department', 'Computer Science'],
            ] as [string, keyof UserForm, string][]).map(([label, key, ph]) => (
              <div key={key}>
                <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>{label}</label>
                <input value={form[key]} placeholder={ph}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = '#00c6ff'}
                  onBlur={e => e.target.style.borderColor = t.border} />
              </div>
            ))}
            <div>
              <label style={{ color: t.subtext, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 7 }}>Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                style={{ width: '100%', padding: '10px 13px', borderRadius: 9, border: `1px solid ${t.border}`, background: t.input, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}>
                <option value="student">Student</option>
                <option value="supervisor">Supervisor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <button onClick={handleCreate} disabled={submitting} style={{
            marginTop: 20, padding: '10px 24px', borderRadius: 10, border: 'none',
            background: 'linear-gradient(135deg, #00c6ff, #0072ff)',
            color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer', opacity: submitting ? 0.6 : 1
          }}>{submitting ? 'Creating...' : 'Create User'}</button>
        </div>
      )}

      {/* ── User Cards ── */}
      {loading ? (
        <p style={{ color: t.subtext, textAlign: 'center', padding: 40, fontSize: 14 }}>Loading...</p>
      ) : users.length === 0 ? (
        <p style={{ color: t.subtext, textAlign: 'center', padding: 40, fontSize: 14 }}>No user profiles yet.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {users.map((u, i) => {
            const c = roleColors[u.role] || roleColors['student'];
            return (
              <div key={i} style={{
                background: t.bg, border: `1px solid ${t.border}`,
                borderRadius: 14, padding: 20, transition: 'border-color 0.2s'
              }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = darkMode ? '#2a3545' : '#cbd5e0'}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = t.border}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, fontWeight: 700, color: c.text, background: c.bg
                  }}>{u.name?.[0]?.toUpperCase() || '?'}</div>
                  <button onClick={() => handleDelete(u.userId)} style={{
                    width: 28, height: 28, borderRadius: 7, border: '1px solid #ff4d6d30',
                    background: '#ff4d6d15', color: '#ff4d6d', fontSize: 11, cursor: 'pointer'
                  }}>✕</button>
                </div>
                <p style={{ color: t.text, fontSize: 14, fontWeight: 600, margin: '0 0 4px' }}>{u.name}</p>
                <p style={{ color: t.subtext, fontSize: 12, margin: '0 0 12px' }}>{u.rollNum}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{
                    padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                    color: c.text, background: c.bg, border: `1px solid ${c.border}`, textTransform: 'capitalize'
                  }}>{u.role}</span>
                  <span style={{
                    padding: '3px 10px', borderRadius: 20, fontSize: 11,
                    background: darkMode ? '#1a2535' : '#edf2f7',
                    color: t.subtext, border: `1px solid ${t.border}`
                  }}>{u.department}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}