type Props = {
  title: string;
  value: number | string | undefined;
  icon?: string;
  color?: string;
  subtitle?: string;
};

const StatsCard = ({ title, value, icon, color = '#2563eb', subtitle }: Props) => (
  <div className="flex overflow-hidden rounded-2xl bg-white shadow-sm">
    <div className="w-[5px]" style={{ backgroundColor: color }} />
    <div className="flex-1 p-4">
      <div className="flex items-center justify-between">
        <p className="flex-1 truncate pr-2 text-[13px] font-semibold text-slate-500">
          {title}
        </p>
        {icon ? (
          <span
            className="flex h-8 w-8 items-center justify-center rounded-[10px] text-base font-bold"
            style={{ backgroundColor: `${color}1A`, color }}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 text-[26px] font-extrabold text-slate-900">
        {value ?? '—'}
      </p>
      {subtitle ? (
        <p className="mt-1 truncate text-[11px] text-slate-400">{subtitle}</p>
      ) : null}
    </div>
  </div>
);

export default StatsCard;
