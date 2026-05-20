import { apiClient } from '../config/api';
import type { ProgramaCicloCursoView } from '../types';

/**
 * Servicio para consultar el catalogo academico.
 * CUS01: Mostrar programas tecnicos.
 * CUS01-1: Organizar programas por ciclos academicos.
 */

export interface ProgramaAgrupado {
  programa_id: number;
  programa_codigo: string;
  programa_nombre: string;
  ciclos: CicloAgrupado[];
}

export interface CicloAgrupado {
  ciclo_id: number;
  ciclo_numero: number;
  ciclo_nombre: string;
  cursos: CursoItem[];
}

export interface CursoItem {
  curso_id: number;
  curso_codigo: string;
  curso_nombre: string;
}

function toNumber(value: unknown): number {
  return Number(value ?? 0);
}

function normalizarFila(fila: ProgramaCicloCursoView): ProgramaCicloCursoView {
  return {
    ...fila,
    programa_id: toNumber(fila.programa_id),
    ciclo_id: toNumber(fila.ciclo_id),
    ciclo_numero: toNumber(fila.ciclo_numero),
    curso_id: toNumber(fila.curso_id),
  };
}

/**
 * Obtiene la vista plana de programas-ciclos-cursos desde el backend
 * y la agrupa jerarquicamente (CUS01-1).
 */
async function obtenerProgramasConCiclos(): Promise<ProgramaAgrupado[]> {
  const data = await apiClient.get<ProgramaCicloCursoView[]>('/vistas/programas-ciclos-cursos');
  const filas = Array.isArray(data) ? data.map(normalizarFila) : [];

  // Agrupar: programa -> ciclos -> cursos
  const mapaProgramas = new Map<number, ProgramaAgrupado>();

  for (const fila of filas) {
    if (!mapaProgramas.has(fila.programa_id)) {
      mapaProgramas.set(fila.programa_id, {
        programa_id: fila.programa_id,
        programa_codigo: fila.programa_codigo,
        programa_nombre: fila.programa_nombre,
        ciclos: [],
      });
    }

    const programa = mapaProgramas.get(fila.programa_id)!;
    let ciclo = programa.ciclos.find((c) => c.ciclo_id === fila.ciclo_id);

    if (!ciclo) {
      ciclo = {
        ciclo_id: fila.ciclo_id,
        ciclo_numero: fila.ciclo_numero,
        ciclo_nombre: fila.ciclo_nombre,
        cursos: [],
      };
      programa.ciclos.push(ciclo);
      // Ordenar ciclos por numero
      programa.ciclos.sort((a, b) => a.ciclo_numero - b.ciclo_numero);
    }

    const existeCurso = ciclo.cursos.some((c) => c.curso_id === fila.curso_id);
    if (!existeCurso) {
      ciclo.cursos.push({
        curso_id: fila.curso_id,
        curso_codigo: fila.curso_codigo,
        curso_nombre: fila.curso_nombre,
      });
    }
  }

  return Array.from(mapaProgramas.values());
}

export const programaService = {
  obtenerProgramasConCiclos,
};
