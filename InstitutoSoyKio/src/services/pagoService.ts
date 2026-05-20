import { apiClient } from '../config/api';
import type { Pago, Matricula } from '../types';

/**
 * Servicio para gestionar pagos via Stripe (CUS05, CUS05-1).
 *
 * Flujo:
 *  1. Frontend solicita crear una sesion de checkout al backend.
 *  2. Backend crea PaymentIntent/CheckoutSession con Stripe.
 *  3. Backend retorna la URL de checkout.
 *  4. Frontend redirige al usuario a Stripe.
 *  5. Stripe redirige de vuelta a /pago/exito o /pago/error.
 *  6. Backend recibe webhook de Stripe y valida el pago.
 *
 * MODO SIMULACION:
 *  Cuando VITE_MODO_SIMULACION_STRIPE=true, el frontend muestra un panel
 *  de simulacion con 3 botones (exito, rechazo, error) en lugar de
 *  redirigir a Stripe. Esto permite probar todo el flujo sin credenciales reales.
 */

export interface CheckoutSessionPayload {
  matricula_id: number;
  success_url: string;
  cancel_url: string;
}

export interface CheckoutSessionResponse {
  checkout_url: string;
  session_id: string;
}

export interface ValidacionPagoResponse {
  valido: boolean;
  pago: Pago | null;
  matricula: Matricula | null;
  mensaje: string;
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

function normalizarPago(pago: Pago): Pago {
  return {
    ...pago,
    pago_id: toNumber(pago.pago_id),
    matricula_id: toNumber(pago.matricula_id),
    monto: toNumber(pago.monto),
  };
}

// ─── Metodos reales (produccion) ─────────────────────────────────

async function crearCheckoutSession(
  payload: CheckoutSessionPayload,
): Promise<CheckoutSessionResponse> {
  return apiClient.post<CheckoutSessionResponse>('/pagos/checkout-session', payload);
}

async function validarPago(sessionId: string): Promise<ValidacionPagoResponse> {
  const data = await apiClient.get<ValidacionPagoResponse>('/pagos/validar', {
    session_id: sessionId,
  });

  return {
    ...data,
    pago: data.pago ? normalizarPago(data.pago) : null,
    matricula: data.matricula ? normalizarMatricula(data.matricula) : null,
  };
}

async function obtenerDatosPago(matriculaId: number): Promise<{
  matricula: Matricula;
  estudiante_nombre: string;
}> {
  const data = await apiClient.get<{ matricula: Matricula; estudiante_nombre: string }>(
    '/pagos/datos',
    { matriculaId },
  );

  return {
    ...data,
    matricula: normalizarMatricula(data.matricula),
  };
}

// ─── Metodos de simulacion (desarrollo/pruebas) ─────────────────

export interface SimulacionResponse {
  session_id: string;
  mensaje: string;
  redirigir_a: string;
}

async function simularPagoExito(matriculaId: number): Promise<SimulacionResponse> {
  return apiClient.post<SimulacionResponse>('/pagos/simular-exito', { matricula_id: matriculaId });
}

async function simularPagoRechazado(matriculaId: number): Promise<SimulacionResponse> {
  return apiClient.post<SimulacionResponse>('/pagos/simular-rechazo', { matricula_id: matriculaId });
}

async function simularErrorPasarela(matriculaId: number): Promise<SimulacionResponse> {
  return apiClient.post<SimulacionResponse>('/pagos/simular-error', { matricula_id: matriculaId });
}

export const pagoService = {
  // Reales
  crearCheckoutSession,
  validarPago,
  obtenerDatosPago,
  // Simulacion
  simularPagoExito,
  simularPagoRechazado,
  simularErrorPasarela,
};
