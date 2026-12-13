import { useEffect, useState } from 'react';
import { Download, ShieldCheck, ShieldAlert, ListFilter } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function AuditLogsPage() {
  const { activeTenant } = useAuth();
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    const fetchLogs = async () => {
      const { data } = await api.get('/audit', { params: { search, status } });
      setLogs(data.logs);
    };
    fetchLogs();
  }, [activeTenant?.tenantId, search, status]);

  const verifiedCount = logs.filter((l) => l.status === 'Verified').length;
  const blockedCount = logs.filter((l) => l.status === 'Blocked').length;

  const handleExportCsv = () => {
    const headers = ['Timestamp', 'User Name', 'User Email', 'Action', 'Resource', 'Status', 'IP Address'];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = logs.map((log) => [
      new Date(log.createdAt).toISOString(),
      log.userName,
      log.userEmail,
      log.action,
      log.resource,
      log.status,
      log.ipAddress,
    ]);
    const csvContent = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tenantos-audit-${activeTenant?.code || 'logs'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Audit Logs</h1>
          <p className="text-xs text-slate-500">Immutable security trail isolated to {activeTenant?.tenantId}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action or user..."
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="All">All Events</option>
            <option value="Verified">Verified</option>
            <option value="Blocked">Blocked</option>
          </select>
          <button
            onClick={handleExportCsv}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Total Filtered Events</div>
            <div className="text-xl font-bold mt-1">{logs.length}</div>
          </div>
          <ListFilter className="w-5 h-5 text-indigo-500" />
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Verified Actions</div>
            <div className="text-xl font-bold text-emerald-500 mt-1">{verifiedCount}</div>
          </div>
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Blocked Cross-Tenant Probes</div>
            <div className="text-xl font-bold text-rose-500 mt-1">{blockedCount}</div>
          </div>
          <ShieldAlert className="w-5 h-5 text-rose-500" />
        </div>
      </div>

      <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="pb-3 font-medium">Timestamp</th>
              <th className="pb-3 font-medium">User</th>
              <th className="pb-3 font-medium">Action</th>
              <th className="pb-3 font-medium">Resource</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">IP Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {logs.map((log) => (
              <tr key={log._id}>
                <td className="py-3 text-slate-500 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="py-3">
                  <div className="font-semibold text-slate-900 dark:text-white">{log.userName}</div>
                  <div className="text-[11px] text-slate-500">{log.userEmail}</div>
                </td>
                <td className="py-3">{log.action}</td>
                <td className="py-3 font-mono text-slate-500">{log.resource}</td>
                <td className="py-3"><StatusBadge status={log.status} /></td>
                <td className="py-3 font-mono text-slate-500">{log.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
