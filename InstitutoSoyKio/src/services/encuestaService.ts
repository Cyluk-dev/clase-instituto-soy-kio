import { apiClient } from '../config/api';


/**
 * Servicio para la encuesta de interes (CUS02-3).
 */

export interface CursoEncuesta {
  ciclo_curso_id: number;
  curso_id: number;
  curso_codigo: string;
  curso_nombre: string;
}

export interface CrearEncuestaPayload {
  estudiante_id: number;
  ciclo_id: number;
  comentario_general: string | null;
  cursos_favoritos: number[]; // ciclo_curso_id
}

export interface EncuestaGuardada {
  encuesta_id: number;
  mensaje: string;
}

function toNumber(value: unknown): number {
  return Number(value ?? 0);
}

/**
 * Obtiene los cursos del ciclo siguiente para mostrar en la encuesta.
 */
async function obtenerCursosDelCiclo(cicloId: number): Promise<CursoEncuesta[]> {
  const data = await apiClient.get<CursoEncuesta[]>(`/ciclos/${cicloId}/cursos-encuesta`);

  return Array.isArray(data)
    ? data.map((curso) => ({
      ...curso,
      ciclo_curso_id: toNumber(curso.ciclo_curso_id),
      curso_id: toNumber(curso.curso_id),
    }))
    : [];
}

/**
 * Guarda la respuesta de la encuesta.
 */
async function guardarEncuesta(payload: CrearEncuestaPayload): Promise<EncuestaGuardada> {
  const data = await apiClient.post<EncuestaGuardada>('/encuestas', payload);

  return {
    ...data,
    encuesta_id: toNumber(data.encuesta_id),
  };
}

export const encuestaService = {
  obtenerCursosDelCiclo,
  guardarEncuesta,
};
