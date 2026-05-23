import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import useAuthStore from '../../store/auth.store';

const roleLabel = (role?: string) => {
  switch (role) {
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
};

const ProfileScreen = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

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

  const confirmLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-full bg-slate-100 pb-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-3 pb-16 text-center">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />

        <p className="mb-4 text-left text-lg font-bold text-white">Profile</p>

        <div className="relative mx-auto h-[92px] w-[92px]">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-3xl font-extrabold text-blue-900 shadow-lg">
            {initials}
          </div>
          <span className="absolute bottom-1 right-1 h-[18px] w-[18px] rounded-full border-[3px] border-blue-900 bg-emerald-400" />
        </div>

        <p className="mt-3.5 truncate text-[22px] font-bold text-white">
          {user?.name || 'Unknown User'}
        </p>

        <span className="mt-2 inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
          <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {roleLabel(user?.role)}
        </span>
      </div>

      {/* Account info */}
      <div className="-mt-10 px-4">
        <h3 className="ml-1 mt-6 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
          Account Information
        </h3>
        <div className="rounded-2xl bg-white px-4 py-1 shadow-sm">
          <InfoRow label="Full Name" value={user?.name} icon="N" color="#2563eb" />
          <Divider />
          <InfoRow label="Phone" value={user?.phone} icon="P" color="#10b981" />
          <Divider />
          <InfoRow label="Role" value={roleLabel(user?.role)} icon="R" color="#7c3aed" />
          {user?.email ? (
            <>
              <Divider />
              <InfoRow label="Email" value={user?.email} icon="E" color="#f59e0b" />
            </>
          ) : null}
        </div>

        <h3 className="ml-1 mt-6 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
          Preferences
        </h3>
        <div className="rounded-2xl bg-white px-4 py-1 shadow-sm">
          <ActionRow label="Edit Profile" icon="E" color="#2563eb" />
          <Divider />
          <ActionRow label="Change Password" icon="K" color="#7c3aed" />
          <Divider />
          <ActionRow label="Notifications" icon="B" color="#f59e0b" />
          <Divider />
          <ActionRow label="Help & Support" icon="?" color="#10b981" />
        </div>

        <button
          onClick={confirmLogout}
          className="mt-6 w-full rounded-2xl border border-red-100 bg-white py-4 text-[15px] font-bold tracking-wide text-red-600 transition hover:bg-red-50"
        >
          Log Out
        </button>

        <p className="mt-4 text-center text-xs text-slate-400">Version 1.0.0</p>
      </div>
    </div>
  );
};

const InfoRow = ({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value?: string;
  icon: string;
  color: string;
}) => (
  <div className="flex items-center py-3.5">
    <div
      className="mr-3.5 flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[15px] font-extrabold"
      style={{ backgroundColor: `${color}1A`, color }}
    >
      {icon}
    </div>
    <div className="flex-1">
      <p className="mb-0.5 text-xs font-semibold text-slate-500">{label}</p>
      <p className="truncate text-[15px] font-semibold text-slate-900">{value || '—'}</p>
    </div>
  </div>
);

const ActionRow = ({
  label,
  icon,
  color,
}: {
  label: string;
  icon: string;
  color: string;
}) => (
  <button className="flex w-full items-center py-3.5">
    <div
      className="mr-3.5 flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[15px] font-extrabold"
      style={{ backgroundColor: `${color}1A`, color }}
    >
      {icon}
    </div>
    <div className="flex-1 text-left">
      <p className="text-[15px] font-semibold text-slate-900">{label}</p>
    </div>
    <span className="ml-1.5 text-2xl text-slate-300">›</span>
  </button>
);

const Divider = () => <div className="ml-[52px] h-px bg-slate-200" />;

export default ProfileScreen;
