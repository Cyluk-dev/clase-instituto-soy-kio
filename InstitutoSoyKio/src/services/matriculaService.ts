import { apiClient } from '../config/api';
import type { Matricula } from '../types';

/**
 * Servicio para gestionar matriculas (CUS03).
 * CUS03-1: Registrar matricula (reserva).
 * CUS03-2: Crear historial (manejado por el backend al reservar).
 * CUS03-3: Avisar al estudiante (solicitar notificacion).
 */

export interface CrearReservaPayload {
  estudiante_id: number;
  seccion_id: number;
  monto_total: number;
}

export interface ReservaCreada {
  matricula: Matricula;
  mensaje: string;
  estado_reserva?: 'CREADA' | 'EXISTENTE' | 'REACTIVADA' | 'YA_MATRICULADA';
}

function toNumber(value: unknown): number {
  return Number(value ?? 0);
}

function toBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === '1';
}

function normalizarMatricula(matricula: Matricula): Matricula {
  return {
    ...matricula,
    matricula_id: toNumber(matricula.matricula_id),
    estudiante_id: toNumber(matricula.estudiante_id),
    seccion_id: toNumber(matricula.seccion_id),
    quiere_aviso: toBoolean(matricula.quiere_aviso),
    monto_total: toNumber(matricula.monto_total),
  };
}

/**
 * Crea una reserva de matricula con estado RESERVADA.
 */
async function crearReserva(payload: CrearReservaPayload): Promise<ReservaCreada> {
  const data = await apiClient.post<ReservaCreada>('/matriculas', payload);
  return {
    ...data,
    matricula: normalizarMatricula(data.matricula),
  };
}

/**
 * Obtiene una matricula por ID.
 */
async function obtenerMatricula(matriculaId: number): Promise<Matricula> {
  const data = await apiClient.get<Matricula>(`/matriculas/${matriculaId}`);
  return normalizarMatricula(data);
}

/**
 * Solicita aviso sobre la matricula (CUS03-3).
 * Actualiza quiere_aviso, crea notificacion y evento AVISO_SOLICITADO.
 */
async function solicitarAviso(matriculaId: number): Promise<{ mensaje: string }> {
  return apiClient.patch<{ mensaje: string }>(`/matriculas/${matriculaId}/aviso`, {});
}

export const matriculaService = {
  crearReserva,
  obtenerMatricula,
  solicitarAviso,
};
