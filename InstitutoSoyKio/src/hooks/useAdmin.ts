import { useState, useEffect, useCallback } from 'react';
import { adminService, type ReservaAdmin, type MatriculaConcluidaAdmin } from '../services/adminService';

interface UseAdminReturn {
  reservas: ReservaAdmin[] | null;
  matriculas: MatriculaConcluidaAdmin[] | null;
  loading: boolean;
  error: string | null;
  recargar: () => void;
}

export function useAdmin(): UseAdminReturn {
  const [reservas, setReservas] = useState<ReservaAdmin[] | null>(null);
  const [matriculas, setMatriculas] = useState<MatriculaConcluidaAdmin[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, mat] = await Promise.all([
        adminService.obtenerHistorialReservas(),
        adminService.obtenerHistorialMatriculas(),
      ]);
      setReservas(res);
      setMatriculas(mat);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos administrativos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void cargar();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [cargar]);

  return { reservas, matriculas, loading, error, recargar: cargar };
}
