import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  Building2,
  LogOut,
  Shield,
  Menu,
  Check,
  X,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../i18n/translations';

export default function TopNavbar({ onOpenSidebar }) {
  const { user, activeTenant, workspaces, switchWorkspace, signout, globalSearch, setGlobalSearch } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const [wsOpen, setWsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(true);

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  const closeAllMenus = () => {
    setWsOpen(false);
    setLangOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  };

  const handleSwitchWorkspace = async (tenantId) => {
    setWsOpen(false);
    if (tenantId === activeTenant?.tenantId) return;
    await switchWorkspace(tenantId);
  };

  const handleSignOut = async () => {
    await signout();
    navigate('/auth?mode=signin');
  };

  const notifications = [
    {
      id: 'iso',
      title: 'Tenant Isolation Verified',
      desc: `Strict tenantId filtering active for ${activeTenant?.tenantId || 'tenant_acme_902'}.`,
      tone: 'emerald',
    },
    {
      id: 'rbac',
      title: 'RBAC Context Scoped',
      desc: `Active session role: ${user?.role || 'Owner'} (${activeTenant?.plan || 'Enterprise'} Tier).`,
      tone: 'indigo',
    },
  ];

  return (
    <header className="h-16 px-4 lg:px-6 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative">
          <button
            onClick={() => {
              const next = !wsOpen;
              closeAllMenus();
              setWsOpen(next);
            }}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-indigo-500 transition"
          >
            <Building2 className="w-4 h-4 text-indigo-500" />
            <span className="truncate max-w-[160px] sm:max-w-[230px]">
              {activeTenant?.name || 'Acme Corp'} (Tenant: {activeTenant?.code || 'ACME-902'})
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {wsOpen && (
            <div className="absolute left-0 mt-2 w-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-2 z-50">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Authorized Tenant Workspaces
              </div>
              {workspaces.map((ws) => (
                <button
                  key={ws.tenantId}
                  onClick={() => handleSwitchWorkspace(ws.tenantId)}
                  className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">{ws.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {ws.code} • {ws.role} • {ws.plan}
                    </div>
                  </div>
                  {ws.tenantId === activeTenant?.tenantId && <Check className="w-4 h-4 text-emerald-500" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="hidden md:flex flex-1 max-w-md relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full pl-10 pr-8 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {globalSearch && (
          <button
            type="button"
            onClick={() => setGlobalSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative">
          <button
            onClick={() => {
              const next = !langOpen;
              closeAllMenus();
              setLangOpen(next);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500"
          >
            <span>{currentLang.flag}</span>
            <span className="hidden sm:inline">{currentLang.label}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {langOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLang(l.code);
                    setLangOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <span>
                    {l.flag} {l.label}
                  </span>
                  {lang === l.code && <Check className="w-3.5 h-3.5 text-indigo-500" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-400 hover:border-indigo-500 transition"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        <div className="relative">
          <button
            onClick={() => {
              const next = !notifOpen;
              closeAllMenus();
              setNotifOpen(next);
            }}
            className="relative p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-500"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-3 z-50 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">Security &amp; Isolation Alerts</span>
                {unreadNotifs && (
                  <button
                    type="button"
                    onClick={() => setUnreadNotifs(false)}
                    className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Mark read
                  </button>
                )}
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-2.5 rounded-lg border ${
                    n.tone === 'emerald'
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                  }`}
                >
                  <div className="font-semibold">{n.title}</div>
                  <div className="mt-0.5 opacity-90">{n.desc}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              const next = !profileOpen;
              closeAllMenus();
              setProfileOpen(next);
            }}
            className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-indigo-500"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-sky-500 text-white text-xs font-bold flex items-center justify-center">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="hidden xl:block text-left leading-tight">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">{user?.name || 'Aman Singh'}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {user?.role === 'Owner' ? 'Owner - Admin' : user?.role}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50">
              <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{user?.name}</div>
                <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
              </div>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/app/security');
                }}
                className="w-full px-3 py-2 text-left text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Shield className="w-3.5 h-3.5" /> {t('navSecurity')}
              </button>
              <button
                onClick={handleSignOut}
                className="w-full px-3 py-2 text-left text-xs flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <LogOut className="w-3.5 h-3.5" /> {t('signOut')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
