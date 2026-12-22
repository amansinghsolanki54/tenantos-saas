import { Link } from 'react-router-dom';
import { ShieldCheck, Layers, Lock, Activity, ArrowRight, Check, Sun, Moon, Terminal, Globe } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const securityPillars = [
    'bcryptjs (12 salt rounds)',
    'httpOnly JWT + Scoped Switching',
    'Helmet HTTP Headers',
    'express-mongo-sanitize',
    'Auth Rate Limiting',
    'Indexed tenantId Isolation',
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="max-w-7xl w-full mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo />
          <div>
            <span className="font-bold text-lg tracking-tight">TenantOS</span>
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 font-medium">B2B SaaS</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          {user ? (
            <Link to="/app/dashboard" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold">
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link to="/auth?mode=signin" className="px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-200/60 dark:hover:bg-slate-800">
                Sign In
              </Link>
              <Link to="/auth?mode=signup" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold">
                Create Workspace
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-6">
            <ShieldCheck className="w-4 h-4" /> Shared-Schema Multi-Tenant Isolation • 99.98% SLA
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Enterprise Multi-Tenant Architecture,{' '}
            <span className="bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Isolated by Design.
            </span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Onboard organizations in seconds with cryptographic tenant-scoped JWTs, RBAC permissions, live audit trails, and strict MongoDB tenantId isolation.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/auth?mode=signup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/25"
            >
              Launch Free Organization <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/auth?mode=signin"
              className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold hover:border-indigo-500"
            >
              Explore Demo Tenants
            </Link>
          </div>
        </section>

        {/* Architecture & Security Pipeline Strip */}
        <section className="max-w-7xl mx-auto px-6 pb-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-500">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold">Strict Middleware Isolation Pipeline</div>
                <div className="text-xs font-mono text-indigo-500 mt-0.5">
                  verifyToken -&gt; verifyTenantContext (403 on mismatch) -&gt; checkRole
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {securityPillars.map((pill) => (
                <span
                  key={pill}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Layers,
              title: 'Mandatory tenantId Middleware',
              desc: 'Every API call passes verifyToken -> verifyTenantContext -> checkRole, blocking cross-tenant requests with 403 Forbidden.',
            },
            {
              icon: Lock,
              title: 'Zero-Trust RBAC & Switcher',
              desc: 'Instant workspace switching re-issues scoped JWTs while enforcing Owner, Admin, and Member permissions.',
            },
            {
              icon: Activity,
              title: 'Real-Time Security Audit Logs',
              desc: 'Every login, invite, role change, and blocked cross-tenant probe is captured with IP and timestamp.',
            },
          ].map((f) => (
            <div key={f.title} className="p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </section>

        <section className="max-w-7xl mx-auto px-6 py-14">
          <h2 className="text-3xl font-bold text-center mb-10">Transparent Tenant Pricing</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Free', price: '$0', desc: 'For early-stage teams testing isolation', items: ['Up to 5 team members', '10 active projects', '7-day audit log retention'] },
              { name: 'Pro', price: '$49', desc: 'For scaling B2B SaaS workspaces', items: ['Up to 25 team members', '100 active projects', '90-day audit retention & invites'] },
              { name: 'Enterprise', price: '$199', desc: 'For mission-critical organizations', items: ['50+ team members', '99.98% Isolation SLA', 'Dedicated API key rotation'] },
            ].map((tier, idx) => (
              <div
                key={tier.name}
                className={`p-6 rounded-2xl border ${
                  idx === 2
                    ? 'bg-gradient-to-b from-indigo-600/10 to-purple-600/5 border-indigo-500/40'
                    : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800'
                }`}
              >
                <h3 className="text-lg font-bold">{tier.name}</h3>
                <div className="text-3xl font-extrabold mt-2">
                  {tier.price}
                  <span className="text-xs font-normal text-slate-500"> / month</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{tier.desc}</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {tier.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/auth?mode=signup" className="mt-6 block text-center py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold">
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-indigo-500" />
            <span>TenantOS Multi-Tenant B2B SaaS • Supports EN, HI, ES, GU</span>
          </div>
          <div>Shared-Schema Isolation Architecture • MERN Stack</div>
        </div>
      </footer>
    </div>
  );
}
