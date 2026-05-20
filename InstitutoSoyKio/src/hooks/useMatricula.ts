import { useState, useCallback } from 'react';
import { matriculaService, type CrearReservaPayload } from '../services/matriculaService';
import type { Matricula } from '../types';

interface UseMatriculaReturn {
  matricula: Matricula | null;
  mensaje: string | null;
  loading: boolean;
  error: string | null;
  crearReserva: (payload: CrearReservaPayload) => Promise<Matricula | null>;
  solicitarAviso: (matriculaId: number) => Promise<void>;
  avisoExito: boolean;
  avisoError: string | null;
  avisoLoading: boolean;
}

export function useMatricula(): UseMatriculaReturn {
  const [matricula, setMatricula] = useState<Matricula | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [avisoExito, setAvisoExito] = useState(false);
  const [avisoError, setAvisoError] = useState<string | null>(null);
  const [avisoLoading, setAvisoLoading] = useState(false);

  const crearReserva = useCallback(async (payload: CrearReservaPayload): Promise<Matricula | null> => {
    setLoading(true);
    setError(null);
    setMensaje(null);
    setAvisoExito(false);
    setAvisoError(null);
    try {
      const result = await matriculaService.crearReserva(payload);
      setMatricula(result.matricula);
      setMensaje(result.mensaje);
      return result.matricula;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la reserva');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const solicitarAviso = useCallback(async (matriculaId: number) => {
    setAvisoLoading(true);
    setAvisoError(null);
    setAvisoExito(false);
    try {
      await matriculaService.solicitarAviso(matriculaId);
      setAvisoExito(true);
      // Actualizar el estado local de la matricula
      setMatricula((prev) => (prev ? { ...prev, quiere_aviso: true } : prev));
    } catch (err) {
      setAvisoError(err instanceof Error ? err.message : 'Error al solicitar aviso');
    } finally {
      setAvisoLoading(false);
    }
  }, []);

  return {
    matricula,
    mensaje,
    loading,
    error,
    crearReserva,
    solicitarAviso,
    avisoExito,
    avisoError,
    avisoLoading,
  };
}
