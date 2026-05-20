import { apiClient } from '../config/api';

/**
 * Servicio para el dashboard administrativo (CUS04).
 * El area administrativa consulta historiales de reservas y matriculas.
 */

export interface ReservaAdmin {
  matricula_id: number;
  estudiante_id: number;
  estudiante_nombre: string;
  estudiante_dni: string;
  seccion_id: number;
  seccion_codigo: string;
  ciclo_nombre: string;
  programa_nombre: string;
  fecha_reserva: string;
  estado: 'RESERVADA' | 'MATRICULADA' | 'ANULADA';
  monto_total: number;
}

export interface MatriculaConcluidaAdmin {
  matricula_id: number;
  estudiante_id: number;
  estudiante_nombre: string;
  estudiante_dni: string;
  seccion_id: number;
  seccion_codigo: string;
  ciclo_nombre: string;
  programa_nombre: string;
  fecha_matricula: string;
  fecha_pago: string | null;
  estado: 'RESERVADA' | 'MATRICULADA' | 'ANULADA';
  monto_total: number;
  pago_estado: 'PENDIENTE' | 'VALIDADO' | 'RECHAZADO' | 'ERROR' | null;
}

function toNumber(value: unknown): number {
  return Number(value ?? 0);
}

function normalizarReserva(reserva: ReservaAdmin): ReservaAdmin {
  return {
    ...reserva,
    matricula_id: toNumber(reserva.matricula_id),
    estudiante_id: toNumber(reserva.estudiante_id),
    seccion_id: toNumber(reserva.seccion_id),
    monto_total: toNumber(reserva.monto_total),
  };
}

function normalizarMatricula(matricula: MatriculaConcluidaAdmin): MatriculaConcluidaAdmin {
  return {
    ...matricula,
    matricula_id: toNumber(matricula.matricula_id),
    estudiante_id: toNumber(matricula.estudiante_id),
    seccion_id: toNumber(matricula.seccion_id),
    monto_total: toNumber(matricula.monto_total),
  };
}

async function obtenerHistorialReservas(): Promise<ReservaAdmin[]> {
  const data = await apiClient.get<ReservaAdmin[]>('/admin/reservas');
  return Array.isArray(data) ? data.map(normalizarReserva) : [];
}

async function obtenerHistorialMatriculas(): Promise<MatriculaConcluidaAdmin[]> {
  const data = await apiClient.get<MatriculaConcluidaAdmin[]>('/admin/matriculas');
  return Array.isArray(data) ? data.map(normalizarMatricula) : [];
}

export const adminService = {
  obtenerHistorialReservas,
  obtenerHistorialMatriculas,
};
