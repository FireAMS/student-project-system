import { useState } from 'react';
import { register as apiRegister } from '../services/api';

interface Props { onSwitch: () => void; darkMode: boolean; }

export default function Register({ onSwitch }: Props) {
  const [form, setForm] = useState({ email: '', pwd: '', role: 'student' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      const res = await apiRegister(form);
      if (res.userId) {
        setSuccess(true);
        setTimeout(() => onSwitch(), 2000);
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch {
      setError('Connection error. Is the backend running?');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080c14] relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(#00c6ff 1px, transparent 1px), linear-gradient(90deg, #00c6ff 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl inline-flex items-center justify-center text-white text-2xl font-bold mb-4"
            style={{ background: 'linear-gradient(135deg, #00c6ff, #0072ff)', boxShadow: '0 0 30px rgba(0,198,255,0.3)' }}>S</div>
          <h1 className="text-white text-2xl font-bold mb-1">Create account</h1>
          <p className="text-[#4a6080] text-sm">Student Project Management System</p>
        </div>

        <div className="bg-[#0d1420] border border-[#1a2535] rounded-2xl p-8"
          style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>

          {success ? (
            <div className="py-6 text-center">
              <div className="w-12 h-12 rounded-full bg-[#10b98120] border border-[#10b98130]
                flex items-center justify-center text-[#10b981] text-xl mx-auto mb-3">✓</div>
              <p className="text-[#10b981] font-medium">Account created!</p>
              <p className="text-[#4a6080] text-sm mt-1">Redirecting to login...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 px-4 py-3 rounded-xl text-sm text-[#ff4d6d]
                  bg-[#ff4d6d15] border border-[#ff4d6d30]">{error}</div>
              )}

              {/* Email */}
              <div className="mb-5">
                <label className="block text-[#8aa0b8] text-xs font-medium uppercase tracking-wider mb-2">Email</label>
                <input type="email" value={form.email} placeholder="your@email.com"
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-[#080c14] border border-[#1a2535] text-white text-sm
                    outline-none focus:border-[#00c6ff] transition-colors placeholder-[#2a3545]" />
              </div>

              {/* Password */}
              <div className="mb-5">
                <label className="block text-[#8aa0b8] text-xs font-medium uppercase tracking-wider mb-2">Password</label>
                <input type="password" value={form.pwd} placeholder="••••••••"
                  onChange={e => setForm({ ...form, pwd: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-[#080c14] border border-[#1a2535] text-white text-sm
                    outline-none focus:border-[#00c6ff] transition-colors placeholder-[#2a3545]" />
              </div>

              {/* Role */}
              <div className="mb-6">
                <label className="block text-[#8aa0b8] text-xs font-medium uppercase tracking-wider mb-2">Role</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-[#080c14] border border-[#1a2535] text-white text-sm
                    outline-none focus:border-[#00c6ff] transition-colors">
                  <option value="student">Student</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <button onClick={handleSubmit} disabled={loading}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all duration-200 disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #00c6ff, #0072ff)', boxShadow: '0 4px 20px rgba(0,114,255,0.4)' }}>
                {loading ? 'Creating...' : 'Create Account'}
              </button>

              <p className="text-center text-[#4a6080] text-sm mt-5">
                Already registered?{' '}
                <span onClick={onSwitch} className="text-[#00c6ff] cursor-pointer font-medium hover:underline">
                  Sign in
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}