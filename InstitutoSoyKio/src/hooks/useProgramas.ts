import { useState, useEffect, useCallback } from 'react';
import { programaService, type ProgramaAgrupado } from '../services/programaService';

interface UseProgramasReturn {
  programas: ProgramaAgrupado[] | null;
  loading: boolean;
  error: string | null;
  recargar: () => void;
}

export function useProgramas(): UseProgramasReturn {
  const [programas, setProgramas] = useState<ProgramaAgrupado[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await programaService.obtenerProgramasConCiclos();
      setProgramas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar programas');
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

  return { programas, loading, error, recargar: cargar };
}
