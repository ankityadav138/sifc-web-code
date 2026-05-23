import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, FileText, Phone, RefreshCw, Users, X } from 'lucide-react';

import { getTeleCallerByManagerApi } from '../../api/users.api';
import { getUserCallsLogsApi } from '../../api/calls.api';
import useAuthStore from '../../store/auth.store';
import Loader from '../../components/loaders/Loader';

type Telecaller = {
  userId: string | undefined;
  _id?: string;
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  territory?: string;
  team?: string;
  isActive?: boolean;
  active?: boolean;
  // team-status fields (optional)
  callsToday?: number;
  totalCalls?: number;
  dsrSubmitted?: boolean;
  dsrStatus?: string;
  attendanceStatus?: string;
  isPunchedIn?: boolean;
  punchedIn?: boolean;
};

const initials = (name?: string) => {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
};

const extractList = (resp: any): Telecaller[] => {
  if (!resp) return [];
  if (Array.isArray(resp)) return resp;
  if (Array.isArray(resp.data)) return resp.data;
  if (Array.isArray(resp.users)) return resp.users;
  if (Array.isArray(resp.team)) return resp.team;
  if (Array.isArray(resp.telecallers)) return resp.telecallers;
  if (Array.isArray(resp.data?.users)) return resp.data.users;
  if (Array.isArray(resp.data?.team)) return resp.data.team;
  if (Array.isArray(resp.data?.telecallers)) return resp.data.telecallers;
  if (Array.isArray(resp.data?.data)) return resp.data.data;
  return [];
};

