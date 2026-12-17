import { useEffect, useState } from 'react';
import { Check, Crown, Users, ShieldCheck, Calendar, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BillingPage() {
  const { activeTenant, user, refreshAuth } = useAuth();
  const [annual, setAnnual] = useState(false);
  const [usage, setUsage] = useState({ currentCount: 0, maxUsers: activeTenant?.maxUsers || 5 });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [updatingPlan, setUpdatingPlan] = useState('');

  useEffect(() => {
    const loadUsage = async () => {
      try {
        const { data } = await api.get('/team');
        if (data?.limits) {
          setUsage({
            currentCount: data.limits.currentCount,
            maxUsers: data.limits.maxUsers,
          });
        }
      } catch {
        setUsage({ currentCount: 1, maxUsers: activeTenant?.maxUsers || 5 });
      }
    };
    loadUsage();
  }, [activeTenant?.tenantId, activeTenant?.plan]);

  const plans = [
    {
      name: 'Free',
      monthly: 0,
      maxUsers: 5,
      sla: '99.90%',
      features: ['Up to 5 team members', 'Shared-schema tenantId isolation', '7-day audit logs'],
    },
    {
      name: 'Pro',
      monthly: 49,
      maxUsers: 25,
      sla: '99.95%',
      features: ['Up to 25 team members', 'Advanced RBAC & email invites', '90-day audit retention'],
    },
    {
      name: 'Enterprise',
      monthly: 199,
      maxUsers: 50,
      sla: '99.98%',
      features: ['50+ team members', '99.98% Isolation SLA', 'Custom API key rotation'],
    },
  ];

  const handlePlanChange = async (plan) => {
    setFeedback({ type: '', text: '' });
    setUpdatingPlan(plan);
    try {
      await api.patch('/tenants/plan', { plan });
      await refreshAuth();
      setFeedback({ type: 'success', text: `Successfully switched workspace to ${plan} Tier.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Only workspace Owners can modify billing.',
      });
    } finally {
      setUpdatingPlan('');
    }
  };

  const seatPct = Math.min(100, Math.round((usage.currentCount / Math.max(usage.maxUsers, 1)) * 100));
  const renewalFormatted = activeTenant?.renewalDate
    ? new Date(activeTenant.renewalDate).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
    : 'Jan 05, 2027';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Billing &amp; Subscription Plans</h1>
          <p className="text-xs text-slate-500">
            Manage seat quotas and tenant tier for {activeTenant?.name} ({activeTenant?.code})
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-3 py-1.5 rounded-lg transition ${
              !annual ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-white shadow' : 'text-slate-500'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
              annual ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-white shadow' : 'text-slate-500'
            }`}
          >
            Annual <span className="text-[10px] text-emerald-500 font-semibold">-20%</span>
          </button>
        </div>
      </div>

      {/* Current Subscription & Seat Quota Summary */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 grid md:grid-cols-3 gap-5 items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-500">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Active Plan</div>
            <div className="font-bold text-base text-slate-900 dark:text-white">
              {activeTenant?.plan || 'Enterprise'} Tier
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <Calendar className="w-3 h-3" /> Renews {renewalFormatted}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Users className="w-3.5 h-3.5 text-sky-500" /> Seat Utilization
            </span>
            <span className="font-semibold">
              {usage.currentCount} / {usage.maxUsers} ({seatPct}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                seatPct >= 80 ? 'bg-amber-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${seatPct}%` }}
            />
          </div>
        </div>

        <div className="flex md:justify-end">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" /> {activeTenant?.isolationSla || '99.98%'} Isolation SLA
          </span>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-xl text-xs border ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((p) => {
          const isCurrent = activeTenant?.plan === p.name;
          const displayPrice = annual ? Math.round(p.monthly * 0.8) : p.monthly;
          return (
            <div
              key={p.name}
              className={`p-6 rounded-2xl border bg-white dark:bg-[#1E293B]/70 flex flex-col justify-between ${
                isCurrent ? 'border-indigo-500 ring-1 ring-indigo-500/40' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  {isCurrent && <Crown className="w-5 h-5 text-amber-500" />}
                </div>
                <div className="text-3xl font-extrabold mt-2">
                  ${displayPrice}
                  <span className="text-xs font-normal text-slate-500"> / mo</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Up to {p.maxUsers} users • {p.sla} SLA
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                disabled={isCurrent || user?.role !== 'Owner' || updatingPlan === p.name}
                onClick={() => handlePlanChange(p.name)}
                className="mt-6 w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
              >
                {updatingPlan === p.name
                  ? 'Updating Plan...'
                  : isCurrent
                  ? 'Current Active Plan'
                  : user?.role !== 'Owner'
                  ? 'Owner Role Required'
                  : `Switch to ${p.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
