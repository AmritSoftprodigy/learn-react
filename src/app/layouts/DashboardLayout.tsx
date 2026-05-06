import { NavLink, Outlet } from 'react-router-dom';
import { navigationItems } from '../../shared/config/navigation';
import { cn } from '../../shared/lib/cn';
import { Button } from '../../shared/ui';
import { useAuth } from '../providers/AuthProvider';

export const DashboardLayout = () => {
  const { user, logout } = useAuth();

  const visibleNavigation = navigationItems.filter((item) =>
    user ? item.roles.includes(user.role) : false,
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div>
            <p className="text-base font-semibold text-slate-900">RAG SAS</p>
            {user ? <p className="text-xs text-slate-600">Logged in as {user.role}</p> : null}
          </div>
          <Button variant="ghost" onClick={logout}>
            Logout
          </Button>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border border-slate-200 bg-white p-3">
          <nav className="flex flex-col gap-1">
            {visibleNavigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100',
                    isActive && 'bg-brand-50 text-brand-700',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <section className="min-h-[60vh]">
          <Outlet />
        </section>
      </div>
    </div>
  );
};
