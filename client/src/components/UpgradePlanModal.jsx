import { useState } from 'react';
import { X, Sparkles, Check, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UpgradePlanModal({ isOpen, onClose, message }) {
  const { activeTenant, user, refreshAuth } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isOwner = user?.role === 'Owner';

  const handleUpgrade = async (plan) => {
    setError('');
    setLoadingPlan(plan);
    try {
      await api.patch('/tenants/plan', { plan });
      await refreshAuth();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Only workspace Owners can upgrade plans.');
    } finally {
      setLoadingPlan('');
    }
  };

  const tiers = [
    {
      name: 'Free',
      price: '$0/mo',
      users: 'Up to 5 members',
      sla: '99.90% SLA',
      extra: '7-day audit logs',
    },
    {
      name: 'Pro',
      price: '$49/mo',
      users: 'Up to 25 members',
      sla: '99.95% SLA',
      extra: '90-day audit retention',
      recommended: true,
    },
    {
      name: 'Enterprise',
      price: '$199/mo',
      users: '50+ members',
      sla: '99.98% Isolation SLA',
      extra: 'Custom API key rotation',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-indigo-500 font-semibold">
            <Sparkles className="w-5 h-5" />
            <span>Upgrade Tenant Plan</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
            {error}
          </div>
        )}

        {!isOwner && (
          <div className="mb-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Only the Workspace Owner can change subscription plans. Contact your Owner to upgrade.</span>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          {tiers.map((tier) => {
            const isCurrent = activeTenant?.plan === tier.name;
            return (
              <div
                key={tier.name}
                className={`p-4 rounded-xl border flex flex-col justify-between ${
                  tier.recommended
                    ? 'border-indigo-500/60 bg-indigo-500/5'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 dark:text-white">{tier.name} Tier</h4>
                    {tier.recommended && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500 text-white font-semibold">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="text-2xl font-extrabold text-indigo-500 mt-1">{tier.price}</div>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> {tier.users}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> {tier.sla}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> {tier.extra}
                    </li>
                  </ul>
                </div>
                <button
                  disabled={!!loadingPlan || isCurrent || !isOwner}
                  onClick={() => handleUpgrade(tier.name)}
                  className="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
                >
                  {loadingPlan === tier.name
                    ? 'Upgrading...'
                    : isCurrent
                    ? 'Current Plan'
                    : !isOwner
                    ? 'Owner Required'
                    : `Select ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
