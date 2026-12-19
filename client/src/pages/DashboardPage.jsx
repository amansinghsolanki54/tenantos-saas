import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FolderKanban, Activity, Crown, ShieldCheck, Plus, Search, RefreshCw, ArrowUpRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';
import NewWorkspaceModal from '../components/NewWorkspaceModal';

export default function DashboardPage() {
  const { user, activeTenant, globalSearch, switchWorkspace } = useAuth();
  const { t } = useLanguage();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState('');
  const [chartMetric, setChartMetric] = useState('all');
  const [wsSearch, setWsSearch] = useState('');
  const [newWsModal, setNewWsModal] = useState(false);

  const loadOverview = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    try {
      const { data } = await api.get('/dashboard/overview');
      setOverview(data);
      setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [activeTenant?.tenantId]);

  if (loading || !overview) {
    return (
      <div className="grid gap-4 animate-pulse">
        <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  const { kpis, analyticsSeries, recentAuditLogs, workspaceOverview } = overview;
  const filteredLogs = recentAuditLogs.filter((log) =>
    globalSearch ? `${log.action} ${log.userName} ${log.userEmail}`.toLowerCase().includes(globalSearch.toLowerCase()) : true
  );
  const filteredWorkspaces = workspaceOverview.filter((ws) =>
    `${ws.name} ${ws.tenantId} ${ws.plan}`.toLowerCase().includes((wsSearch || globalSearch).toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('welcomeBack')}, {user?.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-sky-300 border border-indigo-500/20">
              Tenant: {activeTenant?.name} • Role: {user?.role} • ID: {activeTenant?.tenantId}
            </span>
            {lastSynced && <span className="text-[11px] text-slate-400">Synced at {lastSynced}</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
            <ShieldCheck className="w-4 h-4" />
            {t('statusIsolated')} • {t('activeUsersLabel')}: {kpis.activeMembers}/{kpis.maxUsers}
          </span>
          <button
            onClick={() => loadOverview(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium hover:border-indigo-500 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('kpiActiveMembers')}</span>
            <Users className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{kpis.activeMembers}</div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {kpis.pendingInvites} {t('kpiPendingInvites')}
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('kpiProjectsTasks')}</span>
            <FolderKanban className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {kpis.totalProjects + kpis.totalTasks}
          </div>
          <div className="mt-1 text-xs text-emerald-500">
            {kpis.completedProjects + kpis.completedTasks} {t('kpiCompleted')}
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('kpiApiRequests')}</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {(kpis.apiRequestsMonthly / 1000).toFixed(1)}K / Mo
          </div>
          <div className="mt-1 text-xs text-emerald-500">
            {kpis.isolationSla} {t('kpiIsolationSla')}
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('kpiSubscriptionPlan')}</span>
            <Crown className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{kpis.plan} Pro</div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('kpiRenews')}</div>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">{t('chartTitle')}</h2>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
              {[
                { id: 'all', label: 'All' },
                { id: 'tasks', label: 'Tasks' },
                { id: 'api', label: 'API' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setChartMetric(tab.id)}
                  className={`px-2.5 py-1 rounded-md transition ${
                    chartMetric === tab.id ? 'bg-white dark:bg-slate-900 text-indigo-500 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Legend />
                {(chartMetric === 'all' || chartMetric === 'tasks') && (
                  <Line type="monotone" dataKey="completedTasks" name="Completed Tasks" stroke="#38BDF8" strokeWidth={2.5} />
                )}
                {(chartMetric === 'all' || chartMetric === 'api') && (
                  <Line type="monotone" dataKey="apiCallsK" name="API Requests (K)" stroke="#6366F1" strokeWidth={2.5} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">{t('recentAuditTitle')}</h2>
            <Link to="/app/audit" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="pb-2.5 font-medium">{t('colTimestamp')}</th>
                  <th className="pb-2.5 font-medium">{t('colUser')}</th>
                  <th className="pb-2.5 font-medium">{t('colAction')}</th>
                  <th className="pb-2.5 font-medium">{t('colStatus')}</th>
                  <th className="pb-2.5 font-medium">{t('colIpAddress')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No matching audit events found.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log._id}>
                      <td className="py-2.5 text-slate-500 whitespace-nowrap pr-3">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 font-medium text-slate-800 dark:text-slate-200 pr-3">{log.userName}</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300 pr-3">{log.action}</td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge status={log.status} />
                      </td>
                      <td className="py-2.5 font-mono text-slate-500">{log.ipAddress}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">{t('workspaceOverviewTitle')}</h2>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={wsSearch}
                onChange={(e) => setWsSearch(e.target.value)}
                placeholder="Filter workspaces..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
              />
            </div>
            <button
              onClick={() => setNewWsModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> {t('newWorkspaceBtn').replace('+ ', '')}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="pb-2.5 font-medium">{t('colWorkspace')}</th>
                <th className="pb-2.5 font-medium">{t('colTenantId')}</th>
                <th className="pb-2.5 font-medium">{t('colPlan')}</th>
                <th className="pb-2.5 font-medium">{t('colMembers')}</th>
                <th className="pb-2.5 font-medium">{t('colProjects')}</th>
                <th className="pb-2.5 font-medium">{t('colStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filteredWorkspaces.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No matching workspaces found.
                  </td>
                </tr>
              ) : (
                filteredWorkspaces.map((ws) => (
                  <tr
                    key={ws.tenantId}
                    onClick={() => switchWorkspace(ws.tenantId)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 font-semibold text-slate-900 dark:text-white">
                      {ws.name}
                      {ws.tenantId === activeTenant?.tenantId && (
                        <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-500">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 font-mono text-slate-500">{ws.tenantId}</td>
                    <td className="py-3">{ws.plan}</td>
                    <td className="py-3">
                      {ws.membersCount}/{ws.maxUsers}
                    </td>
                    <td className="py-3">{ws.projectsCount}</td>
                    <td className="py-3">
                      <StatusBadge status={ws.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewWorkspaceModal isOpen={newWsModal} onClose={() => setNewWsModal(false)} onCreated={() => loadOverview(true)} />
    </div>
  );
}
