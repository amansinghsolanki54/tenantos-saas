import { useEffect, useState } from 'react';
import { Building2, Plus, Trash2, ArrowRightLeft, Search, Copy, Check, FolderKanban, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import NewWorkspaceModal from '../components/NewWorkspaceModal';
import StatusBadge from '../components/StatusBadge';

export default function WorkspacesPage() {
  const { activeTenant, user, switchWorkspace, refreshAuth } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('All');
  const [copiedId, setCopiedId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadWorkspaces = async () => {
    try {
      const { data } = await api.get('/tenants/workspaces');
      setWorkspaces(data.workspaces);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load workspaces.');
    }
  };

  useEffect(() => {
    loadWorkspaces();
  }, [activeTenant?.tenantId]);

  const handleCopyTenantId = (tenantId) => {
    navigator.clipboard.writeText(tenantId);
    setCopiedId(tenantId);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const handleDeleteCurrent = async () => {
    if (!confirm(`Delete workspace "${activeTenant.name}" permanently?`)) return;
    setErrorMsg('');
    try {
      const { data } = await api.delete('/tenants/current');
      localStorage.setItem('tenantos_token', data.token);
      localStorage.setItem('tenantos_active_tenant', data.fallbackTenantId);
      await refreshAuth();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to delete workspace.');
    }
  };

  const filteredWorkspaces = workspaces.filter((ws) => {
    const matchesSearch = `${ws.name} ${ws.tenantId} ${ws.code}`.toLowerCase().includes(search.toLowerCase());
    const matchesPlan = planFilter === 'All' || ws.plan === planFilter;
    return matchesSearch && matchesPlan;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Tenants &amp; Workspaces</h1>
          <p className="text-xs text-slate-500">
            Each tenant workspace is strictly isolated via mandatory indexed tenantId schemas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workspaces..."
              className="pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
            />
          </div>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="All">All Plans</option>
            <option value="Free">Free</option>
            <option value="Pro">Pro</option>
            <option value="Enterprise">Enterprise</option>
          </select>
          {user?.role === 'Owner' && workspaces.length > 1 && (
            <button
              onClick={handleDeleteCurrent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-500 text-xs font-semibold hover:bg-rose-500/10"
            >
              <Trash2 className="w-4 h-4" /> Delete Current
            </button>
          )}
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> New Workspace
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
          {errorMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredWorkspaces.map((ws) => {
          const isCurrent = ws.tenantId === activeTenant?.tenantId;
          return (
            <div
              key={ws.tenantId}
              className={`p-5 rounded-2xl border bg-white dark:bg-[#1E293B]/70 ${
                isCurrent ? 'border-indigo-500 ring-1 ring-indigo-500/40' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-500 shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white truncate">{ws.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs font-mono text-slate-500 truncate">{ws.tenantId}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyTenantId(ws.tenantId)}
                        className="text-slate-400 hover:text-indigo-500"
                        title="Copy tenantId"
                      >
                        {copiedId === ws.tenantId ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                <StatusBadge status={ws.status} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                <div>
                  <div className="text-slate-400">Role</div>
                  <div className="font-semibold">{ws.role}</div>
                </div>
                <div>
                  <div className="text-slate-400">Plan</div>
                  <div className="font-semibold">{ws.plan}</div>
                </div>
                <div>
                  <div className="text-slate-400">Seats</div>
                  <div className="font-semibold">
                    {ws.membersCount}/{ws.maxUsers}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span className="inline-flex items-center gap-1">
                  <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
                  {ws.projectsCount ?? 0} projects
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {ws.isolationSla || '99.98%'} SLA
                </span>
              </div>

              <button
                disabled={isCurrent}
                onClick={() => switchWorkspace(ws.tenantId)}
                className="mt-4 w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white disabled:opacity-60 transition"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                {isCurrent ? 'Current Active Context' : 'Switch Scoped Token'}
              </button>
            </div>
          );
        })}
      </div>

      <NewWorkspaceModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onCreated={loadWorkspaces} />
    </div>
  );
}
