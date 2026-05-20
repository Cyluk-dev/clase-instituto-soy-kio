import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { usePago } from '../hooks/usePago';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

/**
 * CUS05: Pago exitoso.
 * Stripe redirige aqui con ?session_id=xxxxx
 * El frontend valida con el backend que el pago fue realmente procesado.
 */

export default function PagoExitoPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const { validando, valido, errorValidacion, validar } = usePago();

  useEffect(() => {
    if (sessionId) {
      validar(sessionId);
    }
  }, [sessionId, validar]);

  if (!sessionId) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Sin sesion de pago</h1>
        <p className="text-gray-600 mb-4">No se encontro informacion del pago.</p>
        <Link to="/" className="text-blue-600 hover:underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  if (validando) {
    return (
      <div className="py-8">
        <Spinner />
        <p className="text-center text-gray-600 mt-4">Validando tu pago...</p>
      </div>
    );
  }

  if (errorValidacion || valido === false) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-red-700 mb-2">Pago no confirmado</h1>
        <Alert type="error" title="No pudimos validar tu pago">
          {errorValidacion || 'El pago no fue procesado correctamente.'}
        </Alert>
        <div className="mt-4 flex gap-3">
          <Link
            to="/pago"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Intentar de nuevo
          </Link>
          <Link
            to="/"
            className="inline-block px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-green-700 mb-2">Pago Exitoso</h1>
      <Alert type="success" title="Tu matricula ha sido confirmada">
        <p>El pago fue validado correctamente.</p>
        <p className="text-sm mt-1">
          Tu matricula ahora esta en estado <strong>MATRICULADA</strong>.
        </p>
      </Alert>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
        >
          Aceptar y volver al inicio
        </Link>
      </div>
    </div>
  );
}