const TelecallerScreen = () => {
  const user = useAuthStore((s) => s.user);
  const [selected, setSelected] = useState<Telecaller | null>(null);

  const { data, isLoading, isFetching, refetch, error } = useQuery({
    queryKey: ['my-team-status', user?._id || user?.id],
    queryFn: () => getTeleCallerByManagerApi(),
  });

  const telecallers = useMemo(() => extractList(data), [data]);
  const activeCount = telecallers.filter(
    (t) => (t.isActive ?? t.active) !== false,
  ).length;

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-full bg-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">My Telecallers</h1>
            <p className="mt-1 text-sm text-slate-500">
              Telecallers assigned to you
            </p>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total" value={telecallers.length} accent="bg-blue-50 text-blue-600" />
          <StatCard label="Active" value={activeCount} accent="bg-emerald-50 text-emerald-600" />
          <StatCard
            label="Inactive"
            value={telecallers.length - activeCount}
            accent="bg-red-50 text-red-600"
          />
        </div>

        {/* Section header */}
        <div className="mt-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users size={18} />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">Team Status</p>
            <p className="text-xs text-slate-500">
              {telecallers.length} telecaller{telecallers.length === 1 ? '' : 's'} on your team
            </p>
          </div>
        </div>

        {error ? (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-600">
            {(error as any)?.response?.data?.message || 'Failed to load telecallers'}
          </p>
        ) : null}

        {/* List */}
        <div className="mt-4">
          {telecallers.length === 0 ? (
            <div className="rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-slate-200">
              <p className="text-[15px] font-bold text-slate-900">
                No telecallers assigned
              </p>
              <p className="mt-1 text-[13px] text-slate-500">
                Telecallers assigned to you will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {telecallers.map((t) => (
                <TelecallerCard
                  key={t._id || t.id}
                  item={t}
                  onClick={() => setSelected(t)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <TelecallerDetailModal
        item={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
};

const StatCard = ({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) => (
  <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
      {label}
    </p>
    <div className="mt-2 flex items-end justify-between">
      <p className="text-3xl font-extrabold text-slate-900">{value}</p>
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${accent}`}>
        {label}
      </span>
    </div>
  </div>
);

const TelecallerCard = ({
  item,
  onClick,
}: {
  item: Telecaller;
  onClick: () => void;
}) => {
  const isActive = (item.isActive ?? item.active) !== false;
  const punchedIn = item.isPunchedIn ?? item.punchedIn;
  const callsToday = item.callsToday ?? item.totalCalls;
  const dsrSubmitted =
    item.dsrSubmitted ??
    (item.dsrStatus ? item.dsrStatus.toLowerCase() === 'submitted' : undefined);

  const showStatusRow =
    callsToday !== undefined ||
    punchedIn !== undefined ||
    dsrSubmitted !== undefined;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <div className="flex">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold"
          style={{ backgroundColor: '#f59e0b1A', color: '#f59e0b' }}
        >
          {initials(item.name)}
        </div>

        <div className="ml-3 min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 flex-1 truncate text-[15px] font-extrabold text-slate-900">
              {item.name || 'Unnamed'}
            </p>
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}
            >
              <span
                className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                  isActive ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          {item.phone ? (
            <p className="mt-1 text-[12.5px] text-slate-500"> 📞 {item.phone}</p>
          ) : null}
          {item.email ? (
            <p className="mt-0.5 truncate text-[12.5px] text-slate-500">
              ✉ {item.email}
            </p>
          ) : null}
          {item.territory || item.team ? (
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              📍 {item.territory || item.team}
            </p>
          ) : null}
        </div>
      </div>

      {showStatusRow ? (
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
          <StatusPill
            icon={<CalendarCheck size={13} />}
            label={punchedIn ? 'Punched In' : 'Not Punched'}
            tone={punchedIn ? 'emerald' : 'slate'}
          />
          <StatusPill
            icon={<Phone size={13} />}
            label={`${callsToday ?? 0} call${(callsToday ?? 0) === 1 ? '' : 's'}`}
            tone="blue"
          />
          <StatusPill
            icon={<FileText size={13} />}
            label={dsrSubmitted ? 'DSR Done' : 'DSR Pending'}
            tone={dsrSubmitted ? 'emerald' : 'amber'}
          />
        </div>
      ) : null}
    </button>
  );
};

const toneClasses: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  slate: 'bg-slate-100 text-slate-500',
};

const StatusPill = ({
  icon,
  label,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  tone: keyof typeof toneClasses | string;
}) => (
  <div
    className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-bold ${
      toneClasses[tone] || toneClasses.slate
    }`}
  >
    {icon}
    <span className="truncate">{label}</span>
  </div>
);

const TelecallerDetailModal = ({
  item,
  onClose,
}: {
  item: Telecaller | null;
  onClose: () => void;
}) => {
  if (!item) return null;

  const isActive = (item.isActive ?? item.active) !== false;
  const punchedIn = item.isPunchedIn ?? item.punchedIn;
  const callsToday = item.callsToday ?? item.totalCalls;
  const dsrSubmitted =
    item.dsrSubmitted ??
    (item.dsrStatus ? item.dsrStatus.toLowerCase() === 'submitted' : undefined);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-slate-900/50"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative w-full max-w-lg rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 border-b border-slate-100 p-5">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold"
            style={{ backgroundColor: '#f59e0b1A', color: '#f59e0b' }}
          >
            {initials(item.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-extrabold text-slate-900">
              {item.name || 'Unnamed'}
            </p>
            <span
              className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                isActive
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-red-50 text-red-600'
              }`}
            >
              <span
                className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                  isActive ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-5">
          <Section title="Contact">
            <DetailRow label="Phone" value={item.phone} />
            <DetailRow label="Email" value={item.email} />
            <DetailRow
              label="Territory / Team"
              value={item.territory || item.team}
            />
          </Section>

          {(callsToday !== undefined ||
            punchedIn !== undefined ||
            dsrSubmitted !== undefined ||
            item.attendanceStatus) && (
            <Section title="Today">
              {punchedIn !== undefined ? (
                <DetailRow
                  label="Attendance"
                  value={punchedIn ? 'Punched In' : 'Not Punched'}
                />
              ) : null}
              {item.attendanceStatus ? (
                <DetailRow label="Status" value={item.attendanceStatus} />
              ) : null}
              {callsToday !== undefined ? (
                <DetailRow
                  label="Calls"
                  value={`${callsToday} call${callsToday === 1 ? '' : 's'}`}
                />
              ) : null}
              {dsrSubmitted !== undefined ? (
                <DetailRow
                  label="DSR"
                  value={dsrSubmitted ? 'Submitted' : 'Pending'}
                />
              ) : null}
            </Section>
          )}

          <CallLogsSection userId={item.userId || item.id || ''} />
        </div>

        {/* Footer */}
        <div className="flex gap-2 border-t border-slate-100 p-4">
          {item.phone ? (
            <a
              href={`tel:${item.phone}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-extrabold text-white hover:bg-blue-700"
            >
              <Phone size={15} />
              Call
            </a>
          ) : null}
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-slate-100 py-2.5 text-sm font-extrabold text-slate-900"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

type CallLog = {
  id: string;
  leadId?: string;
  leadName?: string;
  phone?: string;
  callStatus?: string;
  followUpDate?: string | null;
  comments?: string;
  createdAt?: string;
};

const statusTone = (status?: string) => {
  const s = (status || '').toUpperCase();
  if (s === 'ANSWERED') return 'bg-emerald-50 text-emerald-700';
  if (s === 'MISSED' || s === 'NO_ANSWER') return 'bg-red-50 text-red-700';
  if (s === 'BUSY') return 'bg-amber-50 text-amber-700';
  return 'bg-slate-100 text-slate-600';
};

const formatDateTime = (iso?: string) => {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

const CallLogsSection = ({ userId }: { userId: string }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['user-call-logs', userId],
    queryFn: () => getUserCallsLogsApi(userId),
    enabled: !!userId,
  });

  const logs: CallLog[] = Array.isArray(data?.data) ? data.data : [];

  console.log('Call logs for user', userId, logs);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
          Call Logs
        </p>
        {!isLoading && !error ? (
          <span className="text-[11px] font-bold text-slate-400">
            {logs.length} total
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="rounded-xl bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          Loading call logs…
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 px-3 py-3 text-xs font-semibold text-red-600">
          {(error as any)?.response?.data?.message || 'Failed to load call logs'}
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-xl bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          No call logs found
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-extrabold text-slate-900">
                    {log.leadName || 'Unknown Lead'}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-slate-500">
                    {log.leadId ? `#${log.leadId}` : ''}
                    {log.leadId && log.phone ? ' • ' : ''}
                    {log.phone || ''}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${statusTone(
                    log.callStatus,
                  )}`}
                >
                  {log.callStatus || 'UNKNOWN'}
                </span>
              </div>

              {log.comments ? (
                <p className="mt-2 text-[12px] text-slate-700">{log.comments}</p>
              ) : null}

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>{formatDateTime(log.createdAt)}</span>
                {log.followUpDate ? (
                  <span className="font-semibold text-blue-600">
                    Follow-up: {formatDateTime(log.followUpDate)}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
      {title}
    </p>
    <div className="rounded-xl bg-slate-50 p-3">{children}</div>
  </div>
);

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="flex items-start justify-between gap-3 py-1.5">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="text-right text-[13px] font-bold text-slate-900">{String(value)}</p>
    </div>
  );
};

export default TelecallerScreen;
