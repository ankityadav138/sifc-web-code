const STATUS_META: Record<string, { color: string; label: string }> = {
  ANSWERED: { color: '#10b981', label: 'Answered' },
  FOLLOW_UP: { color: '#f59e0b', label: 'Follow Up' },
  NOT_ANSWERED: { color: '#ef4444', label: 'Not Answered' },
  CONVERTED: { color: '#7c3aed', label: 'Converted' },
};

const initialsOf = (name?: string) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

const CallCard = ({ item }: { item: any }) => {
  const meta = STATUS_META[item?.callStatus] || {
    color: '#64748b',
    label: item?.callStatus || 'Unknown',
  };

  return (
    <div className="mb-3 rounded-2xl bg-white p-3.5 shadow-sm">
      <div className="flex items-center">
        <div
          className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold"
          style={{ backgroundColor: `${meta.color}1A`, color: meta.color }}
        >
          {initialsOf(item?.leadName)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold text-slate-900">
            {item?.leadName || 'Unnamed Lead'}
          </p>
          {item?.phone ? (
            <p className="mt-0.5 text-[12.5px] font-semibold text-slate-500">
              {item.phone}
            </p>
          ) : null}
        </div>

        <span
          className="ml-2 inline-flex items-center rounded-full px-2 py-1 text-[11px] font-bold"
          style={{ backgroundColor: `${meta.color}1A`, color: meta.color }}
        >
          <span
            className="mr-1.5 h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: meta.color }}
          />
          {meta.label}
        </span>
      </div>

      {item?.comments ? (
        <p className="mt-2.5 line-clamp-3 text-[13px] leading-[18px] text-slate-600">
          {item.comments}
        </p>
      ) : null}

      {item?.followUpDate ? (
        <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Follow up
          </p>
          <p className="text-[13px] font-bold text-slate-900">
            {new Date(item.followUpDate).toDateString()}
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default CallCard;
