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
      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Realizar Pago</h1>
        <Alert type="warning" title="Sin matricula">
          <p className="text-sm">
            No hay una matricula seleccionada.{' '}
            <Link to="/confirmar-matricula" className="underline text-[#c8a96e] font-medium">Volver a confirmar matricula.</Link>
          </p>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8 bg-gradient-to-r from-[#c8a96e] to-transparent" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8a96e]">Pago</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Realizar Pago</h1>
        <p className="text-[#555560] mt-2 italic font-light text-sm sm:text-base">
          Completa el pago de tu matricula{MODO_SIMULACION && ' (modo simulacion activo)'}
        </p>
      </div>

      {loadingDatos && <Spinner />}

      {errorDatos && (
        <Alert type="error" title="Error al cargar datos">{errorDatos}</Alert>
      )}

      {datos && (
        <div className="card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 p-4 bg-[#0e0e14] rounded-xl border border-[rgba(255,255,255,0.05)]">
            <div className="w-10 h-10 rounded-full bg-[rgba(200,169,110,0.08)] text-[#c8a96e] flex items-center justify-center border border-[rgba(200,169,110,0.12)] shadow-[0_0_12px_-2px_rgba(200,169,110,0.2)]">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-[#8a8a9a]">
                Estudiante: <strong className="text-[#f0f0f5]">{datos.estudiante_nombre}</strong>
              </p>
              <p className="text-sm text-[#8a8a9a]">
                Matricula: <strong className="text-[#f0f0f5]">#{datos.matricula.matricula_id}</strong>
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#111118] via-[#0e0e14] to-[#050507] border border-[rgba(200,169,110,0.12)] p-6 sm:p-10 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.7),0_0_24px_-8px_rgba(200,169,110,0.08)]">
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-[rgba(200,169,110,0.04)] rounded-full blur-[60px]" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c8a96e] mb-2">Monto a pagar</p>
            <p className="text-4xl sm:text-6xl font-extrabold text-[#f0f0f5] tracking-tight">
              S/ {datos.matricula.monto_total.toFixed(2)}
            </p>
            <p className="text-xs text-[#555560] mt-3 tracking-wider">Moneda: PEN (Soles peruanos)</p>
          </div>

          {errorPago && (
            <Alert type="error" title="Error al iniciar pago">{errorPago}</Alert>
          )}

          {errorSimulacion && (
            <Alert type="error" title="Error en simulacion">{errorSimulacion}</Alert>
          )}

          {datos.matricula.estado === 'MATRICULADA' ? (
            <Alert type="success" title="Matricula ya confirmada">
              Esta matricula ya esta en estado MATRICULADA. No necesitas volver a pagar.
            </Alert>
          ) : MODO_SIMULACION ? (
            <div className="border-2 border-[rgba(251,191,36,0.15)] bg-[rgba(251,191,36,0.04)] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 text-[#fbbf24]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <p className="text-sm font-bold text-[#fbbf24] tracking-wide">Modo Simulacion Stripe</p>
              </div>
              <p className="text-xs text-[#8a8a9a] mb-4 italic">
                No se conecta a Stripe real. Selecciona un resultado de prueba:
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                <button onClick={handleSimularExito} disabled={simulando} className="btn btn-primary">
                  {simulando ? 'Simulando...' : 'Simular Exitoso'}
                </button>
                <button onClick={handleSimularRechazo} disabled={simulando} className="btn bg-[#7f1d1d] text-[#fca5a5] border-[rgba(248,113,113,0.20)] hover:bg-[#991b1b] shadow-sm">
                  {simulando ? 'Simulando...' : 'Simular Rechazado'}
                </button>
                <button onClick={handleSimularError} disabled={simulando} className="btn bg-[#1c1c28] text-[#8a8a9a] border-[rgba(255,255,255,0.08)] hover:bg-[#22222e] shadow-sm">
                  {simulando ? 'Simulando...' : 'Simular Error'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <PagoStripeButton
                monto={datos.matricula.monto_total}
                onClick={handlePagar}
                disabled={!datos}
                loading={iniciandoPago}
              />
              <p className="text-xs text-[#555560] italic">
                Seras redirigido a Stripe para completar el pago.
              </p>
            </div>
          )}

          <div className="pt-2">
            <Link to="/confirmar-matricula" className="text-sm text-[#8a8a9a] hover:text-[#c8a96e] font-medium transition-colors">
              Volver a la reserva
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
