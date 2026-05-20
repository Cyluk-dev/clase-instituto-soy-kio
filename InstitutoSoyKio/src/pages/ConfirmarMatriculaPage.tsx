import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { useMatricula } from '../hooks/useMatricula';
import { estudianteService, type VacanteSeccion } from '../services/estudianteService';
import SeccionSelector from '../components/SeccionSelector';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

export default function ConfirmarMatriculaPage() {
  const navigate = useNavigate();
  const { sesion, seleccionarSeccion, asignarMatricula } = useSesion();
  const {
    matricula,
    mensaje,
    loading,
    error,
    crearReserva,
    solicitarAviso,
    avisoExito,
    avisoError,
    avisoLoading,
  } = useMatricula();

  const [secciones, setSecciones] = useState<VacanteSeccion[] | null>(null);
  const [loadingSecciones, setLoadingSecciones] = useState(false);
  const [errorSecciones, setErrorSecciones] = useState<string | null>(null);
  const [seccionSeleccionada, setSeccionSeleccionada] = useState<number | null>(sesion.seccionId);
  const [quiereAviso, setQuiereAviso] = useState(false);

  const estudianteId = sesion.estudianteId;
  const cicloId = sesion.cicloId;

  useEffect(() => {
    let cancelado = false;
    if (!cicloId) {
      queueMicrotask(() => { if (!cancelado) setSecciones(null); });
      return () => { cancelado = true; };
    }
    queueMicrotask(() => {
      if (cancelado) return;
      setLoadingSecciones(true);
      setErrorSecciones(null);
    });
    estudianteService
      .obtenerVacantes(cicloId)
      .then((resultado) => {
        if (cancelado) return;
        setSecciones(resultado.secciones);
        setSeccionSeleccionada((actual) => {
          const existeActual = actual && resultado.secciones.some((s) => s.seccion_id === actual);
          if (existeActual) return actual;
          const existeSesion = sesion.seccionId ? resultado.secciones.find((s) => s.seccion_id === sesion.seccionId) : null;
          return existeSesion?.seccion_id ?? resultado.secciones[0]?.seccion_id ?? null;
        });
      })
      .catch((err) => {
        if (cancelado) return;
        setErrorSecciones(err instanceof Error ? err.message : 'Error al cargar secciones');
      })
      .finally(() => { if (!cancelado) setLoadingSecciones(false); });
    return () => { cancelado = true; };
  }, [cicloId, sesion.seccionId]);

  const seccion = useMemo(
    () => secciones?.find((item) => item.seccion_id === seccionSeleccionada) ?? null,
    [secciones, seccionSeleccionada],
  );

  const montoTotal = seccion?.monto_matricula ?? 0;

  const handleConfirmar = async () => {
    if (!estudianteId || !seccionSeleccionada || !seccion) return;
    seleccionarSeccion(seccionSeleccionada);
    const nuevaMatricula = await crearReserva({
      estudiante_id: estudianteId,
      seccion_id: seccionSeleccionada,
      monto_total: montoTotal,
    });
    if (nuevaMatricula?.estado === 'RESERVADA' && quiereAviso) {
      await solicitarAviso(nuevaMatricula.matricula_id);
    }
  };

  const handleSolicitarAviso = async () => {
    if (!matricula) return;
    await solicitarAviso(matricula.matricula_id);
  };

  const handleIrAPagar = () => {
    if (matricula) {
      asignarMatricula(matricula.matricula_id);
      navigate('/pago');
    }
  };

  if (!estudianteId) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Confirmar Matricula</h1>
        <Alert type="warning" title="Sin sesion activa">
          <p className="text-sm">
            No has iniciado sesion.{' '}
            <Link to="/" className="underline text-[#c8a96e] font-medium">Volver al inicio para iniciar sesion.</Link>
          </p>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8 bg-gradient-to-r from-[#5eead4] to-transparent" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5eead4]">Reserva</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Confirmar Matricula</h1>
        <p className="text-[#555560] mt-2 italic font-light text-sm sm:text-base">Selecciona una seccion disponible y confirma tu reserva.</p>
      </div>

      {!cicloId && (
        <Alert type="warning" title="Sin ciclo seleccionado">
          <p className="text-sm">
            Primero elige un ciclo con vacantes.{' '}
            <Link to="/cursos-disponibles" className="underline text-[#c8a96e] font-medium">Volver a cursos disponibles.</Link>
          </p>
        </Alert>
      )}

      {(loading || loadingSecciones || avisoLoading) && <Spinner />}

      {errorSecciones && (
        <Alert type="error" title="Error al cargar secciones">{errorSecciones}</Alert>
      )}

      {error && (
        <Alert type="error" title="Error al reservar matricula">
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="mt-2 text-sm underline font-medium text-[#c8a96e]">
            Intentar de nuevo
          </button>
        </Alert>
      )}

      {!matricula && !loading && cicloId && (
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm text-[#8a8a9a] mb-6 bg-[#0e0e14] border border-[rgba(255,255,255,0.05)] rounded-xl px-3 py-2">
            <span className="w-2 h-2 rounded-full bg-[#c8a96e] shadow-[0_0_6px_rgba(200,169,110,0.5)]" />
            Estudiante: <strong className="text-[#f0f0f5]">#{estudianteId}</strong>
            <span className="text-[#555560]">|</span>
            Ciclo: <strong className="text-[#f0f0f5]">#{cicloId}</strong>
          </div>

          <h2 className="font-bold text-[#f0f0f5] mb-3 flex items-center gap-2 tracking-tight">
            <svg className="w-5 h-5 text-[#5eead4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Selecciona una seccion:
          </h2>
          <SeccionSelector
            secciones={secciones}
            seleccionada={seccionSeleccionada}
            onSelect={(id) => { setSeccionSeleccionada(id); seleccionarSeccion(id); }}
            loading={loadingSecciones}
          />

          {seccion && (
            <div className="mt-5 p-4 bg-[#0e0e14] rounded-xl border border-[rgba(255,255,255,0.06)]">
              <p className="text-sm text-[#8a8a9a] mb-1">
                <strong className="text-[#f0f0f5]">Resumen:</strong>
              </p>
              <p className="text-sm text-[#8a8a9a]">
                Seccion: <span className="text-[#f0f0f5]">{seccion.seccion_codigo} - {seccion.salon_nombre}</span>
              </p>
              <p className="text-2xl font-extrabold text-gradient-gold mt-2">
                Monto a pagar: S/ {montoTotal.toFixed(2)}
              </p>
            </div>
          )}

          <div className="mt-4">
            <label className="flex items-center gap-2.5 text-sm text-[#b0b0be] cursor-pointer select-none p-2 rounded-lg hover:bg-[rgba(255,255,255,0.02)] transition-colors duration-300">
              <input
                type="checkbox"
                checked={quiereAviso}
                onChange={(e) => setQuiereAviso(e.target.checked)}
                className="h-4 w-4 accent-[#c8a96e] rounded"
              />
              <span>Quiero que me avisen sobre mi matricula</span>
            </label>
          </div>

          <div className="flex items-center gap-3 mt-5 pt-2">
            <button
              onClick={handleConfirmar}
              disabled={!seccionSeleccionada || !seccion || loading || loadingSecciones}
              className="btn btn-primary"
            >
              {loading ? 'Reservando...' : 'Confirmar Matricula'}
            </button>
            <Link to="/cursos-disponibles" className="text-sm text-[#8a8a9a] hover:text-[#c8a96e] font-medium transition-colors">
              Volver
            </Link>
          </div>
        </div>
      )}

      {matricula && (
        <div className="card p-6 sm:p-8 space-y-5">
          <Alert
            type={matricula.estado === 'MATRICULADA' ? 'success' : 'info'}
            title={matricula.estado === 'MATRICULADA' ? 'Matricula ya confirmada' : 'Matricula reservada correctamente'}
          >
            {mensaje && <p className="mb-1">{mensaje}</p>}
            <p>
              {matricula.estado === 'MATRICULADA' ? 'Tu matricula' : 'Tu reserva'}{' '}
              <strong className="text-[#c8a96e]">#{matricula.matricula_id}</strong> esta registrada.
            </p>
            <div className="flex flex-wrap gap-3 mt-3 text-sm">
              <span className="badge badge-gold">Estado: <strong>{matricula.estado}</strong></span>
              <span className="badge badge-cyan">Monto: <strong>S/ {matricula.monto_total.toFixed(2)}</strong></span>
            </div>
          </Alert>

          <div className="space-y-4">
            {matricula.estado === 'RESERVADA' && !matricula.quiere_aviso && !avisoExito && (
              <div className="card p-5 bg-[rgba(255,255,255,0.02)] border-[rgba(255,255,255,0.06)]">
                <p className="text-sm text-[#b0b0be] mb-3 italic">
                  Deseas recibir notificaciones sobre el estado de tu matricula?
                </p>
                {avisoError && <div className="mb-3"><Alert type="error">{avisoError}</Alert></div>}
                <button
                  onClick={handleSolicitarAviso}
                  disabled={avisoLoading}
                  className="btn btn-secondary bg-[#1c1c28] text-[#f0f0f5] border-[rgba(255,255,255,0.10)] hover:bg-[#22222e]"
                >
                  {avisoLoading ? 'Registrando...' : 'Si, quiero que me avisen'}
                </button>
              </div>
            )}

            {avisoExito && (
              <Alert type="info">
                Aviso registrado. Te notificaremos por email cuando tu matricula cambie de estado.
              </Alert>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              {matricula.estado === 'RESERVADA' && (
                <button onClick={handleIrAPagar} className="btn btn-cyan">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                  Ir a pagar ahora
                </button>
              )}
              <Link to="/" className="btn btn-secondary">
                Volver al inicio
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
