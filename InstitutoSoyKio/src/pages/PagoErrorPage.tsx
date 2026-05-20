import { Link, useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert';

/**
 * CUS05: Pago rechazado o cancelado.
 */

export default function PagoErrorPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const matriculaId = searchParams.get('matriculaId');
  const reintentoUrl = matriculaId ? `/pago?matriculaId=${matriculaId}` : '/pago';

  return (
    <div className="space-y-8 text-center py-10">
      <div className="w-20 h-20 mx-auto rounded-full bg-[rgba(248,113,113,0.08)] text-[#f87171] flex items-center justify-center border border-[rgba(248,113,113,0.15)] shadow-[0_0_24px_-4px_rgba(248,113,113,0.25)]">
        <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      </div>
      <div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#f87171] tracking-tight">Error en el Pago</h1>
        <p className="text-[#555560] mt-3 max-w-md mx-auto italic font-light">El pago no pudo completarse. Puedes intentar de nuevo, tu reserva sigue activa.</p>
      </div>
      <Alert type="error" title="El pago no pudo completarse">
        <p>
          {sessionId
            ? 'La sesion de pago fue cancelada o rechazada por Stripe.'
            : 'No se encontro informacion del intento de pago.'}
        </p>
      </Alert>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link to={reintentoUrl} className="btn btn-primary w-full sm:w-auto">
          Intentar de nuevo
        </Link>
        <Link to="/confirmar-matricula" className="btn btn-secondary w-full sm:w-auto">
          Volver a la reserva
        </Link>
        <Link to="/" className="btn btn-ghost w-full sm:w-auto">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
