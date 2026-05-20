interface Props {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  monto: number;
}

export default function PagoStripeButton({ onClick, disabled, loading, monto }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="btn btn-cyan w-full sm:w-auto px-6 py-3 text-base shadow-lg"
    >
      {loading ? (
        <>
          <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Redirigiendo...
        </>
      ) : (
        <>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
          Pagar S/ {monto.toFixed(2)} ahora
        </>
      )}
    </button>
  );
}
