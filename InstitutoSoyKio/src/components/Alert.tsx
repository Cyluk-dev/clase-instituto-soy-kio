type AlertType = 'error' | 'warning' | 'info' | 'success';

interface Props {
  type?: AlertType;
  title?: string;
  children: React.ReactNode;
}

const styles: Record<AlertType, string> = {
  error: 'bg-[rgba(248,113,113,0.08)] border-[rgba(248,113,113,0.18)] text-[#fca5a5]',
  warning: 'bg-[rgba(251,191,36,0.06)] border-[rgba(251,191,36,0.15)] text-[#fcd34d]',
  info: 'bg-[rgba(125,211,252,0.06)] border-[rgba(125,211,252,0.15)] text-[#7dd3fc]',
  success: 'bg-[rgba(52,211,153,0.06)] border-[rgba(52,211,153,0.15)] text-[#6ee7b7]',
};

const accentGlow: Record<AlertType, string> = {
  error: 'shadow-[0_0_12px_-4px_rgba(248,113,113,0.25)]',
  warning: 'shadow-[0_0_12px_-4px_rgba(251,191,36,0.20)]',
  info: 'shadow-[0_0_12px_-4px_rgba(125,211,252,0.20)]',
  success: 'shadow-[0_0_12px_-4px_rgba(52,211,153,0.20)]',
};

const borderAccent: Record<AlertType, string> = {
  error: 'border-l-[#f87171]',
  warning: 'border-l-[#fbbf24]',
  info: 'border-l-[#7dd3fc]',
  success: 'border-l-[#34d399]',
};

const iconColor: Record<AlertType, string> = {
  error: 'text-[#f87171]',
  warning: 'text-[#fbbf24]',
  info: 'text-[#7dd3fc]',
  success: 'text-[#34d399]',
};

function AlertIcon({ type }: { type: AlertType }) {
  const cls = `w-5 h-5 shrink-0 ${iconColor[type]}`;
  if (type === 'success') {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    );
  }
  if (type === 'error') {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    );
  }
  if (type === 'warning') {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export default function Alert({ type = 'info', title, children }: Props) {
  return (
    <div className={`border rounded-xl px-4 py-3 border-l-[3px] ${styles[type]} ${borderAccent[type]} ${accentGlow[type]}`}>
      <div className="flex items-start gap-3">
        <AlertIcon type={type} />
        <div className="flex-1 min-w-0">
          {title && <p className="font-semibold mb-0.5 tracking-wide">{title}</p>}
          <div className="text-sm leading-relaxed opacity-95">{children}</div>
        </div>
      </div>
    </div>
  );
}
