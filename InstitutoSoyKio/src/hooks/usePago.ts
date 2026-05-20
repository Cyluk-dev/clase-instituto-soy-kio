import { useState, useCallback } from 'react';
import { pagoService, type CheckoutSessionPayload } from '../services/pagoService';
import type { Matricula } from '../types';

interface UsePagoReturn {
  datos: { matricula: Matricula; estudiante_nombre: string } | null;
  loadingDatos: boolean;
  errorDatos: string | null;

  iniciandoPago: boolean;
  errorPago: string | null;

  validando: boolean;
  valido: boolean | null;
  errorValidacion: string | null;

  // Simulacion
  simulando: boolean;
  errorSimulacion: string | null;

  cargarDatos: (matriculaId: number) => Promise<void>;
  iniciarPago: (payload: CheckoutSessionPayload) => Promise<void>;
  validar: (sessionId: string) => Promise<void>;

  // Metodos de simulacion
  simularExito: (matriculaId: number) => Promise<string | null>;
  simularRechazo: (matriculaId: number) => Promise<string | null>;
  simularError: (matriculaId: number) => Promise<string | null>;
}

export function usePago(): UsePagoReturn {
  const [datos, setDatos] = useState<{ matricula: Matricula; estudiante_nombre: string } | null>(null);
  const [loadingDatos, setLoadingDatos] = useState(false);
  const [errorDatos, setErrorDatos] = useState<string | null>(null);

  const [iniciandoPago, setIniciandoPago] = useState(false);
  const [errorPago, setErrorPago] = useState<string | null>(null);

  const [validando, setValidando] = useState(false);
  const [valido, setValido] = useState<boolean | null>(null);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  const [simulando, setSimulando] = useState(false);
  const [errorSimulacion, setErrorSimulacion] = useState<string | null>(null);

  const cargarDatos = useCallback(async (matriculaId: number) => {
    setLoadingDatos(true);
    setErrorDatos(null);
    try {
      const data = await pagoService.obtenerDatosPago(matriculaId);
      setDatos(data);
    } catch (err) {
      setErrorDatos(err instanceof Error ? err.message : 'Error al cargar datos del pago');
    } finally {
      setLoadingDatos(false);
    }
  }, []);

  const iniciarPago = useCallback(async (payload: CheckoutSessionPayload) => {
    setIniciandoPago(true);
    setErrorPago(null);
    try {
      const { checkout_url } = await pagoService.crearCheckoutSession(payload);
      window.location.href = checkout_url;
    } catch (err) {
      setIniciandoPago(false);
      setErrorPago(err instanceof Error ? err.message : 'Error al iniciar el pago');
    }
  }, []);

  const validar = useCallback(async (sessionId: string) => {
    setValidando(true);
    setErrorValidacion(null);
    setValido(null);
    try {
      const result = await pagoService.validarPago(sessionId);
      setValido(result.valido);
      if (!result.valido) {
        setErrorValidacion(result.mensaje);
      }
    } catch (err) {
      setErrorValidacion(err instanceof Error ? err.message : 'Error al validar el pago');
    } finally {
      setValidando(false);
    }
  }, []);

  // ─── Simulacion ─────────────────────────────────────────────────

  const simularExito = useCallback(async (matriculaId: number): Promise<string | null> => {
    setSimulando(true);
    setErrorSimulacion(null);
    try {
      const result = await pagoService.simularPagoExito(matriculaId);
      return result.session_id;
    } catch (err) {
      setErrorSimulacion(err instanceof Error ? err.message : 'Error en simulacion');
      return null;
    } finally {
      setSimulando(false);
    }
  }, []);

  const simularRechazo = useCallback(async (matriculaId: number): Promise<string | null> => {
    setSimulando(true);
    setErrorSimulacion(null);
    try {
      const result = await pagoService.simularPagoRechazado(matriculaId);
      return result.session_id;
    } catch (err) {
      setErrorSimulacion(err instanceof Error ? err.message : 'Error en simulacion');
      return null;
    } finally {
      setSimulando(false);
    }
  }, []);

  const simularError = useCallback(async (matriculaId: number): Promise<string | null> => {
    setSimulando(true);
    setErrorSimulacion(null);
    try {
      const result = await pagoService.simularErrorPasarela(matriculaId);
      return result.session_id;
    } catch (err) {
      setErrorSimulacion(err instanceof Error ? err.message : 'Error en simulacion');
      return null;
    } finally {
      setSimulando(false);
    }
  }, []);

  return {
    datos,
    loadingDatos,
    errorDatos,
    iniciandoPago,
    errorPago,
    validando,
    valido,
    errorValidacion,
    simulando,
    errorSimulacion,
    cargarDatos,
    iniciarPago,
    validar,
    simularExito,
    simularRechazo,
    simularError,
  };
}
