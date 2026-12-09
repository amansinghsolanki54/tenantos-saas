import { useState } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UpgradePlanModal({ isOpen, onClose, message }) {
  const { activeTenant, refreshAuth } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleUpgrade = async (plan) => {
    setLoading(true);
    try {
      await api.patch('/tenants/plan', { plan });
      await refreshAuth();
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Only workspace Owners can upgrade plans.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-indigo-500 font-semibold"><Sparkles className="w-5 h-5" /><span>Upgrade Tenant Plan</span></div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200"><X className="w-5 h-5" /></button>
        </div>

        {message && <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-300">{message}</div>}

        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { name: 'Pro', price: '$49/mo', users: 'Up to 25 members', sla: '99.95% SLA' },
            { name: 'Enterprise', price: '$199/mo', users: '50+ members', sla: '99.98% Isolation SLA' },
          ].map((tier) => (
            <div key={tier.name} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">{tier.name} Tier</h4>
                <div className="text-2xl font-extrabold text-indigo-500 mt-1">{tier.price}</div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> {tier.users}</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> {tier.sla}</li>
                </ul>
              </div>
              <button disabled={loading || activeTenant?.plan === tier.name} onClick={() => handleUpgrade(tier.name)} className="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">
                {activeTenant?.plan === tier.name ? 'Current Plan' : `Select ${tier.name}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
