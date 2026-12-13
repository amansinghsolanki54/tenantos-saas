import { useEffect, useState } from 'react';
import { UserPlus, Copy, Ban, CheckCircle2, Search } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import UpgradePlanModal from '../components/UpgradePlanModal';

export default function TeamPage() {
  const { user, activeTenant } = useAuth();
  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [limits, setLimits] = useState({ currentCount: 0, maxUsers: 5, plan: 'Free' });
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Member');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [upgradeModal, setUpgradeModal] = useState({ open: false, message: '' });
  const [inviteMsg, setInviteMsg] = useState('');
  const canManage = ['Owner', 'Admin'].includes(user?.role);

  const loadTeam = async () => {
    const { data } = await api.get('/team');
    setMembers(data.members);
    setInvites(data.invites);
    setLimits(data.limits);
  };

  useEffect(() => { loadTeam(); }, [activeTenant?.tenantId]);

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteMsg('');
    try {
      const { data } = await api.post('/team/invite', { email, role });
      setEmail('');
      setInviteMsg(data.inviteLink ? `Invite created! Share link: ${window.location.origin}${data.inviteLink}` : data.message);
      loadTeam();
    } catch (err) {
      if (err.response?.data?.code === 'PLAN_LIMIT_REACHED') setUpgradeModal({ open: true, message: err.response.data.message });
      else alert(err.response?.data?.message || 'Invite failed.');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try { await api.patch(`/team/${userId}/role`, { role: newRole }); loadTeam(); }
    catch (err) { alert(err.response?.data?.message || 'Role update failed.'); }
  };

  const handleToggleStatus = async (userId) => {
    try { await api.patch(`/team/${userId}/status`); loadTeam(); }
    catch (err) { alert(err.response?.data?.message || 'Status update failed.'); }
  };

  const filteredMembers = members.filter((m) => {
    const matchesSearch = `${m.name} ${m.email}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' || m.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Team Members & RBAC</h1>
          <p className="text-xs text-slate-500">Seat Usage: {limits.currentCount} / {limits.maxUsers} ({limits.plan} Tier)</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search members..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="All">All Roles</option>
            <option value="Owner">Owner</option>
            <option value="Admin">Admin</option>
            <option value="Member">Member</option>
          </select>
        </div>
      </div>

      {canManage && (
        <form onSubmit={handleInvite} className="p-5 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@company.com" className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
            <option value="Member">Member</option>
            <option value="Admin">Admin</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold">
            <UserPlus className="w-4 h-4" /> Invite Member
          </button>
        </form>
      )}

      {inviteMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-500 flex items-center justify-between gap-2">
          <span className="truncate">{inviteMsg}</span>
          <button onClick={() => navigator.clipboard.writeText(inviteMsg)} className="shrink-0 flex items-center gap-1 font-semibold"><Copy className="w-3.5 h-3.5" /> Copy</button>
        </div>
      )}

      <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="pb-3 font-medium">Name</th>
              <th className="pb-3 font-medium">Email</th>
              <th className="pb-3 font-medium">Role</th>
              <th className="pb-3 font-medium">Status</th>
              {canManage && <th className="pb-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {filteredMembers.map((m) => (
              <tr key={m._id}>
                <td className="py-3 font-semibold text-slate-900 dark:text-white">{m.name}</td>
                <td className="py-3 text-slate-500">{m.email}</td>
                <td className="py-3">
                  {canManage && m._id !== user?.id ? (
                    <select value={m.role} onChange={(e) => handleRoleChange(m._id, e.target.value)} className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <option value="Member">Member</option>
                      <option value="Admin">Admin</option>
                      {user?.role === 'Owner' && <option value="Owner">Owner</option>}
                    </select>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-500 font-medium">{m.role}</span>
                  )}
                </td>
                <td className="py-3">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium ${m.isActive ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}`}>
                    {m.isActive ? <CheckCircle2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                    {m.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                {canManage && (
                  <td className="py-3 text-right">
                    {m._id !== user?.id && <button onClick={() => handleToggleStatus(m._id)} className="text-xs font-medium text-slate-500 hover:text-rose-500">{m.isActive ? 'Deactivate' : 'Reactivate'}</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {invites.length > 0 && (
        <div className="rounded-2xl p-5 bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold mb-3">Pending Invites ({invites.length})</h3>
          <div className="space-y-2 text-xs">
            {invites.map((inv) => (
              <div key={inv._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                <div><span className="font-medium">{inv.email}</span><span className="ml-2 text-slate-500">({inv.role})</span></div>
                {canManage && <button onClick={async () => { await api.delete(`/team/invite/${inv._id}`); loadTeam(); }} className="text-rose-500 hover:underline">Revoke</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      <UpgradePlanModal isOpen={upgradeModal.open} message={upgradeModal.message} onClose={() => setUpgradeModal({ open: false, message: '' })} />
    </div>
  );
}
