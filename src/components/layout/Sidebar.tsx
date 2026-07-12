import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Settings, Users, Boxes } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loggedOut, selectIsAdmin } from '@/store/authSlice';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/squads', label: 'Squads', icon: Boxes },
  { to: '/people', label: 'People', icon: Users },
];

export function Sidebar() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isAdmin = useAppSelector(selectIsAdmin);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-primary/15 text-primary'
        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
    );

  const handleLogout = () => {
    dispatch(loggedOut());
    navigate('/');
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-red text-sm font-bold text-white">
          SD
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Squad Dynamics</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={linkClass}>
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}

        {isAdmin && (
          <NavLink to="/admin" className={linkClass}>
            <Settings className="h-4 w-4" />
            Admin
          </NavLink>
        )}
      </nav>

      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
