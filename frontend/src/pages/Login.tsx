import { useState } from 'react';
import { login as apiLogin } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Props { onSwitch: () => void; darkMode: boolean; }

export default function Login({ onSwitch }: Props) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', pwd: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      const res = await apiLogin(form);
      if (res.token) {
        const payload = JSON.parse(atob(res.token.split('.')[1]));
        login({ token: res.token, email: payload.email, role: payload.role, userId: payload.userId });
      } else {
        setError(res.message || 'Login failed');
      }
    } catch {
      setError('Connection error. Is the backend running?');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080c14] relative overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(#00c6ff 1px, transparent 1px), linear-gradient(90deg, #00c6ff 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
      {/* Glow */}
      <div className="absolute w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,198,255,0.08) 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl inline-flex items-center justify-center text-white text-2xl font-bold mb-4"
            style={{ background: 'linear-gradient(135deg, #00c6ff, #0072ff)', boxShadow: '0 0 30px rgba(0,198,255,0.3)' }}>S</div>
          <h1 className="text-white text-2xl font-bold mb-1">Welcome back</h1>
          <p className="text-[#4a6080] text-sm">Student Project Management System</p>
        </div>

        {/* Card */}
        <div className="bg-[#0d1420] border border-[#1a2535] rounded-2xl p-8"
          style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl text-sm text-[#ff4d6d]
              bg-[#ff4d6d15] border border-[#ff4d6d30]">{error}</div>
          )}

          <Field label="Email" type="email" value={form.email}
            onChange={v => setForm({ ...form, email: v })} placeholder="your@email.com" />
          <Field label="Password" type="password" value={form.pwd}
            onChange={v => setForm({ ...form, pwd: v })} placeholder="••••••••" />

          <button onClick={handleSubmit} disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold text-sm mt-2 transition-all duration-200 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #00c6ff, #0072ff)', boxShadow: '0 4px 20px rgba(0,114,255,0.4)' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="text-center text-[#4a6080] text-sm mt-5">
            No account?{' '}
            <span onClick={onSwitch} className="text-[#00c6ff] cursor-pointer font-medium hover:underline">
              Register here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, type, value, onChange, placeholder }: {
  label: string; type: string; value: string;
  onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div className="mb-5">
      <label className="block text-[#8aa0b8] text-xs font-medium uppercase tracking-wider mb-2">{label}</label>
      <input type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-[#080c14] border border-[#1a2535] text-white text-sm
          outline-none focus:border-[#00c6ff] transition-colors placeholder-[#2a3545]" />
    </div>
  );
}