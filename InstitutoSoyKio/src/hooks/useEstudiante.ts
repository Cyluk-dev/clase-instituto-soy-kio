import { useState, useEffect, useCallback } from 'react';
import { estudianteService, type ResultadoHistorial, type ResultadoPrerrequisitos, type ResultadoVacantes } from '../services/estudianteService';

interface Validacion {
  loading: boolean;
  error: string | null;
}

interface UseEstudianteValidacionesReturn {
  historial: ResultadoHistorial | null;
  prerrequisitos: ResultadoPrerrequisitos | null;
  vacantes: ResultadoVacantes | null;
  validaciones: {
    historial: Validacion;
    prerrequisitos: Validacion;
    vacantes: Validacion;
  };
  bloqueado: boolean;
  motivoBloqueo: string | null;
  recargar: () => void;
}

export function useEstudianteValidaciones(
  estudianteId: number | null,
  cicloId: number | null,
): UseEstudianteValidacionesReturn {
  const [historial, setHistorial] = useState<ResultadoHistorial | null>(null);
  const [prerrequisitos, setPrerrequisitos] = useState<ResultadoPrerrequisitos | null>(null);
  const [vacantes, setVacantes] = useState<ResultadoVacantes | null>(null);

  const [loadH, setLoadH] = useState(false);
  const [loadP, setLoadP] = useState(false);
  const [loadV, setLoadV] = useState(false);

  const [errH, setErrH] = useState<string | null>(null);
  const [errP, setErrP] = useState<string | null>(null);
  const [errV, setErrV] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setHistorial(null);
    setPrerrequisitos(null);
    setVacantes(null);

    if (!estudianteId || !cicloId) {
      setLoadH(false);
      setLoadP(false);
      setLoadV(false);
      setErrH(null);
      setErrP(null);
      setErrV(null);
      return;
    }

    setLoadH(true);
    setLoadP(true);
    setLoadV(true);
    setErrH(null);
    setErrP(null);
    setErrV(null);

    // Ejecutar las 3 validaciones en paralelo (CUS02-1-1, CUS02-1-2, CUS02-2)
    await Promise.all([
      estudianteService
        .obtenerHistorial(estudianteId, cicloId)
        .then(setHistorial)
        .catch((e) => setErrH(e instanceof Error ? e.message : 'Error en historial'))
        .finally(() => setLoadH(false)),

      estudianteService
        .validarPrerrequisitos(estudianteId, cicloId)
        .then(setPrerrequisitos)
        .catch((e) => setErrP(e instanceof Error ? e.message : 'Error en prerrequisitos'))
        .finally(() => setLoadP(false)),

      estudianteService
        .obtenerVacantes(cicloId)
        .then(setVacantes)
        .catch((e) => setErrV(e instanceof Error ? e.message : 'Error en vacantes'))
        .finally(() => setLoadV(false)),
    ]);
  }, [estudianteId, cicloId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void cargar();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [cargar]);

  // Calcular si esta bloqueado y por que
  let bloqueado = false;
  let motivoBloqueo: string | null = null;

  if (historial && !historial.todos_aprobados && historial.cursos_desaprobados.length > 0) {
    bloqueado = true;
    motivoBloqueo = `Tienes ${historial.cursos_desaprobados.length} curso(s) desaprobado(s) en el ciclo previo.`;
  } else if (prerrequisitos && !prerrequisitos.cumple_todos) {
    bloqueado = true;
    const faltantes = prerrequisitos.prerrequisitos_faltantes
      .map((p) => p.requiere_curso_nombre)
      .join(', ');
    motivoBloqueo = `Te faltan cursos previos requeridos: ${faltantes}`;
  } else if (vacantes && !vacantes.hay_vacantes) {
    bloqueado = true;
    motivoBloqueo = 'No tenemos vacantes disponibles actualmente.';
  }

  return {
    historial,
    prerrequisitos,
    vacantes,
    validaciones: {
      historial: { loading: loadH, error: errH },
      prerrequisitos: { loading: loadP, error: errP },
      vacantes: { loading: loadV, error: errV },
    },
    bloqueado,
    motivoBloqueo,
    recargar: cargar,
  };
}
