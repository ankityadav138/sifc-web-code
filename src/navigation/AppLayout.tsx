import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Phone,
    CalendarCheck,
    FileText,
    BarChart3,
    Users,
    User,
    LogOut,
} from 'lucide-react';

import useAuthStore from '../store/auth.store';

type NavItem = {
    to: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    roles?: string[];

};

const NAV: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
    { to: '/calls', label: 'Calls', icon: Phone },
    { to: '/dsr', label: 'DSR', icon: FileText },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
    { to: '/manager', label: 'Manage Users', icon: Users, roles: ['SUPER_ADMIN', 'MANAGER'] },
    { to: '/telecallers', label: 'My Telecallers', icon: Users, roles: ['MANAGER'] },
    { to: '/profile', label: 'Profile', icon: User },
];

const ROLE_NAV: Record<string, string[]> = {
    SUPER_ADMIN: ['/dashboard', '/manager', '/reports', '/profile'],
    MANAGER: ['/dashboard', '/telecallers', '/dsr', '/profile'],
    TELECALLER: ['/dashboard', '/calls', '/dsr', '/profile'],
    HR: ['/dashboard', '/attendance', '/profile'],
};

const AppLayout = () => {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);

    const allowedPaths = user?.role ? ROLE_NAV[user.role] : undefined;
    const items = NAV.filter((n) => {
        if (allowedPaths) return allowedPaths.includes(n.to);
        return !n.roles || n.roles.includes(user?.role);
    });

    const onLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="flex min-h-screen bg-slate-100">
            {/* Sidebar (desktop) */}
            <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
                <div className="border-b border-slate-200 px-5 py-5">
                    <p className="text-lg font-extrabold text-slate-900">SIFC</p>
                    <p className="mt-0.5 text-xs text-slate-500">{user?.name || 'Welcome'}</p>
                </div>
                <nav className="flex-1 space-y-1 p-3">
                    {items.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-slate-600 hover:bg-slate-50'
                                }`
                            }
                        >
                            <Icon size={18} />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <button
                    onClick={onLogout}
                    className="m-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                    <LogOut size={18} />
                    Log out
                </button>
            </aside>

            {/* Content + bottom nav (mobile) */}
            <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
                <Outlet />
            </main>

            {/* Bottom nav (mobile) */}
            <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-200 bg-white md:hidden">
                {items.slice(0, 5).map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold ${isActive ? 'text-blue-600' : 'text-slate-500'
                            }`
                        }
                    >
                        <Icon size={20} />
                        {label}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
};

export default AppLayout;
