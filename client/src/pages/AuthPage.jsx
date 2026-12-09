import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ShieldCheck, KeyRound } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') || 'signin';
  const inviteToken = searchParams.get('invite') || '';

  const [mode, setMode] = useState(inviteToken ? 'signup' : initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationName: '', resetToken: '', newPassword: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const { signin, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'signin') {
        await signin({ email: form.email, password: form.password });
        navigate('/app/dashboard');
      } else if (mode === 'signup') {
        await signup({ name: form.name, email: form.email, password: form.password, organizationName: form.organizationName, inviteToken: inviteToken || undefined });
        navigate('/app/dashboard');
      } else if (mode === 'forgot') {
        const { data } = await api.post('/auth/forgot-password', { email: form.email });
        setInfo(data.devResetToken ? `Dev Reset Token: ${data.devResetToken} (paste below to reset)` : data.message);
        setMode('reset');
      } else if (mode === 'reset') {
        const { data } = await api.post('/auth/reset-password', { token: form.resetToken, newPassword: form.newPassword });
        setInfo(data.message);
        setMode('signin');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => {
    setMode('signin');
    setForm((prev) => ({ ...prev, email, password: 'Password@123' }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-7">
        <Link to="/" className="flex items-center gap-3 mb-6">
          <BrandLogo />
          <div>
            <div className="font-bold text-lg text-slate-900 dark:text-white">TenantOS</div>
            <div className="text-xs text-indigo-500">Multi-Tenant B2B SaaS</div>
          </div>
        </Link>

        <div className="flex gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-6">
          <button type="button" onClick={() => setMode('signin')} className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${mode === 'signin' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-white shadow' : 'text-slate-500'}`}>Sign In</button>
          <button type="button" onClick={() => setMode('signup')} className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${mode === 'signup' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-white shadow' : 'text-slate-500'}`}>{inviteToken ? 'Accept Invite' : 'Create Organization'}</button>
        </div>

        {error && <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">{error}</div>}
        {info && <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-500 break-all">{info}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Aman Singh" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              {!inviteToken && (
                <div>
                  <label className="block text-xs font-medium mb-1">Organization / Workspace Name</label>
                  <input type="text" required value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} placeholder="Acme Corp" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              )}
            </>
          )}

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-medium mb-1">Work Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="aman@acmecorp.io" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}

          {(mode === 'signin' || mode === 'signup') && (
            <div>
              <label className="block text-xs font-medium mb-1">Password</label>
              <input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">Reset Token</label>
                <input type="text" required value={form.resetToken} onChange={(e) => setForm({ ...form, resetToken: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">New Password</label>
                <input type="password" required minLength={8} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition disabled:opacity-50">
            {loading ? 'Authenticating...' : mode === 'signin' ? 'Sign In to Workspace' : mode === 'signup' ? 'Create Isolated Tenant' : mode === 'forgot' ? 'Generate Reset Token' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <button type="button" onClick={() => setMode(mode === 'forgot' ? 'signin' : 'forgot')} className="hover:text-indigo-500 flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5" /> {mode === 'forgot' ? 'Back to Sign In' : 'Forgot Password?'}
          </button>
          <span className="flex items-center gap-1 text-emerald-500"><ShieldCheck className="w-3.5 h-3.5" /> 12-round bcrypt</span>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Seeded Multi-Tenant Demo Accounts</div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => fillDemo('aman@acmecorp.io')} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-indigo-500 text-[11px]">
              <div className="font-semibold text-slate-800 dark:text-slate-200">Acme Corp</div>
              <div className="text-slate-500 truncate">aman@acmecorp.io</div>
            </button>
            <button type="button" onClick={() => fillDemo('priya@deltatech.io')} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-indigo-500 text-[11px]">
              <div className="font-semibold text-slate-800 dark:text-slate-200">Delta Tech</div>
              <div className="text-slate-500 truncate">priya@deltatech.io</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
