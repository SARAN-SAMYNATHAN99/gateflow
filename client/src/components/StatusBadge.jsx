const STATUS_STYLES = {
  REGISTERED: {
    label: 'Registered',
    classes: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  CHECKED_IN: {
    label: 'Checked In',
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  CHECKED_OUT: {
    label: 'Checked Out',
    classes: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dot: 'bg-rose-500',
  },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_STYLES[status] || {
    label: status || 'Unknown',
    classes: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/20',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default StatusBadge;
