import { useState } from 'react';
import { Key, RefreshCw, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SecuritySettingsPage() {
  const { activeTenant, user, refreshAuth } = useAuth();
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [statusMsg, setStatusMsg] = useState('');
  const [newApiKey, setNewApiKey] = useState('');

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const { data } = await api.post('/auth/change-password', passwords);
      setStatusMsg(data.message);
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Failed to update password.');
    }
  };

  const handleRotateKey = async () => {
    try {
      const { data } = await api.post('/tenants/rotate-api-key');
      setNewApiKey(data.apiKey);
      await refreshAuth();
    } catch (err) {
      alert(err.response?.data?.message || 'Permission denied.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold">Security & API Settings</h1>
        <p className="text-xs text-slate-500">Manage tenant API credentials, password security, and isolation verification.</p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5"><Key className="w-5 h-5 text-indigo-500" /><h2 className="font-semibold">Tenant-Scoped API Key</h2></div>
          {['Owner', 'Admin'].includes(user?.role) && (
            <button onClick={handleRotateKey} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5" /> Rotate Key
            </button>
          )}
        </div>
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-xs flex items-center justify-between">
          <span>{newApiKey || activeTenant?.apiKeyPreview}</span>
          <span className="text-emerald-500 flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> Bound to {activeTenant?.tenantId}</span>
        </div>
      </div>

      <form onSubmit={handleChangePassword} className="p-6 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-semibold">Change Account Password</h2>
        {statusMsg && <div className="text-xs text-indigo-500 font-medium">{statusMsg}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <input type="password" required placeholder="Current Password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
          <input type="password" required minLength={8} placeholder="New Password (min 8 chars)" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">Update Password</button>
      </form>
    </div>
  );
}
