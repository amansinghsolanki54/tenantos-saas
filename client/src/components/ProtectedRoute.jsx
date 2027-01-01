import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';
import BrandLogo from './BrandLogo';

export default function ProtectedRoute() {
  const { user, activeTenant, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200">
        <BrandLogo className="w-12 h-12 animate-pulse" />
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <span>Verifying tenant isolation context...</span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth?mode=signin" replace />;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar onOpenSidebar={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <Outlet />
        </main>
        <footer className="px-4 lg:px-6 py-2.5 border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#0B1120]/60 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>
              Isolated Tenant: <strong className="font-mono text-slate-700 dark:text-slate-300">{activeTenant?.tenantId}</strong> • Role:{' '}
              <strong className="text-indigo-500">{user?.role}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-slate-400">{location.pathname}</span>
            <Link to="/app/audit" className="text-indigo-500 hover:underline font-medium">
              View Audit Trail
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
