import { useEffect, useState } from 'react';
import { Building2, Plus, Trash2, ArrowRightLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import NewWorkspaceModal from '../components/NewWorkspaceModal';
import StatusBadge from '../components/StatusBadge';

export default function WorkspacesPage() {
  const { activeTenant, user, switchWorkspace, refreshAuth } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const loadWorkspaces = async () => {
    const { data } = await api.get('/tenants/workspaces');
    setWorkspaces(data.workspaces);
  };

  useEffect(() => { loadWorkspaces(); }, [activeTenant?.tenantId]);

  const handleDeleteCurrent = async () => {
    if (!confirm(`Delete workspace "${activeTenant.name}" permanently?`)) return;
    try {
      const { data } = await api.delete('/tenants/current');
      localStorage.setItem('tenantos_token', data.token);
      localStorage.setItem('tenantos_active_tenant', data.fallbackTenantId);
      await refreshAuth();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to delete workspace.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Tenants & Workspaces</h1>
          <p className="text-xs text-slate-500">Each tenant workspace is strictly isolated via mandatory indexed tenantId schemas.</p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'Owner' && workspaces.length > 1 && (
            <button onClick={handleDeleteCurrent} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-500 text-xs font-semibold hover:bg-rose-500/10">
              <Trash2 className="w-4 h-4" /> Delete Current
            </button>
          )}
          <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
            <Plus className="w-4 h-4" /> New Workspace
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {workspaces.map((ws) => {
          const isCurrent = ws.tenantId === activeTenant?.tenantId;
          return (
            <div key={ws.tenantId} className={`p-5 rounded-2xl border bg-white dark:bg-[#1E293B]/70 ${isCurrent ? 'border-indigo-500 ring-1 ring-indigo-500/40' : 'border-slate-200 dark:border-slate-800'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-500"><Building2 className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{ws.name}</h3>
                    <div className="text-xs font-mono text-slate-500">{ws.tenantId}</div>
                  </div>
                </div>
                <StatusBadge status={ws.status} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                <div><div className="text-slate-400">Role</div><div className="font-semibold">{ws.role}</div></div>
                <div><div className="text-slate-400">Plan</div><div className="font-semibold">{ws.plan}</div></div>
                <div><div className="text-slate-400">Seats</div><div className="font-semibold">{ws.membersCount}/{ws.maxUsers}</div></div>
              </div>

              <button disabled={isCurrent} onClick={() => switchWorkspace(ws.tenantId)} className="mt-4 w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white disabled:opacity-60 transition">
                <ArrowRightLeft className="w-3.5 h-3.5" /> {isCurrent ? 'Current Active Context' : 'Switch Scoped Token'}
              </button>
            </div>
          );
        })}
      </div>

      <NewWorkspaceModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onCreated={loadWorkspaces} />
    </div>
  );
}
