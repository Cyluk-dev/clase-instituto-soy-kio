type AlertType = 'error' | 'warning' | 'info' | 'success';

interface Props {
  type?: AlertType;
  title?: string;
  children: React.ReactNode;
}

const styles: Record<AlertType, string> = {
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  success: 'bg-green-50 border-green-200 text-green-800',
};

export default function Alert({ type = 'info', title, children }: Props) {
  return (
    <div className={`border rounded-lg px-4 py-3 ${styles[type]}`}>
      {title && <p className="font-semibold mb-1">{title}</p>}
      <div className="text-sm">{children}</div>
    </div>
  );
}
