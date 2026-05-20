import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { useEstudianteValidaciones } from '../hooks/useEstudiante';
import { useProgramas } from '../hooks/useProgramas';
import SeccionSelector from '../components/SeccionSelector';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

export default function CursosDisponiblesPage() {
  const navigate = useNavigate();
  const { sesion, seleccionarCiclo, seleccionarSeccion } = useSesion();
  const estudianteId = sesion.estudianteId;
  const programaId = sesion.programaId;
  const [cicloSeleccionado, setCicloSeleccionado] = useState<number | null>(sesion.cicloId);
  const [seccionSeleccionada, setSeccionSeleccionada] = useState<number | null>(sesion.seccionId);

  const {
    programas,
    loading: loadingProgramas,
    error: errorProgramas,
    recargar: recargarProgramas,
  } = useProgramas();

  const programa = useMemo(
    () => programas?.find((item) => item.programa_id === programaId) ?? null,
    [programas, programaId],
  );

  useEffect(() => {
    let cancelado = false;

    queueMicrotask(() => {
      if (cancelado) return;

      if (!programa) {
        setCicloSeleccionado(null);
        setSeccionSeleccionada(null);
        return;
      }

      setCicloSeleccionado((actual) => {
        const cicloActualExiste = actual && programa.ciclos.some((ciclo) => ciclo.ciclo_id === actual);
        if (cicloActualExiste) {
          return actual;
        }

        const cicloSesion = sesion.cicloId
          ? programa.ciclos.find((ciclo) => ciclo.ciclo_id === sesion.cicloId)
          : null;

        return cicloSesion?.ciclo_id ?? programa.ciclos[0]?.ciclo_id ?? null;
      });
    });

    return () => {
      cancelado = true;
    };
  }, [programa, sesion.cicloId]);

  const ciclo = useMemo(
    () => programa?.ciclos.find((item) => item.ciclo_id === cicloSeleccionado) ?? null,
    [programa, cicloSeleccionado],
  );

  const {
    historial,
    prerrequisitos,
    vacantes,
    validaciones,
    bloqueado,
    motivoBloqueo,
    recargar,
  } = useEstudianteValidaciones(estudianteId, cicloSeleccionado);

  const algunaValidacionActiva = validaciones.historial.loading ||
    validaciones.prerrequisitos.loading ||
    validaciones.vacantes.loading;

  useEffect(() => {
    let cancelado = false;

    queueMicrotask(() => {
      if (cancelado) return;

      if (!vacantes?.secciones.length) {
        setSeccionSeleccionada(null);
        return;
      }

      setSeccionSeleccionada((actual) => {
        const seccionActualExiste = actual && vacantes.secciones.some((s) => s.seccion_id === actual);
        if (seccionActualExiste) {
          return actual;
        }

        const seccionSesion = sesion.seccionId
          ? vacantes.secciones.find((s) => s.seccion_id === sesion.seccionId)
          : null;

        return seccionSesion?.seccion_id ?? vacantes.secciones[0]?.seccion_id ?? null;
      });
    });

    return () => {
      cancelado = true;
    };
  }, [vacantes, sesion.seccionId]);

  const seleccionarCicloLocal = (cicloId: number) => {
    setCicloSeleccionado(cicloId);
    setSeccionSeleccionada(null);
  };

  const seleccionarDestino = (destino: '/encuesta' | '/confirmar-matricula') => {
    if (!cicloSeleccionado || !seccionSeleccionada) return;

    seleccionarCiclo(cicloSeleccionado);
    seleccionarSeccion(seccionSeleccionada);
    navigate(destino);
  };

  const recargarTodo = () => {
    recargarProgramas();
    recargar();
  };

  const puedeContinuar = Boolean(
    !bloqueado &&
    historial &&
    prerrequisitos &&
    vacantes?.hay_vacantes &&
    seccionSeleccionada &&
    !algunaValidacionActiva,
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Cursos Disponibles
      </h1>
      <p className="text-gray-600 text-sm mb-6">
        Validando tu elegibilidad para el programa seleccionado.
      </p>

      {!estudianteId && (
        <Alert type="warning" title="Sin sesion activa">
          <p className="text-sm">
            No has iniciado sesion.{' '}
            <Link to="/" className="underline text-blue-600">
              Volver al inicio para iniciar sesion.
            </Link>
          </p>
        </Alert>
      )}

      {!programaId && estudianteId && (
        <Alert type="warning" title="Sin programa seleccionado">
          <p className="text-sm">
            No has seleccionado un programa.{' '}
            <Link to="/programas" className="underline text-blue-600">
              Ver programas disponibles.
            </Link>
          </p>
        </Alert>
      )}

      {estudianteId && programaId && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              Estudiante: <strong>#{estudianteId}</strong> | Programa:{' '}
              <strong>{programa?.programa_nombre ?? `#${programaId}`}</strong>
            </p>
            <button
              onClick={recargarTodo}
              disabled={loadingProgramas || algunaValidacionActiva}
              className="text-sm px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              Recargar validaciones
            </button>
          </div>

          {loadingProgramas && <Spinner />}

          {errorProgramas && (
            <Alert type="error" title="Error al cargar programa">
              {errorProgramas}
            </Alert>
          )}

          {!loadingProgramas && !errorProgramas && !programa && (
            <Alert type="warning" title="Programa no disponible">
              El programa seleccionado ya no esta disponible.
            </Alert>
          )}

          {programa && (
            <div className="space-y-4 mb-6">
              <div className="border border-gray-200 rounded-lg p-4 bg-white">
                <h2 className="font-semibold text-gray-800 mb-3 text-sm">
                  Elige un ciclo
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {programa.ciclos.map((item) => (
                    <button
                      key={item.ciclo_id}
                      onClick={() => seleccionarCicloLocal(item.ciclo_id)}
                      className={`text-left border rounded p-3 text-sm ${
                        cicloSeleccionado === item.ciclo_id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <span className="block font-semibold text-gray-900">
                        Ciclo {item.ciclo_numero}: {item.ciclo_nombre}
                      </span>
                      <span className="block text-xs text-gray-500 mt-1">
                        {item.cursos.length} curso(s)
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {ciclo && (
                <div className="border border-gray-200 rounded-lg p-4 bg-white">
                  <h2 className="font-semibold text-gray-800 mb-2 text-sm">
                    Cursos del ciclo seleccionado
                  </h2>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {ciclo.cursos.map((curso) => (
                      <li key={curso.curso_id}>
                        <span className="font-mono text-xs text-gray-500">{curso.curso_codigo}</span>{' '}
                        {curso.curso_nombre}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {algunaValidacionActiva && <Spinner />}

              {(validaciones.historial.error || validaciones.prerrequisitos.error || validaciones.vacantes.error) && (
                <div className="space-y-2">
                  {validaciones.historial.error && (
                    <Alert type="error" title="Error al cargar historial">
                      {validaciones.historial.error}
                    </Alert>
                  )}
                  {validaciones.prerrequisitos.error && (
                    <Alert type="error" title="Error al cargar prerrequisitos">
                      {validaciones.prerrequisitos.error}
                    </Alert>
                  )}
                  {validaciones.vacantes.error && (
                    <Alert type="error" title="Error al cargar vacantes">
                      {validaciones.vacantes.error}
                    </Alert>
                  )}
                </div>
              )}

              {!algunaValidacionActiva && (
                <>
                  <div className="border border-gray-200 rounded-lg p-4 bg-white">
                    <h3 className="font-semibold text-gray-800 mb-2 text-sm">
                      1. Cursos del ciclo previo
                    </h3>
                    {historial ? (
                      <div className="text-sm">
                        {historial.tiene_ciclo_previo ? (
                          <>
                            <p>
                              {historial.todos_aprobados ? (
                                <span className="text-green-700 font-medium">
                                  Aprobados todos los cursos del ciclo previo.
                                </span>
                              ) : (
                                <span className="text-red-700 font-medium">
                                  Tienes cursos desaprobados.
                                </span>
                              )}
                            </p>
                            {historial.cursos_desaprobados.length > 0 && (
                              <ul className="mt-1 ml-4 list-disc text-red-600">
                                {historial.cursos_desaprobados.map((curso) => (
                                  <li key={curso.curso_id}>
                                    {curso.curso_nombre} - Nota: {curso.nota_final ?? 'N/A'}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </>
                        ) : (
                          <span className="text-gray-600">
                            No hay ciclo previo registrado. Estudiante nuevo.
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">Sin datos.</p>
                    )}
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4 bg-white">
                    <h3 className="font-semibold text-gray-800 mb-2 text-sm">
                      2. Dependencias de cursos
                    </h3>
                    {prerrequisitos ? (
                      <div className="text-sm">
                        {prerrequisitos.cumple_todos ? (
                          <span className="text-green-700 font-medium">
                            Todos los prerrequisitos cumplidos.
                          </span>
                        ) : (
                          <>
                            <span className="text-red-700 font-medium">
                              Faltan cursos previos requeridos.
                            </span>
                            <ul className="mt-1 ml-4 list-disc text-red-600">
                              {prerrequisitos.prerrequisitos_faltantes.map((item) => (
                                <li key={item.curso_id}>
                                  Para <strong>{item.curso_nombre}</strong> necesitas:{' '}
                                  {item.requiere_curso_nombre}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">Sin datos.</p>
                    )}
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4 bg-white">
                    <h3 className="font-semibold text-gray-800 mb-2 text-sm">
                      3. Disponibilidad de vacantes
                    </h3>
                    {vacantes ? (
                      <div>
                        {vacantes.hay_vacantes ? (
                          <p className="text-sm text-green-700 font-medium mb-3">
                            Hay {vacantes.secciones.length} seccion(es) con vacantes disponibles.
                          </p>
                        ) : (
                          <p className="text-sm text-red-700 font-medium">
                            No hay vacantes disponibles actualmente.
                          </p>
                        )}

                        {vacantes.hay_vacantes && (
                          <SeccionSelector
                            secciones={vacantes.secciones}
                            seleccionada={seccionSeleccionada}
                            onSelect={setSeccionSeleccionada}
                          />
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">Sin datos.</p>
                    )}
                  </div>

                  {bloqueado ? (
                    <Alert type="error" title="No puedes matricularte">
                      {motivoBloqueo}
                    </Alert>
                  ) : (
                    historial && prerrequisitos && vacantes && (
                      <Alert type="success" title="Puedes matricularte">
                        Cumples todos los requisitos y hay vacantes disponibles.
                      </Alert>
                    )
                  )}

                  {!bloqueado && historial && prerrequisitos && vacantes && (
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        onClick={() => seleccionarDestino('/encuesta')}
                        disabled={!puedeContinuar}
                        className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50"
                      >
                        Responder encuesta de interes
                      </button>
                      <button
                        onClick={() => seleccionarDestino('/confirmar-matricula')}
                        disabled={!puedeContinuar}
                        className="inline-block px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm disabled:opacity-50"
                      >
                        Continuar sin encuesta
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
