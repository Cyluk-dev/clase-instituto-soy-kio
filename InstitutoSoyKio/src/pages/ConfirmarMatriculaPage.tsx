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
      queueMicrotask(() => {
        if (!cancelado) {
          setSecciones(null);
        }
      });

      return () => {
        cancelado = true;
      };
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
          if (existeActual) {
            return actual;
          }

          const existeSesion = sesion.seccionId
            ? resultado.secciones.find((s) => s.seccion_id === sesion.seccionId)
            : null;

          return existeSesion?.seccion_id ?? resultado.secciones[0]?.seccion_id ?? null;
        });
      })
      .catch((err) => {
        if (cancelado) return;
        setErrorSecciones(err instanceof Error ? err.message : 'Error al cargar secciones');
      })
      .finally(() => {
        if (!cancelado) {
          setLoadingSecciones(false);
        }
      });

    return () => {
      cancelado = true;
    };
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Confirmar Matricula</h1>
        <Alert type="warning" title="Sin sesion activa">
          <p className="text-sm">
            No has iniciado sesion.{' '}
            <Link to="/" className="underline text-blue-600">
              Volver al inicio para iniciar sesion.
            </Link>
          </p>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Confirmar Matricula
      </h1>
      <p className="text-gray-600 text-sm mb-6">
        Selecciona una seccion disponible y confirma tu reserva.
      </p>

      {!cicloId && (
        <Alert type="warning" title="Sin ciclo seleccionado">
          <p className="text-sm">
            Primero elige un ciclo con vacantes.{' '}
            <Link to="/cursos-disponibles" className="underline text-blue-600">
              Volver a cursos disponibles.
            </Link>
          </p>
        </Alert>
      )}

      {(loading || loadingSecciones || avisoLoading) && <Spinner />}

      {errorSecciones && (
        <Alert type="error" title="Error al cargar secciones">
          {errorSecciones}
        </Alert>
      )}

      {error && (
        <Alert type="error" title="Error al reservar matricula">
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-sm underline"
          >
            Intentar de nuevo
          </button>
        </Alert>
      )}

      {!matricula && !loading && cicloId && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <p className="text-sm text-gray-600 mb-4">
            Estudiante: <strong>#{estudianteId}</strong> | Ciclo:{' '}
            <strong>#{cicloId}</strong>
          </p>

          <h2 className="font-semibold text-gray-800 mb-3 text-sm">
            Selecciona una seccion:
          </h2>
          <SeccionSelector
            secciones={secciones}
            seleccionada={seccionSeleccionada}
            onSelect={(id) => {
              setSeccionSeleccionada(id);
              seleccionarSeccion(id);
            }}
            loading={loadingSecciones}
          />

          {seccion && (
            <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
              <p className="text-sm text-gray-700">
                <strong>Resumen:</strong>
              </p>
              <p className="text-sm text-gray-600">
                Seccion: {seccion.seccion_codigo} - {seccion.salon_nombre}
              </p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                Monto a pagar: S/ {montoTotal.toFixed(2)}
              </p>
            </div>
          )}

          <div className="mt-4">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={quiereAviso}
                onChange={(e) => setQuiereAviso(e.target.checked)}
                className="h-4 w-4 text-blue-600"
              />
              Quiero que me avisen sobre mi matricula
            </label>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleConfirmar}
              disabled={!seccionSeleccionada || !seccion || loading || loadingSecciones}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              {loading ? 'Reservando...' : 'Confirmar Matricula'}
            </button>
            <Link
              to="/cursos-disponibles"
              className="text-sm text-gray-600 hover:underline"
            >
              Volver
            </Link>
          </div>
        </div>
      )}

      {matricula && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <Alert
            type="success"
            title={matricula.estado === 'MATRICULADA' ? 'Matricula ya confirmada' : 'Matricula reservada correctamente'}
          >
            {mensaje && <p>{mensaje}</p>}
            <p>
              {matricula.estado === 'MATRICULADA' ? 'Tu matricula' : 'Tu reserva'}{' '}
              <strong>#{matricula.matricula_id}</strong> esta registrada.
            </p>
            <p className="text-sm mt-1">
              Estado: <strong>{matricula.estado}</strong>
            </p>
            <p className="text-sm">
              Monto: <strong>S/ {matricula.monto_total.toFixed(2)}</strong>
            </p>
          </Alert>

          <div className="mt-4 space-y-3">
            {matricula.estado === 'RESERVADA' && !matricula.quiere_aviso && !avisoExito && (
              <div className="border border-gray-200 rounded p-4 bg-gray-50">
                <p className="text-sm text-gray-700 mb-2">
                  Deseas recibir notificaciones sobre el estado de tu matricula?
                </p>
                {avisoError && <Alert type="error">{avisoError}</Alert>}
                <button
                  onClick={handleSolicitarAviso}
                  disabled={avisoLoading}
                  className="px-3 py-1.5 bg-gray-800 text-white rounded hover:bg-gray-900 text-sm disabled:opacity-50"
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

            <div className="flex gap-3 pt-2">
              {matricula.estado === 'RESERVADA' && (
                <button
                  onClick={handleIrAPagar}
                  className="inline-block px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  Ir a pagar ahora
                </button>
              )}
              <Link
                to="/"
                className="inline-block px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm"
              >
                Volver al inicio
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
