import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { useProgramas } from '../hooks/useProgramas';
import ProgramaCard from '../components/ProgramaCard';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

export default function ProgramasPage() {
  const navigate = useNavigate();
  const { sesion, seleccionarPrograma } = useSesion();
  const { programas, loading, error, recargar } = useProgramas();
  const [programaSeleccionado, setProgramaSeleccionado] = useState<number | null>(null);

  const handleContinuar = () => {
    if (programaSeleccionado) {
      seleccionarPrograma(programaSeleccionado);
      navigate('/cursos-disponibles');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px w-8 bg-gradient-to-r from-[#c8a96e] to-transparent" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8a96e]">Oferta academica</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#f0f0f5] tracking-tight">Programas Tecnicos</h1>
          <p className="text-[#555560] mt-2 italic font-light text-sm sm:text-base">Explora nuestra oferta academica y elige tu programa con distincion.</p>
        </div>
        <button
          onClick={recargar}
          disabled={loading}
          className="btn btn-secondary self-start sm:self-auto"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Recargar
        </button>
      </div>

      {!sesion.estudianteId && (
        <Alert type="warning" title="Sin sesion activa">
          <p className="text-sm">
            No has iniciado sesion.{' '}
            <Link to="/" className="underline text-[#c8a96e] font-medium">Volver al inicio para iniciar sesion.</Link>
          </p>
        </Alert>
      )}

      {loading && <Spinner />}

      {error && (
        <Alert type="error" title="Error al cargar programas">{error}</Alert>
      )}

      {!loading && !error && programas && programas.length === 0 && (
        <Alert type="warning">No hay programas academicos disponibles en este momento.</Alert>
      )}

      {!loading && programas && programas.length > 0 && (
        <div className="space-y-5">
          {programas.map((programa) => {
            const selected = programaSeleccionado === programa.programa_id;
            return (
              <div
                key={programa.programa_id}
                onClick={() => setProgramaSeleccionado(programa.programa_id)}
                className={`cursor-pointer transition-all duration-500 ${
                  selected ? 'ring-[1.5px] ring-[#c8a96e] ring-offset-2 ring-offset-[#020203] shadow-[0_0_24px_-8px_rgba(200,169,110,0.3)]' : ''
                }`}
              >
                <ProgramaCard programa={programa} />
              </div>
            );
          })}

          <div className="flex items-center gap-4 mt-6 pt-2">
            <button
              onClick={handleContinuar}
              disabled={!programaSeleccionado}
              className="btn btn-primary"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
              Continuar con este programa
            </button>
            {programaSeleccionado && (
              <span className="text-sm text-[#8a8a9a]">
                Programa seleccionado: <strong className="text-[#c8a96e]">#{programaSeleccionado}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
