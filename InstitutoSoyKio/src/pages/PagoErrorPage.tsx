import { Link, useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert';

/**
 * CUS05: Pago rechazado o cancelado.
 * Stripe redirige aqui cuando el usuario cancela o el pago falla.
 */

export default function PagoErrorPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const matriculaId = searchParams.get('matriculaId');
  const reintentoUrl = matriculaId ? `/pago?matriculaId=${matriculaId}` : '/pago';

  return (
    <div>
      <h1 className="text-2xl font-bold text-red-700 mb-2">Error en el Pago</h1>
      <Alert type="error" title="El pago no pudo completarse">
        <p>
          {sessionId
            ? 'La sesion de pago fue cancelada o rechazada por Stripe.'
            : 'No se encontro informacion del intento de pago.'}
        </p>
        <p className="text-sm mt-1">
          Puedes intentar de nuevo. Tu reserva sigue activa.
        </p>
      </Alert>
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <Link
          to={reintentoUrl}
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm text-center"
        >
          Intentar de nuevo
        </Link>
        <Link
          to="/confirmar-matricula"
          className="inline-block px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm text-center"
        >
          Volver a la reserva
        </Link>
        <Link
          to="/"
          className="inline-block px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm text-center"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
