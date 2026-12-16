import { useState } from 'react';
import axios from 'axios';
import { Key, RefreshCw, ShieldCheck, ShieldAlert, Lock, Check, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SecuritySettingsPage() {
  const { activeTenant, user, refreshAuth } = useAuth();
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [statusMsg, setStatusMsg] = useState('');
  const [newApiKey, setNewApiKey] = useState('');
  const [probeResult, setProbeResult] = useState(null);
  const [probing, setProbing] = useState(false);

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

  const handleTestIsolation = async () => {
    setProbing(true);
    setProbeResult(null);
    try {
      const baseURL = import.meta.env.VITE_API_URL || '/api';
      const token = localStorage.getItem('tenantos_token');
      await axios.get(`${baseURL}/dashboard/overview`, {
        withCredentials: true,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'x-tenant-id': 'tenant_unauthorized_probe_999',
        },
      });
      setProbeResult({
        blocked: false,
        code: 200,
        message: 'Unexpected: cross-tenant request was not blocked.',
      });
    } catch (err) {
      setProbeResult({
        blocked: err.response?.status === 403,
        code: err.response?.status || 500,
        message: err.response?.data?.message || 'Request blocked.',
      });
    } finally {
      setProbing(false);
    }
  };

  const rbacMatrix = [
    { permission: 'Manage Billing & Upgrade Plan', owner: true, admin: false, member: false },
    { permission: 'Delete Workspace', owner: true, admin: false, member: false },
    { permission: 'Invite / Deactivate Members & Roles', owner: true, admin: true, member: false },
    { permission: 'Rotate Tenant API Key', owner: true, admin: true, member: false },
    { permission: 'Create / Delete Workspace Projects', owner: true, admin: true, member: false },
    { permission: 'Create & Edit Own Tasks', owner: true, admin: true, member: true },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold">Security & API Settings</h1>
        <p className="text-xs text-slate-500">Manage tenant API credentials, password security, and isolation verification.</p>
      </div>

      {/* Live Cross-Tenant Isolation Verifier */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-emerald-500" />
            <div>
              <h2 className="font-semibold">Cross-Tenant Isolation Verifier</h2>
              <p className="text-xs text-slate-500">Pipeline: verifyToken -&gt; verifyTenantContext -&gt; checkRole</p>
            </div>
          </div>
          <button
            onClick={handleTestIsolation}
            disabled={probing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
          >
            <ShieldAlert className="w-4 h-4" />
            {probing ? 'Testing Probe...' : 'Test 403 Isolation'}
          </button>
        </div>

        {probeResult && (
          <div
            className={`p-3.5 rounded-xl text-xs border ${
              probeResult.blocked
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
            }`}
          >
            <div className="font-semibold">
              {probeResult.blocked ? 'Isolation Passed!' : 'Warning'} (HTTP {probeResult.code})
            </div>
            <div className="mt-0.5">{probeResult.message} (Recorded in Audit Logs)</div>
          </div>
        )}
      </div>

      {/* Tenant API Key */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Key className="w-5 h-5 text-indigo-500" />
            <h2 className="font-semibold">Tenant-Scoped API Key</h2>
          </div>
          {['Owner', 'Admin'].includes(user?.role) && (
            <button
              onClick={handleRotateKey}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Rotate Key
            </button>
          )}
        </div>
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-xs flex items-center justify-between">
          <span>{newApiKey || activeTenant?.apiKeyPreview}</span>
          <span className="text-emerald-500 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" /> Bound to {activeTenant?.tenantId}
          </span>
        </div>
      </div>

      {/* RBAC Permissions Matrix */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <h2 className="font-semibold mb-4">Role-Based Access Control (RBAC) Matrix</h2>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="pb-2.5 font-medium">Capability</th>
              <th className="pb-2.5 font-medium text-center">Owner</th>
              <th className="pb-2.5 font-medium text-center">Admin</th>
              <th className="pb-2.5 font-medium text-center">Member</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {rbacMatrix.map((row) => (
              <tr key={row.permission}>
                <td className="py-2.5 font-medium text-slate-800 dark:text-slate-200">{row.permission}</td>
                <td className="py-2.5 text-center">
                  {row.owner ? <Check className="w-4 h-4 text-emerald-500 inline" /> : <X className="w-4 h-4 text-slate-400 inline" />}
                </td>
                <td className="py-2.5 text-center">
                  {row.admin ? <Check className="w-4 h-4 text-emerald-500 inline" /> : <X className="w-4 h-4 text-slate-400 inline" />}
                </td>
                <td className="py-2.5 text-center">
                  {row.member ? <Check className="w-4 h-4 text-emerald-500 inline" /> : <X className="w-4 h-4 text-slate-400 inline" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="p-6 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-semibold">Change Account Password</h2>
        {statusMsg && <div className="text-xs text-indigo-500 font-medium">{statusMsg}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New Password (min 8 chars)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
          Update Password
        </button>
      </form>
    </div>
  );
}
