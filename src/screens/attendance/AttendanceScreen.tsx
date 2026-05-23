import { useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, ArrowDown, ArrowUp } from 'lucide-react';

import {
  myAttendanceApi,
  punchInApi,
  punchOutApi,
} from '../../api/attendance.api';

import Loader from '../../components/loaders/Loader';
import AttendanceCard from '../../components/cards/AttendanceCard';

type ActionType = 'IN' | 'OUT';

const formatTime = (value?: string) => {
  if (!value) return '--:--';
  try {
    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '--:--';
  }
};

const isSameDay = (a?: string, b?: Date) => {
  if (!a || !b) return false;
  const d = new Date(a);
  return (
    d.getFullYear() === b.getFullYear() &&
    d.getMonth() === b.getMonth() &&
    d.getDate() === b.getDate()
  );
};

const getLocation = () =>
  new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 10000,
    });
  });

const AttendanceScreen = () => {
  const { data, refetch, isLoading } = useQuery({
    queryKey: ['attendance'],
    queryFn: myAttendanceApi,
  });

  const [busy, setBusy] = useState<ActionType | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingTypeRef = useRef<ActionType | null>(null);

  const list: any[] = data?.data || [];

  const today = useMemo(() => {
    const now = new Date();
    return list.find((item: any) => isSameDay(item?.date, now));
  }, [list]);

  const punchedIn = !!today?.punchIn?.time;
  const punchedOut = !!today?.punchOut?.time;

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString([], {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [],
  );

  const monthStats = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    let present = 0;
    let totalHours = 0;
    list.forEach((it: any) => {
      const d = it?.date ? new Date(it.date) : null;
      if (d && d.getMonth() === month && d.getFullYear() === year) {
        present += 1;
        const h = typeof it?.totalHours === 'number' ? it.totalHours : 0;
        totalHours += h;
      }
    });
    return { present, totalHours };
  }, [list]);

  const triggerPicker = (type: ActionType) => {
    if (busy) return;
    pendingTypeRef.current = type;
    fileInputRef.current?.click();
  };

  const onFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const type = pendingTypeRef.current;
    pendingTypeRef.current = null;
    if (!file || !type) return;

    setBusy(type);
    try {
      const position = await getLocation();
      const formData = new FormData();
      formData.append('lat', String(position.coords.latitude));
      formData.append('lng', String(position.coords.longitude));
      formData.append('selfie', file, file.name);

      if (type === 'IN') await punchInApi(formData);
      else await punchOutApi(formData);

      window.alert(`${type === 'IN' ? 'Punch In' : 'Punch Out'} successful`);
      refetch();
    } catch (error: any) {
      console.log(error);
      window.alert(
        error?.response?.data?.message || error?.message || 'Something went wrong',
      );
    } finally {
      setBusy(null);
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-full bg-slate-100 pb-8">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={onFileChosen}
      />

      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-3 pb-20">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />

        <h1 className="text-[22px] font-bold text-white">Attendance</h1>
        <p className="mt-1 text-[13px] text-white/70">{todayLabel}</p>

        <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-3.5">
          <div className="flex items-center">
            <div className="flex flex-1 flex-col items-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
                Punch In
              </p>
              <p className="mt-1 text-lg font-extrabold text-white">
                {formatTime(today?.punchIn?.time)}
              </p>
            </div>
            <span className="h-8 w-px bg-white/20" />
            <div className="flex flex-1 flex-col items-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
                Punch Out
              </p>
              <p className="mt-1 text-lg font-extrabold text-white">
                {formatTime(today?.punchOut?.time)}
              </p>
            </div>
            <span className="h-8 w-px bg-white/20" />
            <div className="flex flex-1 flex-col items-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
                Hours
              </p>
              <p className="mt-1 text-lg font-extrabold text-white">
                {typeof today?.totalHours === 'number'
                  ? today.totalHours.toFixed(1)
                  : '0.0'}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center border-t border-white/10 pt-2.5">
            <span
              className="mr-2 h-2 w-2 rounded-full"
              style={{
                backgroundColor: punchedOut
                  ? '#10b981'
                  : punchedIn
                  ? '#f59e0b'
                  : '#94a3b8',
              }}
            />
            <span className="text-[13px] font-semibold text-white">
              {punchedOut
                ? 'Day completed'
                : punchedIn
                ? 'You are punched in'
                : 'Not punched in yet'}
            </span>
          </div>
        </div>
      </div>

      <div className="-mt-12 grid grid-cols-2 gap-3 px-4">
        <button
          disabled={busy === 'IN'}
          onClick={() => triggerPicker('IN')}
          className="flex min-h-[110px] flex-col items-start justify-center rounded-2xl bg-emerald-500 p-4 text-left text-white shadow-lg transition hover:bg-emerald-600 disabled:opacity-50"
        >
          {busy === 'IN' ? (
            <Loader2 className="mx-auto h-6 w-6 animate-spin" />
          ) : (
            <>
              <span className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/20">
                <ArrowDown size={16} />
              </span>
              <span className="text-base font-extrabold">Punch In</span>
              <span className="mt-0.5 text-[11px] font-semibold text-white/85">
                {punchedIn ? 'Already done' : 'Start your day'}
              </span>
            </>
          )}
        </button>

        <button
          disabled={busy === 'OUT'}
          onClick={() => triggerPicker('OUT')}
          className="flex min-h-[110px] flex-col items-start justify-center rounded-2xl bg-red-500 p-4 text-left text-white shadow-lg transition hover:bg-red-600 disabled:opacity-50"
        >
          {busy === 'OUT' ? (
            <Loader2 className="mx-auto h-6 w-6 animate-spin" />
          ) : (
            <>
              <span className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/20">
                <ArrowUp size={16} />
              </span>
              <span className="text-base font-extrabold">Punch Out</span>
              <span className="mt-0.5 text-[11px] font-semibold text-white/85">
                {punchedOut
                  ? 'Already done'
                  : punchedIn
                  ? 'End your day'
                  : 'Punch in first'}
              </span>
            </>
          )}
        </button>
      </div>

      <div className="mx-4 mt-5 flex rounded-2xl bg-white py-4 shadow-sm">
        <div className="flex flex-1 flex-col items-center">
          <p className="text-xl font-extrabold text-slate-900">{monthStats.present}</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Days Present
          </p>
        </div>
        <div className="flex flex-1 flex-col items-center">
          <p className="text-xl font-extrabold text-slate-900">
            {monthStats.totalHours.toFixed(1)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Hours
          </p>
        </div>
        <div className="flex flex-1 flex-col items-center">
          <p className="text-xl font-extrabold text-slate-900">
            {monthStats.present > 0
              ? (monthStats.totalHours / monthStats.present).toFixed(1)
              : '0.0'}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Avg / Day
          </p>
        </div>
      </div>

      <h3 className="mx-5 mt-6 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
        History
      </h3>

      <div className="px-4">
        {list.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[15px] font-bold text-slate-900">No attendance yet</p>
            <p className="mt-1 text-[13px] text-slate-500">
              Punch in to record your first attendance
            </p>
          </div>
        ) : (
          list.map((item) => <AttendanceCard key={item._id} item={item} />)
        )}
      </div>
    </div>
  );
};

export default AttendanceScreen;
