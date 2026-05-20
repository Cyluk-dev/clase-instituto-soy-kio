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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Programas Tecnicos</h1>
        <button
          onClick={recargar}
          disabled={loading}
          className="text-sm px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
        >
          Recargar
        </button>
      </div>

      {!sesion.estudianteId && (
        <Alert type="warning" title="Sin sesion activa">
          <p className="text-sm">
            No has iniciado sesion.{' '}
            <Link to="/" className="underline text-blue-600">
              Volver al inicio para iniciar sesion.
            </Link>
          </p>
        </Alert>
      )}

      {loading && <Spinner />}

      {error && (
        <Alert type="error" title="Error al cargar programas">
          {error}
        </Alert>
      )}

      {!loading && !error && programas && programas.length === 0 && (
        <Alert type="warning">No hay programas academicos disponibles en este momento.</Alert>
      )}

      {!loading && programas && programas.length > 0 && (
        <div>
          {programas.map((programa) => (
            <div
              key={programa.programa_id}
              onClick={() => setProgramaSeleccionado(programa.programa_id)}
              className={`cursor-pointer transition-colors ${
                programaSeleccionado === programa.programa_id ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <ProgramaCard programa={programa} />
            </div>
          ))}

          <div className="flex items-center gap-4 mt-4">
            <button
              onClick={handleContinuar}
              disabled={!programaSeleccionado}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              Continuar con este programa
            </button>
            {programaSeleccionado && (
              <span className="text-sm text-gray-600">
                Programa seleccionado: #{programaSeleccionado}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
