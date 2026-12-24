import { NavLink, Link } from 'react-router-dom';
import { ScanLine, LayoutDashboard, Truck, Building2, Pill, Upload, ScanSearch } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Verify', icon: ScanLine },
  { to: '/manufacturer', label: 'Manufacturer', icon: Building2 },
  { to: '/distributor', label: 'Distributor', icon: Truck },
  { to: '/pharmacy', label: 'Pharmacy', icon: Pill },
  { to: '/upload-proof', label: 'Add Proof', icon: Upload },
  { to: '/scanner', label: 'Scanner', icon: ScanSearch },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-white">
              <ScanLine className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              Medi<span className="text-cyan-600">Chain</span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-cyan-50 font-medium text-cyan-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
            <Link
              to="/scanner"
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-400 px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <ScanSearch className="h-4 w-4" />
              Scan Medicine
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="border-t border-slate-200 py-6">
        <p className="text-center text-sm text-slate-500">
          MediChain · Blockchain-based medicine authenticity & expiry tracking
        </p>
      </footer>
    </div>
  );
}
