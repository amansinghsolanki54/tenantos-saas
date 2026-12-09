import { Check, Crown } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BillingPage() {
  const { activeTenant, user, refreshAuth } = useAuth();
  const plans = [
    { name: 'Free', price: '$0', maxUsers: 5, features: ['Up to 5 team members', 'Shared-schema tenantId isolation', '7-day audit logs'] },
    { name: 'Pro', price: '$49', maxUsers: 25, features: ['Up to 25 team members', 'Advanced RBAC & email invites', '90-day audit retention'] },
    { name: 'Enterprise', price: '$199', maxUsers: 50, features: ['50+ team members', '99.98% Isolation SLA', 'Custom API key rotation'] },
  ];

  const handlePlanChange = async (plan) => {
    try { await api.patch('/tenants/plan', { plan }); await refreshAuth(); }
    catch (err) { alert(err.response?.data?.message || 'Only workspace Owners can modify billing.'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Billing & Subscription Plans</h1>
        <p className="text-xs text-slate-500">Current Workspace: {activeTenant?.name} ({activeTenant?.plan} Tier • Max {activeTenant?.maxUsers} users)</p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((p) => {
          const isCurrent = activeTenant?.plan === p.name;
          return (
            <div key={p.name} className={`p-6 rounded-2xl border bg-white dark:bg-[#1E293B]/70 flex flex-col justify-between ${isCurrent ? 'border-indigo-500 ring-1 ring-indigo-500/40' : 'border-slate-200 dark:border-slate-800'}`}>
              <div>
                <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{p.name}</h3>{isCurrent && <Crown className="w-5 h-5 text-amber-500" />}</div>
                <div className="text-3xl font-extrabold mt-2">{p.price}<span className="text-xs font-normal text-slate-500"> / mo</span></div>
                <ul className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {p.features.map((f) => (<li key={f} className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" />{f}</li>))}
                </ul>
              </div>
              <button disabled={isCurrent || user?.role !== 'Owner'} onClick={() => handlePlanChange(p.name)} className="mt-6 w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">
                {isCurrent ? 'Current Active Plan' : user?.role !== 'Owner' ? 'Owner Role Required' : `Switch to ${p.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
