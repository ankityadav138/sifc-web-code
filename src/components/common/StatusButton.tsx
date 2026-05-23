const COLORS: Record<string, string> = {
  ANSWERED: '#10b981',
  FOLLOW_UP: '#f59e0b',
  NOT_ANSWERED: '#ef4444',
  CONVERTED: '#7c3aed',
};

const labelFor = (s: string) =>
  s
    .split('_')
    .map((p) => p.charAt(0) + p.slice(1).toLowerCase())
    .join(' ');

type Props = {
  label: string;
  selected?: boolean;
  onClick?: () => void;
};

const StatusButton = ({ label, selected, onClick }: Props) => {
  const color = COLORS[label] || '#2563eb';
  return (
    <button
      type="button"
      onClick={onClick}
      className="mr-2 mb-1 rounded-full border px-3.5 py-2 text-xs font-bold tracking-wide transition"
      style={{
        borderColor: color,
        backgroundColor: selected ? color : `${color}14`,
        color: selected ? '#fff' : color,
      }}
    >
      {labelFor(label)}
    </button>
  );
};

export default StatusButton;
