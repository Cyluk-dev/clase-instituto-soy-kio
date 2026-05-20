import { createContext, useContext, useState, useCallback } from 'react';

/**
 * Contexto de sesion simple para V1.
 * Guarda el estudiante activo y los datos de navegacion del flujo de matricula.
 */

interface SesionState {
  estudianteId: number | null;
  programaId: number | null;
  cicloId: number | null;
  seccionId: number | null;
  matriculaId: number | null;
}

interface SesionContextType {
  sesion: SesionState;
  iniciarSesion: (estudianteId: number) => void;
  seleccionarPrograma: (programaId: number) => void;
  seleccionarCiclo: (cicloId: number) => void;
  seleccionarSeccion: (seccionId: number) => void;
  asignarMatricula: (matriculaId: number) => void;
  cerrarSesion: () => void;
}

const SesionContext = createContext<SesionContextType | undefined>(undefined);

export function SesionProvider({ children }: { children: React.ReactNode }) {
  const [sesion, setSesion] = useState<SesionState>({
    estudianteId: null,
    programaId: null,
    cicloId: null,
    seccionId: null,
    matriculaId: null,
  });

  const iniciarSesion = useCallback((estudianteId: number) => {
    setSesion({
      estudianteId,
      programaId: null,
      cicloId: null,
      seccionId: null,
      matriculaId: null,
    });
  }, []);

  const seleccionarPrograma = useCallback((programaId: number) => {
    setSesion((prev) => ({ ...prev, programaId, cicloId: null, seccionId: null, matriculaId: null }));
  }, []);

  const seleccionarCiclo = useCallback((cicloId: number) => {
    setSesion((prev) => ({ ...prev, cicloId, seccionId: null, matriculaId: null }));
  }, []);

  const seleccionarSeccion = useCallback((seccionId: number) => {
    setSesion((prev) => ({ ...prev, seccionId, matriculaId: null }));
  }, []);

  const asignarMatricula = useCallback((matriculaId: number) => {
    setSesion((prev) => ({ ...prev, matriculaId }));
  }, []);

  const cerrarSesion = useCallback(() => {
    setSesion({
      estudianteId: null,
      programaId: null,
      cicloId: null,
      seccionId: null,
      matriculaId: null,
    });
  }, []);

  return (
    <SesionContext.Provider
      value={{
        sesion,
        iniciarSesion,
        seleccionarPrograma,
        seleccionarCiclo,
        seleccionarSeccion,
        asignarMatricula,
        cerrarSesion,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSesion(): SesionContextType {
  const context = useContext(SesionContext);
  if (!context) {
    throw new Error('useSesion debe usarse dentro de un SesionProvider');
  }
  return context;
}
