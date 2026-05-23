import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

import { myDSRApi, submitDSRApi } from '../../api/dsr.api';

import Loader from '../../components/loaders/Loader';
import DSRCard from '../../components/cards/DSRCard';

const isSameDay = (a?: string, b?: Date) => {
  if (!a || !b) return false;
  const d = new Date(a);
  return (
    d.getFullYear() === b.getFullYear() &&
    d.getMonth() === b.getMonth() &&
    d.getDate() === b.getDate()
  );
};

const DSRScreen = () => {
  const { control, handleSubmit, reset } = useForm();
  const [submitting, setSubmitting] = useState(false);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ['my-dsr'],
    queryFn: myDSRApi,
  });

  const list: any[] = data?.data || [];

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

  const submittedToday = useMemo(() => {
    const now = new Date();
    return list.some((it: any) => isSameDay(it?.date, now));
  }, [list]);

  const summary = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    let monthCount = 0;
    let flagged = 0;
    list.forEach((it) => {
      const d = it?.date ? new Date(it.date) : null;
      if (d && d.getMonth() === month && d.getFullYear() === year) {
        monthCount += 1;
        if (it?.flagged) flagged += 1;
      }
    });
    return { total: list.length, monthCount, flagged };
  }, [list]);

  const onSubmit = async (form: any) => {
    try {
      setSubmitting(true);
      await submitDSRApi(form);
      window.alert('DSR submitted successfully');
      reset();
      refetch();
    } catch (error: any) {
      window.alert(error?.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-full bg-slate-100 pb-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-3 pb-16">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />

        <h1 className="text-[22px] font-bold text-white">Daily Report</h1>
        <p className="mt-1 text-[13px] text-white/70">{todayLabel}</p>

        <div className="mt-4 flex items-center rounded-2xl border border-white/15 bg-white/10 py-3.5">
          {[
            { label: 'This Month', value: summary.monthCount },
            { label: 'Total', value: summary.total },
            { label: 'Flagged', value: summary.flagged },
          ].map((s, i, arr) => (
            <div key={s.label} className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col items-center">
                <p className="text-xl font-extrabold text-white">{s.value}</p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-white/70">
                  {s.label}
                </p>
              </div>
              {i < arr.length - 1 ? <span className="h-7 w-px bg-white/20" /> : null}
            </div>
          ))}
        </div>

        <div className="mt-3.5 flex items-center justify-center">
          <span
            className="mr-2 h-2 w-2 rounded-full"
            style={{ backgroundColor: submittedToday ? '#10b981' : '#f59e0b' }}
          />
          <span className="text-[13px] font-semibold text-white">
            {submittedToday ? "Today's DSR submitted" : "Today's DSR pending"}
          </span>
        </div>
      </div>

      {/* Form */}
      <div className="-mt-10 mx-4 rounded-[20px] bg-white p-5 shadow-md">
        <h2 className="text-lg font-extrabold text-slate-900">Submit DSR</h2>
        <p className="mb-4 mt-0.5 text-[12.5px] text-slate-500">
          Share a short summary of your day
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-slate-900">
            Final Remarks
          </p>
          <Controller
            control={control}
            name="finalRemarks"
            render={({ field }) => (
              <textarea
                {...field}
                value={field.value || ''}
                rows={6}
                placeholder="What did you accomplish today? Any blockers?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
              />
            )}
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 flex w-full items-center justify-center rounded-xl bg-blue-600 py-3.5 font-extrabold tracking-wide text-white shadow-md transition hover:bg-blue-700 disabled:opacity-70"
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Submit DSR'}
          </button>
        </form>
      </div>

      <h3 className="mx-5 mt-6 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
        DSR History
      </h3>

      <div className="px-4">
        {list.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[15px] font-bold text-slate-900">No reports yet</p>
            <p className="mt-1 text-[13px] text-slate-500">
              Submit today's DSR to start building your history
            </p>
          </div>
        ) : (
          list.map((item) => <DSRCard key={item._id} item={item} />)
        )}
      </div>
    </div>
  );
};

export default DSRScreen;
