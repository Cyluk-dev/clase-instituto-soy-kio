import { apiClient } from '../config/api';
import type { Estudiante, HorariosDisponiblesView } from '../types';

/**
 * Servicio para validar la elegibilidad de un estudiante antes de matricularse.
 * CUS02: Consultar cursos disponibles por ciclo.
 * CUS02-1: Verificar prerrequisitos.
 * CUS02-2: Validar disponibilidad de vacantes.
 */

// ─── CUS02-1-1: Cursos del ciclo previo ────────────────────────────

export interface CursoHistorial {
  curso_id: number;
  curso_codigo: string;
  curso_nombre: string;
  ciclo_numero: number;
  estado_curso: 'EN_CURSO' | 'APROBADO' | 'DESAPROBADO' | 'RETIRADO';
  nota_final: number | null;
}

export interface ResultadoHistorial {
  tiene_ciclo_previo: boolean;
  cursos_previos: CursoHistorial[];
  cursos_desaprobados: CursoHistorial[];
  todos_aprobados: boolean;
}

function toNumber(value: unknown): number {
  return Number(value ?? 0);
}

function normalizarEstudiante(estudiante: Estudiante): Estudiante {
  return {
    ...estudiante,
    estudiante_id: toNumber(estudiante.estudiante_id),
  };
}

export interface CrearEstudiantePayload {
  dni: string;
  nombres: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
}

export interface EstudianteRegistrado {
  estudiante: Estudiante;
  mensaje: string;
}

async function obtenerEstudiante(estudianteId: number): Promise<Estudiante> {
  const data = await apiClient.get<Estudiante>(`/estudiantes/${estudianteId}`);
  return normalizarEstudiante(data);
}

async function registrarEstudiante(payload: CrearEstudiantePayload): Promise<EstudianteRegistrado> {
  const data = await apiClient.post<EstudianteRegistrado>('/estudiantes', payload);
  return {
    ...data,
    estudiante: normalizarEstudiante(data.estudiante),
  };
}

function toNullableNumber(value: unknown): number | null {
  return value === null || value === undefined || value === '' ? null : Number(value);
}

function normalizarCursoHistorial(curso: CursoHistorial): CursoHistorial {
  return {
    ...curso,
    curso_id: toNumber(curso.curso_id),
    ciclo_numero: toNumber(curso.ciclo_numero),
    nota_final: toNullableNumber(curso.nota_final),
  };
}

async function obtenerHistorial(estudianteId: number, cicloId: number): Promise<ResultadoHistorial> {
  const data = await apiClient.get<ResultadoHistorial>(`/estudiantes/${estudianteId}/historial`, {
    cicloId,
  });

  return {
    ...data,
    cursos_previos: (data.cursos_previos ?? []).map(normalizarCursoHistorial),
    cursos_desaprobados: (data.cursos_desaprobados ?? []).map(normalizarCursoHistorial),
  };
}

// ─── CUS02-1-2: Dependencias de cursos ────────────────────────────

export interface PrerrequisitoFaltante {
  curso_id: number;
  curso_codigo: string;
  curso_nombre: string;
  requiere_curso_id: number;
  requiere_curso_nombre: string;
}

export interface ResultadoPrerrequisitos {
  cumple_todos: boolean;
  prerrequisitos_faltantes: PrerrequisitoFaltante[];
}

async function validarPrerrequisitos(estudianteId: number, cicloId: number): Promise<ResultadoPrerrequisitos> {
  const data = await apiClient.get<ResultadoPrerrequisitos>(`/estudiantes/${estudianteId}/prerrequisitos`, {
    cicloId,
  });

  return {
    ...data,
    prerrequisitos_faltantes: (data.prerrequisitos_faltantes ?? []).map((item) => ({
      ...item,
      curso_id: toNumber(item.curso_id),
      requiere_curso_id: toNumber(item.requiere_curso_id),
    })),
  };
}

// ─── CUS02-2: Vacantes disponibles ───────────────────────────────

export interface VacanteSeccion {
  seccion_id: number;
  seccion_codigo: string;
  salon_nombre: string;
  capacidad_maxima: number;
  matriculados: number;
  vacantes_disponibles: number;
  monto_matricula: number;
}

export interface ResultadoVacantes {
  hay_vacantes: boolean;
  secciones: VacanteSeccion[];
}

function normalizarVacante(seccion: VacanteSeccion): VacanteSeccion {
  return {
    ...seccion,
    seccion_id: toNumber(seccion.seccion_id),
    capacidad_maxima: toNumber(seccion.capacidad_maxima),
    matriculados: toNumber(seccion.matriculados),
    vacantes_disponibles: toNumber(seccion.vacantes_disponibles),
    monto_matricula: toNumber(seccion.monto_matricula),
  };
}

async function obtenerVacantes(cicloId: number): Promise<ResultadoVacantes> {
  const data = await apiClient.get<ResultadoVacantes>('/secciones/vacantes', { cicloId });

  return {
    ...data,
    hay_vacantes: Boolean(data.hay_vacantes),
    secciones: (data.secciones ?? []).map(normalizarVacante),
  };
}

// ─── Oferta final consolidada (CUS02 resultado) ─────────────────

export interface OfertaCiclo {
  ciclo_id: number;
  ciclo_numero: number;
  ciclo_nombre: string;
  programa_id: number;
  secciones: HorariosDisponiblesView[];
}

async function obtenerOfertaDisponible(
  estudianteId: number,
  programaId: number,
): Promise<{
  valido: boolean;
  motivo_bloqueo?: string;
  cursos_desaprobados?: CursoHistorial[];
  prerrequisitos_faltantes?: PrerrequisitoFaltante[];
  oferta?: OfertaCiclo[];
}> {
  // Este endpoint del backend podria hacer las 3 validaciones en una sola llamada
  // como optimizacion. Por ahora, documentamos la estructura esperada.
  return apiClient.get('/cursos-disponibles/oferta', { estudianteId, programaId });
}

export const estudianteService = {
  obtenerEstudiante,
  registrarEstudiante,
  obtenerHistorial,
  validarPrerrequisitos,
  obtenerVacantes,
  obtenerOfertaDisponible,
};
