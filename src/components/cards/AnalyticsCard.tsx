type Props = {
  title: string;
  value: number | string | undefined;
  icon?: string;
  color?: string;
  subtitle?: string;
};

const AnalyticsCard = ({ title, value, icon, color = '#2563eb', subtitle }: Props) => (
  <div className="mb-3 flex w-[calc(50%-6px)] overflow-hidden rounded-2xl bg-white shadow-sm">
    <div className="w-1" style={{ backgroundColor: color }} />
    <div className="flex-1 p-3.5">
      <div
        className="mb-2 flex h-8 w-8 items-center justify-center rounded-[10px] text-base font-extrabold"
        style={{ backgroundColor: `${color}1A`, color }}
      >
        {icon || '•'}
      </div>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <p className="mt-1 text-[22px] font-extrabold text-slate-900">{value}</p>
      {subtitle ? <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p> : null}
    </div>
  </div>
);

export default AnalyticsCard;
