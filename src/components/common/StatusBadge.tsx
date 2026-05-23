type Props = {
  flagged?: boolean;
};

const StatusBadge = ({ flagged }: Props) => {
  const color = flagged ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600';
  const dot = flagged ? 'bg-red-500' : 'bg-emerald-500';
  const label = flagged ? 'Flagged' : 'Approved';
  return (
    <span
      className={`inline-flex items-center self-start rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${color}`}
    >
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};

export default StatusBadge;
