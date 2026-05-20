import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { usePago } from '../hooks/usePago';
import PagoStripeButton from '../components/PagoStripeButton';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

const MODO_SIMULACION = import.meta.env.VITE_MODO_SIMULACION_STRIPE === 'true';

export default function PagoPage() {
  const [searchParams] = useSearchParams();
  const { sesion, asignarMatricula } = useSesion();
  const matriculaIdParam = Number(searchParams.get('matriculaId'));
  const matriculaId = sesion.matriculaId ?? (matriculaIdParam > 0 ? matriculaIdParam : null);

  const {
    datos,
    loadingDatos,
    errorDatos,
    cargarDatos,
    iniciarPago,
    iniciandoPago,
    errorPago,
    simulando,
    errorSimulacion,
    simularExito,
    simularRechazo,
    simularError,
  } = usePago();

  useEffect(() => {
    if (matriculaId) {
      asignarMatricula(matriculaId);
      cargarDatos(matriculaId);
    }
  }, [matriculaId, asignarMatricula, cargarDatos]);

  const handlePagar = async () => {
    if (!matriculaId || !datos) return;
    const baseUrl = window.location.origin;
    await iniciarPago({
      matricula_id: matriculaId,
      success_url: `${baseUrl}/pago/exito`,
      cancel_url: `${baseUrl}/pago/error`,
    });
  };

  const handleSimularExito = async () => {
    if (!matriculaId) return;
    const sessionId = await simularExito(matriculaId);
    if (sessionId) {
      window.location.href = `${window.location.origin}/pago/exito?session_id=${sessionId}&matriculaId=${matriculaId}`;
    }
  };

  const handleSimularRechazo = async () => {
    if (!matriculaId) return;
    const sessionId = await simularRechazo(matriculaId);
    if (sessionId) {
      window.location.href = `${window.location.origin}/pago/error?session_id=${sessionId}&motivo=rechazo&matriculaId=${matriculaId}`;
    }
  };

  const handleSimularError = async () => {
    if (!matriculaId) return;
    const sessionId = await simularError(matriculaId);
    if (sessionId) {
      window.location.href = `${window.location.origin}/pago/error?session_id=${sessionId}&motivo=error_pasarela&matriculaId=${matriculaId}`;
    }
  };

  if (!matriculaId) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Realizar Pago</h1>
        <Alert type="warning" title="Sin matricula">
          <p className="text-sm">
            No hay una matricula seleccionada.{' '}
            <Link to="/confirmar-matricula" className="underline text-blue-600">
              Volver a confirmar matricula.
            </Link>
          </p>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Realizar Pago</h1>
      <p className="text-gray-600 text-sm mb-6">
        Completa el pago de tu matricula{MODO_SIMULACION && ' (modo simulacion activo)'}
      </p>

      {loadingDatos && <Spinner />}

      {errorDatos && (
        <Alert type="error" title="Error al cargar datos">
          {errorDatos}
        </Alert>
      )}

      {datos && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="mb-6">
            <p className="text-sm text-gray-600">
              Estudiante: <strong>{datos.estudiante_nombre}</strong>
            </p>
            <p className="text-sm text-gray-600">
              Matricula: <strong>#{datos.matricula.matricula_id}</strong>
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">Monto a pagar:</p>
            <p className="text-3xl font-bold text-gray-900">
              S/ {datos.matricula.monto_total.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500 mt-1">Moneda: PEN (Soles peruanos)</p>
          </div>

          {errorPago && (
            <Alert type="error" title="Error al iniciar pago">
              {errorPago}
            </Alert>
          )}

          {errorSimulacion && (
            <Alert type="error" title="Error en simulacion">
              {errorSimulacion}
            </Alert>
          )}

          {datos.matricula.estado === 'MATRICULADA' ? (
            <Alert type="success" title="Matricula ya confirmada">
              Esta matricula ya esta en estado MATRICULADA. No necesitas volver a pagar.
            </Alert>
          ) : MODO_SIMULACION ? (
            <div className="border border-yellow-300 bg-yellow-50 rounded-lg p-4 mb-4">
              <p className="text-sm font-semibold text-yellow-800 mb-2">
                Modo Simulacion Stripe
              </p>
              <p className="text-xs text-yellow-700 mb-3">
                No se conecta a Stripe real. Selecciona un resultado de prueba:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={handleSimularExito}
                  disabled={simulando}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm disabled:opacity-50"
                >
                  {simulando ? 'Simulando...' : 'Simular Pago Exitoso'}
                </button>
                <button
                  onClick={handleSimularRechazo}
                  disabled={simulando}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm disabled:opacity-50"
                >
                  {simulando ? 'Simulando...' : 'Simular Rechazado'}
                </button>
                <button
                  onClick={handleSimularError}
                  disabled={simulando}
                  className="flex-1 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800 text-sm disabled:opacity-50"
                >
                  {simulando ? 'Simulando...' : 'Simular Error Pasarela'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <PagoStripeButton
                monto={datos.matricula.monto_total}
                onClick={handlePagar}
                disabled={!datos}
                loading={iniciandoPago}
              />
              <p className="text-xs text-gray-400">
                Seras redirigido a Stripe para completar el pago.
              </p>
            </div>
          )}

          <div className="mt-4">
            <Link
              to="/confirmar-matricula"
              className="text-sm text-gray-600 hover:underline"
            >
              Volver a la reserva
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
