import { useState, useCallback } from 'react';
import { encuestaService, type CursoEncuesta } from '../services/encuestaService';

interface UseEncuestaReturn {
  cursos: CursoEncuesta[] | null;
  loadingCursos: boolean;
  errorCursos: string | null;
  guardando: boolean;
  errorGuardar: string | null;
  exito: boolean;
  cargarCursos: (cicloId: number) => void;
  guardar: (
    estudianteId: number,
    cicloId: number,
    comentario: string | null,
    cursosFavoritos: number[]
  ) => Promise<void>;
}

export function useEncuesta(): UseEncuestaReturn {
  const [cursos, setCursos] = useState<CursoEncuesta[] | null>(null);
  const [loadingCursos, setLoadingCursos] = useState(false);
  const [errorCursos, setErrorCursos] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  const cargarCursos = useCallback(async (cicloId: number) => {
    setLoadingCursos(true);
    setErrorCursos(null);
    try {
      const data = await encuestaService.obtenerCursosDelCiclo(cicloId);
      setCursos(data);
    } catch (err) {
      setErrorCursos(err instanceof Error ? err.message : 'Error al cargar cursos');
    } finally {
      setLoadingCursos(false);
    }
  }, []);

  const guardar = useCallback(
    async (
      estudianteId: number,
      cicloId: number,
      comentario: string | null,
      cursosFavoritos: number[]
    ) => {
      setGuardando(true);
      setErrorGuardar(null);
      setExito(false);
      try {
        await encuestaService.guardarEncuesta({
          estudiante_id: estudianteId,
          ciclo_id: cicloId,
          comentario_general: comentario,
          cursos_favoritos: cursosFavoritos,
        });
        setExito(true);
      } catch (err) {
        setErrorGuardar(err instanceof Error ? err.message : 'Error al guardar encuesta');
      } finally {
        setGuardando(false);
      }
    },
    []
  );

  return {
    cursos,
    loadingCursos,
    errorCursos,
    guardando,
    errorGuardar,
    exito,
    cargarCursos,
    guardar,
  };
}
