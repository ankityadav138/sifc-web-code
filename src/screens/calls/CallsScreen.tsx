import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

import { createCallApi, myCallsApi } from '../../api/calls.api';

import CallCard from '../../components/cards/CallCard';
import Loader from '../../components/loaders/Loader';

const STATUS_OPTIONS = [
  { value: 'ANSWERED', label: 'Answered' },
  { value: 'FOLLOW_UP', label: 'Follow Up' },
  { value: 'NOT_ANSWERED', label: 'Not Answered' },
  { value: 'CONVERTED', label: 'Converted' },
];

const toDateInput = (d: Date) => d.toISOString().slice(0, 10);

const CallsScreen = () => {
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      numberOfCalls: '1',
      callStatus: 'ANSWERED',
      leadId: '',
      leadName: '',
      phone: '',
      comments: '',
      followUpDate: toDateInput(new Date()),
      followUpTime: '',
    },
  });

  const callStatus = watch('callStatus');

  const { data, refetch, isLoading } = useQuery({
    queryKey: ['calls'],
    queryFn: myCallsApi,
  });

  const list: any[] = data?.data || [];

  const onSubmit = async (form: any) => {
    try {
      setSubmitting(true);
      const payload = {
        numberOfCalls: form.numberOfCalls,
        callStatus: form.callStatus,
        ...(form.callStatus === 'FOLLOW_UP' || form.callStatus === 'CONVERTED'
          ? {
              leadId: form.leadId,
              leadName: form.leadName,
              phone: form.phone,
              comments: form.comments,
            }
          : {}),
        ...(form.callStatus === 'FOLLOW_UP'
          ? {
              followUpDate: form.followUpDate ? new Date(form.followUpDate) : null,
              followUpTime: form.followUpTime || null,
            }
          : {}),
      };
      await createCallApi(payload);
      window.alert('Call updated successfully');
      reset({
        numberOfCalls: '1',
        callStatus: 'ANSWERED',
        leadId: '',
        leadName: '',
        phone: '',
        comments: '',
        followUpDate: toDateInput(new Date()),
        followUpTime: '',
      });
      refetch();
    } catch (error: any) {
      window.alert(error?.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    const counts = {
      ANSWERED: 0,
      FOLLOW_UP: 0,
      NOT_ANSWERED: 0,
      CONVERTED: 0,
    };
    list.forEach((c) => {
      if (c?.callStatus in counts) counts[c.callStatus as keyof typeof counts] += 1;
    });
    return { total: list.length, ...counts };
  }, [list]);

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-full bg-slate-100 pb-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-5 pt-3 pb-16">
        <div className="absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/5" />
        <div className="absolute -left-10 -bottom-8 h-[140px] w-[140px] rounded-full bg-white/5" />

        <h1 className="text-[22px] font-bold text-white">Calls</h1>
        <p className="mt-1 text-[13px] text-white/70">
          Log a call and track your pipeline
        </p>

        <div className="mt-4 flex items-center rounded-2xl border border-white/15 bg-white/10 py-3.5">
          {[
            { label: 'Total', value: stats.total },
            { label: 'Answered', value: stats.ANSWERED },
            { label: 'Follow Up', value: stats.FOLLOW_UP },
            { label: 'Converted', value: stats.CONVERTED },
          ].map((s, i, arr) => (
            <div key={s.label} className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col items-center">
                <p className="text-lg font-extrabold text-white">{s.value}</p>
                <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white/70">
                  {s.label}
                </p>
              </div>
              {i < arr.length - 1 ? <span className="h-7 w-px bg-white/20" /> : null}
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="mx-4 rounded-[20px] bg-white p-5 shadow-md">
        <h2 className="text-lg font-extrabold text-slate-900">Update Call</h2>
        <p className="mb-4 mt-0.5 text-[12.5px] text-slate-500">
          Fill in the lead details and outcome
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {/* Number of Calls */}
          <FormField label="Number of Calls">
            <Controller
              control={control}
              name="numberOfCalls"
              render={({ field }) => (
                <select
                  {...field}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                >
                  {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={String(n)}>
                      {n}
                    </option>
                  ))}
                </select>
              )}
            />
          </FormField>

          {/* Call Status */}
          <FormField label="Call Status">
            <Controller
              control={control}
              name="callStatus"
              render={({ field }) => (
                <select
                  {...field}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </FormField>

          {/* Follow Up fields */}
          {callStatus === 'FOLLOW_UP' && (
            <>
              <FormField label="Lead ID">
                <Controller
                  control={control}
                  name="leadId"
                  render={({ field }) => (
                    <input
                      {...field}
                      value={field.value || ''}
                      placeholder="e.g. LD-1023"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Name">
                <Controller
                  control={control}
                  name="leadName"
                  render={({ field }) => (
                    <input
                      {...field}
                      value={field.value || ''}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Phone Number">
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <input
                      {...field}
                      value={field.value || ''}
                      inputMode="tel"
                      placeholder="Mobile number"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Follow Up Date">
                <Controller
                  control={control}
                  name="followUpDate"
                  render={({ field }) => (
                    <input
                      {...field}
                      type="date"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Follow Up Time">
                <Controller
                  control={control}
                  name="followUpTime"
                  render={({ field }) => (
                    <input
                      {...field}
                      type="time"
                      value={field.value || ''}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Comments">
                <Controller
                  control={control}
                  name="comments"
                  render={({ field }) => (
                    <textarea
                      {...field}
                      value={field.value || ''}
                      placeholder="Notes from the call..."
                      rows={4}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>
            </>
          )}

          {/* Converted fields */}
          {callStatus === 'CONVERTED' && (
            <>
              <FormField label="Lead ID">
                <Controller
                  control={control}
                  name="leadId"
                  render={({ field }) => (
                    <input
                      {...field}
                      value={field.value || ''}
                      placeholder="e.g. LD-1023"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Name">
                <Controller
                  control={control}
                  name="leadName"
                  render={({ field }) => (
                    <input
                      {...field}
                      value={field.value || ''}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Phone Number">
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <input
                      {...field}
                      value={field.value || ''}
                      inputMode="tel"
                      placeholder="Mobile number"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>

              <FormField label="Comments">
                <Controller
                  control={control}
                  name="comments"
                  render={({ field }) => (
                    <textarea
                      {...field}
                      value={field.value || ''}
                      placeholder="Notes from the call..."
                      rows={4}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14.5px] text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                />
              </FormField>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-xl bg-blue-600 py-3.5 font-extrabold tracking-wide text-white shadow-md transition hover:bg-blue-700 disabled:opacity-70"
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Submit Call'}
          </button>
        </form>
      </div>

      <h3 className="mx-5 mt-6 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-500">
        My Calls
      </h3>

      <div className="px-4">
        {list.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[15px] font-bold text-slate-900">No calls yet</p>
            <p className="mt-1 text-[13px] text-slate-500">
              Your submitted calls will appear here
            </p>
          </div>
        ) : (
          list.map((item) => <CallCard key={item._id} item={item} />)
        )}
      </div>
    </div>
  );
};

const FormField = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div>
    <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-slate-900">
      {label}
    </p>
    {children}
  </div>
);

export default CallsScreen;
