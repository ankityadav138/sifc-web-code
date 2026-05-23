import StatusBadge from '../common/StatusBadge';

const formatDate = (value?: string) => {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString([], {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
};

const Metric = ({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string | undefined;
  color: string;
}) => (
  <div className="flex flex-1 flex-col items-center">
    <span
      className="mb-1 h-1.5 w-1.5 rounded-full"
      style={{ backgroundColor: color }}
    />
    <p className="text-base font-extrabold text-slate-900">{value ?? 0}</p>
    <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wide text-slate-500">
      {label}
    </p>
  </div>
);

const Divider = () => <span className="mx-1 h-[22px] w-px bg-slate-200" />;

const DSRCard = ({ item }: { item: any }) => (
  <div className="mb-3 rounded-2xl bg-white p-3.5 shadow-sm">
    <div className="mb-3 flex items-center justify-between">
      <p className="text-sm font-extrabold text-slate-900">{formatDate(item?.date)}</p>
      <StatusBadge flagged={item?.flagged} />
    </div>

    <div className="flex items-center rounded-xl bg-slate-50 py-2.5">
      <Metric label="Calls" value={item?.totalCalls} color="#2563eb" />
      <Divider />
      <Metric label="Follow Up" value={item?.followUps} color="#f59e0b" />
      <Divider />
      <Metric label="Converted" value={item?.converted} color="#10b981" />
      <Divider />
      <Metric label="Missed" value={item?.notAnswered} color="#ef4444" />
    </div>

    {item?.finalRemarks ? (
      <div className="mt-3 rounded-xl border-l-[3px] border-blue-600 bg-slate-50 p-2.5">
        <p className="mb-1 text-[10.5px] font-extrabold uppercase tracking-wide text-blue-600">
          Final Remarks
        </p>
        <p className="text-[13px] leading-[18px] text-slate-900">{item.finalRemarks}</p>
      </div>
    ) : null}

    {item?.managerRemarks ? (
      <div className="mt-3 rounded-xl border-l-[3px] border-blue-900 bg-blue-50 p-2.5">
        <p className="mb-1 text-[10.5px] font-extrabold uppercase tracking-wide text-blue-900">
          Manager Remarks
        </p>
        <p className="text-[13px] leading-[18px] text-slate-900">{item.managerRemarks}</p>
      </div>
    ) : null}
  </div>
);

export default DSRCard;
