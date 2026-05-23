import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';

import useAuthStore from '../../store/auth.store';

import {
  adminDashboardApi,
  managerDashboardApi,
  telecallerDashboardApi,
} from '../../api/dashboard.api';

import StatsCard from '../../components/cards/StatsCard';
import Loader from '../../components/loaders/Loader';

type StatItem = {
  title: string;
  value: number | string | undefined;
  icon: string;
  color: string;
};

const DashboardScreen = () => {
  const user = useAuthStore((state) => state.user);

  const getDashboardApi = () => {
    switch (user?.role) {
      case 'SUPER_ADMIN':
        return adminDashboardApi;
      case 'MANAGER':
        return managerDashboardApi;
      default:
        return telecallerDashboardApi;
    }
  };

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardApi(),
  });

  const dashboard = data?.data;

  const stats: StatItem[] = useMemo(() => {
    if (user?.role === 'SUPER_ADMIN') {
      return [
        { title: 'Managers', value: dashboard?.totalManagers, icon: 'M', color: '#2563eb' },
        { title: 'Telecallers', value: dashboard?.totalTelecallers, icon: 'T', color: '#7c3aed' },
        { title: 'Total DSR', value: dashboard?.totalHR, icon: 'D', color: '#f59e0b' },
        { title: 'Calls Today', value: dashboard?.totalCallsToday, icon: 'C', color: '#10b981' },
        { title: 'Follow Ups', value: dashboard?.teamFollowUps, icon: 'F', color: '#f59e0b' },
      ];
    }
    if (user?.role === 'MANAGER') {
      return [
        { title: 'Team Calls', value: dashboard?.teamCallsToday, icon: 'C', color: '#2563eb' },
        { title: 'Follow Ups', value: dashboard?.teamFollowUps, icon: 'F', color: '#f59e0b' },
        { title: 'DSR Submitted', value: dashboard?.dsrSubmitted, icon: 'D', color: '#10b981' },
        { title: 'Active Team', value: dashboard?.activeTelecallers, icon: 'A', color: '#7c3aed' },
      ];
    }
    return [
      { title: 'Calls Made', value: dashboard?.callsMade, icon: 'C', color: '#2563eb' },
      { title: 'Follow Ups', value: dashboard?.followUps, icon: 'F', color: '#f59e0b' },
      { title: 'Converted', value: dashboard?.converted, icon: 'V', color: '#10b981' },
      { title: 'Not Answered', value: dashboard?.notAnswered, icon: 'N', color: '#ef4444' },
    ];
  }, [user?.role, dashboard]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const roleLabel = useMemo(() => {
    switch (user?.role) {
      case 'SUPER_ADMIN':
        return 'Super Admin';
      case 'MANAGER':
        return 'Manager';
      case 'TELECALLER':
        return 'Telecaller';
      case 'HR':
        return 'HR';
      default:
        return 'User';
    }
  }, [user?.role]);

  const initials = useMemo(() => {
    const name: string = user?.name || user?.phone || 'U';
    return name
      .split(' ')
      .map((p: string) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [user]);

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-full bg-slate-100 pb-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-4 pb-16">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />

        <div className="flex items-center">
          <div className="flex-1">
            <p className="text-sm text-white/75">{greeting},</p>
            <p className="mt-0.5 truncate text-[22px] font-bold text-white">
              {user?.name || 'Welcome back'}
            </p>
            <span className="mt-2 inline-flex items-center self-start rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {roleLabel}
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/20 text-base font-bold text-white">
            {initials}
          </div>
        </div>

        <div className="mt-6 flex items-center rounded-2xl border border-white/15 bg-white/10 px-3 py-3.5">
          {[0, 1, 2].map((i, idx, arr) => (
            <div key={i} className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col items-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
                  {['Today', 'Pending', 'Done'][i]}
                </p>
                <p className="mt-1 text-[22px] font-extrabold text-white">
                  {stats[i]?.value ?? '—'}
                </p>
                <p className="mt-0.5 text-[11px] text-white/65">{stats[i]?.title}</p>
              </div>
              {idx < arr.length - 1 ? <span className="h-9 w-px bg-white/15" /> : null}
            </div>
          ))}
        </div>
      </div>

      {/* Stats grid */}
      <div className="px-4">
        <div className="mt-5 mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Overview</h2>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-blue-600 disabled:opacity-50"
            disabled={isRefetching}
          >
            <RefreshCw size={14} className={isRefetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {stats.map((s) => (
            <StatsCard key={s.title} title={s.title} value={s.value} icon={s.icon} color={s.color} />
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-4">
        <h2 className="mt-5 mb-3 text-base font-bold text-slate-900">Quick Actions</h2>
        <div className="flex justify-between rounded-2xl bg-white p-4 shadow-sm">
          <QuickAction label="Attendance" color="#2563eb" icon="A" />
          <QuickAction label="DSR" color="#10b981" icon="D" />
          <QuickAction label="Calls" color="#f59e0b" icon="C" />
          <QuickAction label="Reports" color="#7c3aed" icon="R" />
        </div>
      </div>
    </div>
  );
};

const QuickAction = ({
  label,
  color,
  icon,
}: {
  label: string;
  color: string;
  icon: string;
}) => (
  <button className="flex flex-1 flex-col items-center">
    <div
      className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-extrabold"
      style={{ backgroundColor: `${color}1A`, color }}
    >
      {icon}
    </div>
    <span className="text-xs font-semibold text-slate-900">{label}</span>
  </button>
);

export default DashboardScreen;
