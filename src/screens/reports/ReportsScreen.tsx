import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileDown, Loader2, SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

import {
  callReportsApi,
  attendanceReportsApi,
  dsrReportsApi,
  telecallerSummaryApi,
} from '../../api/reports.api';
import { listAllUsersApi } from '../../api/users.api';
import useAuthStore from '../../store/auth.store';

import AnalyticsCard from '../../components/cards/AnalyticsCard';
import Loader from '../../components/loaders/Loader';
import {
  exportCallReportPdf,
  exportTelecallerSummaryPdf,
  exportFullReportPdf,
} from '../../utils/exportPdf';

/* ─── types ─────────────────────────────────────────────────────────────── */
type FilterState = {
  dateFrom: string;
  dateTo: string;
  employeeId: string;
  role: string;
  department: string;
};

const EMPTY_FILTERS: FilterState = {
  dateFrom: '',
  dateTo: '',
  employeeId: '',
  role: '',
  department: '',
};

const ROLE_OPTIONS = [
  { value: 'TELECALLER', label: 'Telecaller' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'HR', label: 'HR' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
];

const buildParams = (f: FilterState): Record<string, string> => {
  const p: Record<string, string> = {};
  if (f.dateFrom) p.startDate = f.dateFrom;
  if (f.dateTo) p.endDate = f.dateTo;
  if (f.employeeId) p.employeeId = f.employeeId;
  if (f.role) p.role = f.role;
  if (f.department) p.department = f.department;
  return p;
};

/* ─── component ─────────────────────────────────────────────────────────── */
const ReportsScreen = () => {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'SUPER_ADMIN';

  /* export state */
  const [exporting, setExporting] = useState<string | null>(null);

  /* filter state */
  const [showFilters, setShowFilters] = useState(false);
  const [local, setLocal] = useState<FilterState>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<FilterState>(EMPTY_FILTERS);

  const activeCount = Object.values(applied).filter(Boolean).length;
  const params = useMemo(() => buildParams(applied), [applied]);

  const applyFilters = () => { setApplied(local); setShowFilters(false); };
  const clearFilters = () => { setLocal(EMPTY_FILTERS); setApplied(EMPTY_FILTERS); };
  const setField = (key: keyof FilterState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setLocal((prev) => ({ ...prev, [key]: e.target.value }));

  /* queries */
  const { data: callData, isLoading } = useQuery({
    queryKey: ['call-reports', params],
    queryFn: () => callReportsApi(params),
  });
  const { data: attendanceData } = useQuery({
    queryKey: ['attendance-reports', params],
    queryFn: () => attendanceReportsApi(params),
  });
  const { data: dsrData } = useQuery({
    queryKey: ['dsr-reports', params],
    queryFn: () => dsrReportsApi(params),
  });
  const { data: telecallerData } = useQuery({
    queryKey: ['telecaller-summary', params],
    queryFn: () => telecallerSummaryApi(params),
    enabled: isAdmin,
  });
  const { data: usersData } = useQuery({
    queryKey: ['all-users'],
    queryFn: listAllUsersApi,
    enabled: isAdmin,
  });

  /* derived */
  const allUsers: any[] = useMemo(() => usersData?.data ?? usersData ?? [], [usersData]);

  const filteredTelecallers = useMemo(() => {
    let list: any[] = telecallerData?.data ?? [];
    if (applied.employeeId) list = list.filter((tc) => tc.telecallerId === applied.employeeId);
    return list;
  }, [telecallerData, applied.employeeId]);

  const stats = useMemo(() => {
    const totalCalls = callData?.count || 0;
    const totalAttendance = attendanceData?.count || 0;
    const totalDSR = dsrData?.count || 0;
    let items: any[] = callData?.data || [];
    if (applied.dateFrom) {
      const from = new Date(applied.dateFrom);
      items = items.filter((i) => i.createdAt && new Date(i.createdAt) >= from);
    }
    if (applied.dateTo) {
      const to = new Date(applied.dateTo);
      to.setHours(23, 59, 59, 999);
      items = items.filter((i) => i.createdAt && new Date(i.createdAt) <= to);
    }
    const converted = items.filter((i) => i.callStatus === 'CONVERTED').length;
    const followUps = items.filter((i) => i.callStatus === 'FOLLOW_UP').length;
    const answered = items.filter((i) => i.callStatus === 'ANSWERED').length;
    const others = Math.max(totalCalls - converted - followUps - answered, 0);
    const conversionRate = totalCalls > 0 ? Math.round((converted / totalCalls) * 100) : 0;
    return { totalCalls, totalAttendance, totalDSR, converted, followUps, answered, others, conversionRate, items };
  }, [callData, attendanceData, dsrData, applied]);

  const runExport = (key: string, fn: () => void) => {
    setExporting(key);
    try { fn(); } finally { setExporting(null); }
  };

  if (isLoading) return <Loader />;

  const barData = [
    { name: 'Calls', value: stats.totalCalls },
    { name: 'Follow Up', value: stats.followUps },
    { name: 'Converted', value: stats.converted },
  ];

  const pieData = [
    { name: 'Converted', value: stats.converted, color: '#10b981' },
    { name: 'Follow Up', value: stats.followUps, color: '#f59e0b' },
    { name: 'Answered', value: stats.answered, color: '#2563eb' },
    { name: 'Others', value: stats.others, color: '#94a3b8' },
  ].filter((p) => p.value > 0);

  return (
    <div className="min-h-full bg-slate-100 pb-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-3 pb-16">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />
        <h1 className="text-[24px] font-bold text-white">Reports</h1>
        <p className="mt-1 text-[13px] text-white/70">Performance overview & analytics</p>
        <div className="mt-4 flex items-center rounded-2xl border border-white/15 bg-white/10 py-3.5">
          {[
            { label: 'Calls', value: stats.totalCalls },
            { label: 'Conv. Rate', value: `${stats.conversionRate}%` },
            { label: 'DSR', value: stats.totalDSR },
          ].map((s, i, arr) => (
            <div key={s.label} className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col items-center">
                <p className="text-xl font-extrabold text-white">{s.value}</p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-white/70">{s.label}</p>
              </div>
              {i < arr.length - 1 ? <span className="h-7 w-px bg-white/20" /> : null}
            </div>
          ))}
        </div>
      </div>

      {/* Stats grid */}
      <div className="-mt-10 px-4">
        <div className="flex flex-wrap justify-between">
          <AnalyticsCard title="Total Calls" value={stats.totalCalls} icon="C" color="#2563eb" />
          <AnalyticsCard title="Attendance" value={stats.totalAttendance} icon="A" color="#10b981" />
          <AnalyticsCard title="DSR Submitted" value={stats.totalDSR} icon="D" color="#8b5cf6" />
          <AnalyticsCard title="Converted" value={stats.converted} icon="✓" color="#f59e0b" />
        </div>
      </div>

      {/* ── Filter Panel ── */}
      <div className="mx-4 mt-3 mb-1">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-bold text-slate-700 shadow-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            Filters
            {activeCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-extrabold text-white">
                {activeCount}
              </span>
            )}
            <ChevronDown className={`ml-auto h-4 w-4 text-slate-400 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          {activeCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <X className="h-4 w-4 text-slate-500" />
            </button>
          )}
        </div>

        {showFilters && (
          <div className="mt-2 rounded-2xl bg-white p-4 shadow-sm space-y-3">
            {/* Date range */}
            <div className="grid grid-cols-2 gap-3">
              <FilterField label="From Date">
                <input type="date" value={local.dateFrom} onChange={setField('dateFrom')} className={inputCls} />
              </FilterField>
              <FilterField label="To Date">
                <input type="date" value={local.dateTo} onChange={setField('dateTo')} className={inputCls} />
              </FilterField>
            </div>

            {isAdmin && (
              <>
                <FilterField label="Employee Name">
                  <select value={local.employeeId} onChange={setField('employeeId')} className={inputCls}>
                    <option value="">All Employees</option>
                    {allUsers.map((u: any) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                </FilterField>

                <FilterField label="Role Type">
                  <select value={local.role} onChange={setField('role')} className={inputCls}>
                    <option value="">All Roles</option>
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </FilterField>

                <FilterField label="Department">
                  <input
                    type="text"
                    value={local.department}
                    onChange={setField('department')}
                    placeholder="e.g. Sales, Operations"
                    className={inputCls}
                  />
                </FilterField>
              </>
            )}

            <div className="flex gap-2 pt-1">
              <button onClick={applyFilters} className="flex-1 rounded-xl bg-blue-600 py-2.5 text-[13px] font-extrabold text-white">
                Apply Filters
              </button>
              <button onClick={clearFilters} className="rounded-xl border border-slate-200 px-4 py-2.5 text-[13px] font-bold text-slate-600">
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Export Actions */}
      <div className="mx-4 mb-1 mt-3">
        <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-slate-400">Export Reports</p>
        <div className="flex flex-wrap gap-2">
          <ExportButton
            label="Call Report"
            busy={exporting === 'call'}
            onClick={() => runExport('call', () => exportCallReportPdf(stats, stats.items))}
          />
          {isAdmin && (
            <ExportButton
              label="Telecaller Summary"
              busy={exporting === 'telecaller'}
              onClick={() => runExport('telecaller', () => exportTelecallerSummaryPdf(filteredTelecallers))}
            />
          )}
          <ExportButton
            label="Full Report"
            busy={exporting === 'full'}
            onClick={() =>
              runExport('full', () =>
                exportFullReportPdf(stats, isAdmin ? filteredTelecallers : undefined),
              )
            }
          />
        </div>
      </div>

      <h3 className="mx-5 mt-3 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
        Call Analytics
      </h3>
      <div className="mx-4 rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-2 text-[12.5px] text-slate-500">Distribution of call outcomes</p>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <h3 className="mx-5 mt-4 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
        Performance Breakdown
      </h3>
      <div className="mx-4 rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-2 text-[12.5px] text-slate-500">Share of each outcome across all calls</p>
        {pieData.length > 0 ? (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="py-10 text-center text-sm text-slate-500">No call data yet</div>
        )}
      </div>

      {/* Telecaller Summary — admin only */}
      {isAdmin && (
        <>
          <div className="mx-5 mt-4 mb-2.5 flex items-center justify-between">
            <h3 className="text-[13px] font-bold uppercase tracking-wide text-slate-500">
              Telecaller-wise Summary
            </h3>
            <button
              onClick={() => runExport('telecaller', () => exportTelecallerSummaryPdf(filteredTelecallers))}
              disabled={exporting === 'telecaller'}
              className="flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600 disabled:opacity-60"
            >
              {exporting === 'telecaller' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileDown className="h-3 w-3" />}
              PDF
            </button>
          </div>
          <div className="mx-4 space-y-3">
            {filteredTelecallers.length === 0 ? (
              <div className="rounded-2xl bg-white p-5 shadow-sm text-center text-sm text-slate-500">
                {activeCount > 0 ? 'No results match the applied filters' : 'No telecaller data available'}
              </div>
            ) : (
              filteredTelecallers.map((tc: any) => (
                <div key={tc._id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-[13px] font-extrabold text-blue-700">
                      {tc.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[14.5px] font-bold text-slate-900">{tc.name}</p>
                      {tc.lastCallTime && (
                        <p className="text-[11px] text-slate-400">
                          Last call: {new Date(tc.lastCallTime).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 divide-x divide-slate-100 rounded-xl border border-slate-100 bg-slate-50">
                    {[
                      { label: 'Total', value: tc.totalCalls, color: 'text-blue-600' },
                      { label: 'Follow Up', value: tc.followUps, color: 'text-amber-500' },
                      { label: 'Converted', value: tc.converted, color: 'text-emerald-600' },
                      { label: 'No Answer', value: tc.notAnswered, color: 'text-slate-400' },
                    ].map((stat) => (
                      <div key={stat.label} className="flex flex-col items-center py-2.5">
                        <p className={`text-[17px] font-extrabold ${stat.color}`}>{stat.value}</p>
                        <p className="mt-0.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-400">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsScreen;

/* ─── shared helpers ──────────────────────────────────────────────────────── */
const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13.5px] text-slate-900 outline-none focus:border-blue-500';

const FilterField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
    {children}
  </div>
);

const ExportButton = ({ label, busy, onClick }: { label: string; busy: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    disabled={busy}
    className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-[12.5px] font-bold text-blue-700 shadow-sm transition hover:bg-blue-50 disabled:opacity-60"
  >
    {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
    {label}
  </button>
);
