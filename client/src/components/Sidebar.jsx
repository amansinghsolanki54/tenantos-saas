import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  FolderKanban,
  CreditCard,
  ScrollText,
  ShieldCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { activeTenant } = useAuth();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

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
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 flex flex-col justify-between bg-white dark:bg-[#0B1120] border-r border-slate-200 dark:border-slate-800/80 transition-all duration-200 ${
          collapsed ? 'lg:w-20' : 'w-72'
        } ${mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
            <Link to="/app/dashboard" className="flex items-center gap-3 min-w-0">
              <BrandLogo className="w-9 h-9 shrink-0" />
              {!collapsed && (
                <div className="leading-tight truncate">
                  <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                    TenantOS
                  </div>
                  <div className="text-[11px] font-medium text-indigo-600 dark:text-sky-400 truncate">
                    {t('brandSubtitle')}
                  </div>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle sidebar width"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <nav className="p-3 space-y-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'} py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-3">
          <Link
            to="/app/billing"
            onClick={() => setMobileOpen(false)}
            title={
              collapsed
                ? `Plan: ${activeTenant?.plan || 'Enterprise'} (${activeTenant?.code || 'ACME-902'})`
                : undefined
            }
            className="block rounded-xl p-3 bg-gradient-to-br from-indigo-500/10 via-sky-500/10 to-purple-500/10 border border-indigo-500/20 dark:border-indigo-400/20 hover:border-indigo-500/50 transition"
          >
            <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} text-xs font-semibold text-indigo-600 dark:text-sky-400`}>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {!collapsed && <span>Tenant Isolation Active</span>}
              </span>
              {!collapsed && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
            </div>
            {!collapsed && (
              <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-1.5">
                Plan: {activeTenant?.plan || 'Enterprise'} Tier (Tenant: {activeTenant?.code || 'ACME-902'})
              </p>
            )}
          </Link>
        </div>
      </aside>
    </>
  );
}
