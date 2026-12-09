import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, Users, FolderKanban, CreditCard, ScrollText, ShieldCheck, Sparkles } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { activeTenant } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { to: '/app/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { to: '/app/workspaces', label: t('navWorkspaces'), icon: Building2 },
    { to: '/app/team', label: t('navTeam'), icon: Users },
    { to: '/app/projects', label: t('navProjects'), icon: FolderKanban },
    { to: '/app/billing', label: t('navBilling'), icon: CreditCard },
    { to: '/app/audit', label: t('navAudit'), icon: ScrollText },
    { to: '/app/security', label: t('navSecurity'), icon: ShieldCheck },
  ];

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-slate-950/60 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-72 flex flex-col justify-between bg-white dark:bg-[#0B1120] border-r border-slate-200 dark:border-slate-800/80 transition-transform duration-200 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div>
          <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800/80">
            <BrandLogo className="w-9 h-9 shrink-0" />
            <div className="leading-tight">
              <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white">TenantOS</div>
              <div className="text-[11px] font-medium text-indigo-600 dark:text-sky-400">{t('brandSubtitle')}</div>
            </div>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4">
          <div className="rounded-xl p-3.5 bg-gradient-to-br from-indigo-500/10 via-sky-500/10 to-purple-500/10 border border-indigo-500/20 dark:border-indigo-400/20">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-sky-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tenant Isolation Active</span>
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Plan: {activeTenant?.plan || 'Enterprise'} Tier (Tenant: {activeTenant?.code || 'ACME-902'})
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
