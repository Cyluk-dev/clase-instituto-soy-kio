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
      className="w-full sm:w-auto px-6 py-3 bg-green-600 text-white font-medium rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
    >
      {loading ? 'Redirigiendo a Stripe...' : `Pagar S/ ${monto.toFixed(2)} ahora`}
    </button>
  );
}
