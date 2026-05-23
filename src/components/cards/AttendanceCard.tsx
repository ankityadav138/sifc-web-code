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

const formatDate = (value?: string) => {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString([], {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return value;
  }
};

const AttendanceCard = ({ item }: { item: any }) => {
  const inTime = formatTime(item?.punchIn?.time);
  const outTime = item?.punchOut?.time ? formatTime(item.punchOut.time) : null;
  const isOngoing = !item?.punchOut?.time;
  const hours = item?.totalHours ?? 0;

  return (
    <div className="mb-3 flex items-center rounded-2xl bg-white p-3.5 shadow-sm">
      <div className="flex-[1.1]">
        <p className="mb-1.5 text-[13px] font-bold text-slate-900">
          {formatDate(item?.date)}
        </p>
        <span
          className={`inline-flex items-center self-start rounded-full px-2 py-0.5 text-[11px] font-bold ${
            isOngoing ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          <span
            className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
              isOngoing ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          {isOngoing ? 'Ongoing' : 'Complete'}
        </span>
      </div>

      <div className="flex flex-[1.8] items-center justify-center">
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-bold tracking-wider text-slate-400">IN</p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">{inTime}</p>
        </div>
        <div className="px-2 text-base font-bold text-slate-300">→</div>
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-bold tracking-wider text-slate-400">OUT</p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">{outTime || '--:--'}</p>
        </div>
      </div>

      <div className="flex flex-[0.9] flex-col items-end">
        <p className="text-xl font-extrabold text-blue-600">
          {typeof hours === 'number' ? hours.toFixed(1) : hours}
        </p>
        <p className="-mt-0.5 text-[11px] font-semibold text-slate-500">hrs</p>
      </div>
    </div>
  );
};

export default AttendanceCard;
