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

  const { programas, loading: loadingProgramas, error: errorProgramas, recargar: recargarProgramas } = useProgramas();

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
        if (cicloActualExiste) return actual;
        const cicloSesion = sesion.cicloId ? programa.ciclos.find((ciclo) => ciclo.ciclo_id === sesion.cicloId) : null;
        return cicloSesion?.ciclo_id ?? programa.ciclos[0]?.ciclo_id ?? null;
      });
    });
    return () => { cancelado = true; };
  }, [programa, sesion.cicloId]);

  const ciclo = useMemo(
    () => programa?.ciclos.find((item) => item.ciclo_id === cicloSeleccionado) ?? null,
    [programa, cicloSeleccionado],
  );

  const { historial, prerrequisitos, vacantes, validaciones, bloqueado, motivoBloqueo, recargar } = useEstudianteValidaciones(estudianteId, cicloSeleccionado);

  const algunaValidacionActiva = validaciones.historial.loading || validaciones.prerrequisitos.loading || validaciones.vacantes.loading;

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
        if (seccionActualExiste) return actual;
        const seccionSesion = sesion.seccionId ? vacantes.secciones.find((s) => s.seccion_id === sesion.seccionId) : null;
        return seccionSesion?.seccion_id ?? vacantes.secciones[0]?.seccion_id ?? null;
      });
    });
    return () => { cancelado = true; };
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
    !bloqueado && historial && prerrequisitos && vacantes?.hay_vacantes && seccionSeleccionada && !algunaValidacionActiva,
  );

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8 bg-gradient-to-r from-[#5eead4] to-transparent" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5eead4]">Validacion</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#f0f0f5] tracking-tight">Cursos Disponibles</h1>
        <p className="text-[#555560] mt-2 italic font-light text-sm sm:text-base">Validando tu elegibilidad para el programa seleccionado.</p>
      </div>

      {!estudianteId && (
        <Alert type="warning" title="Sin sesion activa">
          <p className="text-sm">
            No has iniciado sesion.{' '}
            <Link to="/" className="underline text-[#c8a96e] font-medium">Volver al inicio para iniciar sesion.</Link>
          </p>
        </Alert>
      )}

      {!programaId && estudianteId && (
        <Alert type="warning" title="Sin programa seleccionado">
          <p className="text-sm">
            No has seleccionado un programa.{' '}
            <Link to="/programas" className="underline text-[#c8a96e] font-medium">Ver programas disponibles.</Link>
          </p>
        </Alert>
      )}

      {estudianteId && programaId && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-[#8a8a9a] bg-[#0e0e14] border border-[rgba(255,255,255,0.05)] rounded-xl px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-[#c8a96e] shadow-[0_0_6px_rgba(200,169,110,0.5)]" />
              Estudiante: <strong className="text-[#f0f0f5]">#{estudianteId}</strong>
              <span className="text-[#555560]">|</span>
              Programa: <strong className="text-[#f0f0f5]">{programa?.programa_nombre ?? `#${programaId}`}</strong>
            </div>
            <button
              onClick={recargarTodo}
              disabled={loadingProgramas || algunaValidacionActiva}
              className="btn btn-secondary self-start sm:self-auto"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Recargar validaciones
            </button>
          </div>

          {loadingProgramas && <Spinner />}

          {errorProgramas && (
            <Alert type="error" title="Error al cargar programa">{errorProgramas}</Alert>
          )}

          {!loadingProgramas && !errorProgramas && !programa && (
            <Alert type="warning" title="Programa no disponible">El programa seleccionado ya no esta disponible.</Alert>
          )}

          {programa && (
            <div className="space-y-5">
              {/* Selector de ciclo */}
              <div className="card p-5">
                <h2 className="font-bold text-[#f0f0f5] mb-4 flex items-center gap-2 tracking-tight">
                  <svg className="w-5 h-5 text-[#5eead4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                  Elige un ciclo
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {programa.ciclos.map((item) => (
                    <button
                      key={item.ciclo_id}
                      onClick={() => seleccionarCicloLocal(item.ciclo_id)}
                      className={`text-left border-2 rounded-xl p-4 text-sm transition-all duration-300 ${
                        cicloSeleccionado === item.ciclo_id
                          ? 'border-[#5eead4] bg-[rgba(94,234,212,0.06)] shadow-[0_0_16px_-4px_rgba(94,234,212,0.2)]'
                          : 'border-[rgba(255,255,255,0.06)] bg-[#0e0e14] hover:border-[rgba(255,255,255,0.10)] hover:bg-[#13131d]'
                      }`}
                    >
                      <span className="block font-bold text-[#f0f0f5]">
                        Ciclo {item.ciclo_numero}: {item.ciclo_nombre}
                      </span>
                      <span className="block text-xs text-[#555560] mt-1">
                        {item.cursos.length} curso(s)
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cursos del ciclo */}
              {ciclo && (
                <div className="card p-5">
                  <h2 className="font-bold text-[#f0f0f5] mb-3 flex items-center gap-2 tracking-tight">
                    <svg className="w-5 h-5 text-[#5eead4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                    Cursos del ciclo seleccionado
                  </h2>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {ciclo.cursos.map((curso) => (
                      <li key={curso.curso_id} className="flex items-center gap-2.5 text-sm text-[#b0b0be] p-2.5 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(94,234,212,0.12)] transition-colors duration-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5eead4] shrink-0 shadow-[0_0_6px_rgba(94,234,212,0.5)]" />
                        <span className="font-mono text-[11px] text-[#555560] bg-[#0e0e14] px-1.5 py-0.5 rounded border border-[rgba(255,255,255,0.05)]">{curso.curso_codigo}</span>
                        <span className="font-medium">{curso.curso_nombre}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {algunaValidacionActiva && <Spinner />}

              {(validaciones.historial.error || validaciones.prerrequisitos.error || validaciones.vacantes.error) && (
                <div className="space-y-3">
                  {validaciones.historial.error && (
                    <Alert type="error" title="Error al cargar historial">{validaciones.historial.error}</Alert>
                  )}
                  {validaciones.prerrequisitos.error && (
                    <Alert type="error" title="Error al cargar prerrequisitos">{validaciones.prerrequisitos.error}</Alert>
                  )}
                  {validaciones.vacantes.error && (
                    <Alert type="error" title="Error al cargar vacantes">{validaciones.vacantes.error}</Alert>
                  )}
                </div>
              )}

              {!algunaValidacionActiva && (
                <>
                  {/* Validacion 1: Historial */}
                  <div className="card p-5">
                    <h3 className="font-bold text-[#f0f0f5] mb-3 flex items-center gap-2 tracking-tight">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[rgba(200,169,110,0.10)] text-[#c8a96e] text-xs font-bold border border-[rgba(200,169,110,0.15)]">1</span>
                      Cursos del ciclo previo
                    </h3>
                    {historial ? (
                      <div className="text-sm">
                        {historial.tiene_ciclo_previo ? (
                          <>
                            <div className="flex items-center gap-2 mb-2">
                              {historial.todos_aprobados ? (
                                <span className="badge badge-emerald">Aprobados</span>
                              ) : (
                                <span className="badge badge-rose">Desaprobados</span>
                              )}
                            </div>
                            {historial.cursos_desaprobados.length > 0 && (
                              <ul className="space-y-1.5 mt-2">
                                {historial.cursos_desaprobados.map((curso) => (
                                  <li key={curso.curso_id} className="flex items-center gap-2 text-[#fca5a5] bg-[rgba(248,113,113,0.06)] border border-[rgba(248,113,113,0.10)] rounded-lg px-3 py-2">
                                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="12" cy="12" r="10" />
                                      <line x1="15" y1="9" x2="9" y2="15" />
                                      <line x1="9" y1="9" x2="15" y2="15" />
                                    </svg>
                                    {curso.curso_nombre} - Nota: {curso.nota_final ?? 'N/A'}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </>
                        ) : (
                          <div className="flex items-center gap-2 text-[#8a8a9a]">
                            <svg className="w-5 h-5 text-[#555560]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                            No hay ciclo previo registrado. Estudiante nuevo.
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-[#555560] text-sm">Sin datos.</p>
                    )}
                  </div>

                  {/* Validacion 2: Prerrequisitos */}
                  <div className="card p-5">
                    <h3 className="font-bold text-[#f0f0f5] mb-3 flex items-center gap-2 tracking-tight">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[rgba(200,169,110,0.10)] text-[#c8a96e] text-xs font-bold border border-[rgba(200,169,110,0.15)]">2</span>
                      Dependencias de cursos
                    </h3>
                    {prerrequisitos ? (
                      <div className="text-sm">
                        {prerrequisitos.cumple_todos ? (
                          <div className="flex items-center gap-2 text-[#6ee7b7]">
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                              <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                            <span className="font-semibold">Todos los prerrequisitos cumplidos.</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 text-[#fca5a5] mb-2">
                              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="15" y1="9" x2="9" y2="15" />
                                <line x1="9" y1="9" x2="15" y2="15" />
                              </svg>
                              <span className="font-semibold">Faltan cursos previos requeridos.</span>
                            </div>
                            <ul className="space-y-1.5">
                              {prerrequisitos.prerrequisitos_faltantes.map((item) => (
                                <li key={item.curso_id} className="flex items-center gap-2 text-[#fca5a5] bg-[rgba(248,113,113,0.06)] border border-[rgba(248,113,113,0.10)] rounded-lg px-3 py-2">
                                  Para <strong>{item.curso_nombre}</strong> necesitas: {item.requiere_curso_nombre}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="text-[#555560] text-sm">Sin datos.</p>
                    )}
                  </div>

                  {/* Validacion 3: Vacantes */}
                  <div className="card p-5">
                    <h3 className="font-bold text-[#f0f0f5] mb-3 flex items-center gap-2 tracking-tight">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[rgba(200,169,110,0.10)] text-[#c8a96e] text-xs font-bold border border-[rgba(200,169,110,0.15)]">3</span>
                      Disponibilidad de vacantes
                    </h3>
                    {vacantes ? (
                      <div>
                        {vacantes.hay_vacantes ? (
                          <p className="text-sm text-[#6ee7b7] font-semibold mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                              <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                            Hay {vacantes.secciones.length} seccion(es) con vacantes disponibles.
                          </p>
                        ) : (
                          <p className="text-sm text-[#fca5a5] font-semibold mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="15" y1="9" x2="9" y2="15" />
                              <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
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
                      <p className="text-[#555560] text-sm">Sin datos.</p>
                    )}
                  </div>

                  {bloqueado ? (
                    <Alert type="error" title="No puedes matricularte">{motivoBloqueo}</Alert>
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
                        className="btn btn-primary"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                        </svg>
                        Responder encuesta de interes
                      </button>
                      <button
                        onClick={() => seleccionarDestino('/confirmar-matricula')}
                        disabled={!puedeContinuar}
                        className="btn btn-secondary"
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
