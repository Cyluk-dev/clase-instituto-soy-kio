import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { useEncuesta } from '../hooks/useEncuesta';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function EncuestaPage() {
  const navigate = useNavigate();
  const { sesion } = useSesion();
  const estudianteId = sesion.estudianteId;
  const cicloId = sesion.cicloId;

  const { cursos, loadingCursos, errorCursos, guardando, errorGuardar, exito, cargarCursos, guardar } =
    useEncuesta();

  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set());
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    if (cicloId) {
      cargarCursos(cicloId);
    }
  }, [cicloId, cargarCursos]);

  const toggleCurso = (cicloCursoId: number) => {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      if (next.has(cicloCursoId)) {
        next.delete(cicloCursoId);
      } else {
        next.add(cicloCursoId);
      }
      return next;
    });
  };

  const handleGuardar = async () => {
    if (!estudianteId || !cicloId) return;
    await guardar(
      estudianteId,
      cicloId,
      comentario.trim() || null,
      Array.from(seleccionados)
    );
  };

  const handleSkip = () => {
    navigate('/confirmar-matricula');
  };

  if (!estudianteId || !cicloId) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Encuesta de Interes</h1>
        <Alert type="warning" title="Faltan datos">
          <p className="text-sm">
            No hay un ciclo seleccionado.{' '}
            <Link to="/cursos-disponibles" className="underline text-blue-600">
              Volver a validar disponibilidad.
            </Link>
          </p>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Encuesta de Interes
      </h1>
      <p className="text-gray-600 text-sm mb-6">
        Cuales cursos son tus favoritos? Tu opinion nos ayuda a mejorar.
        (Opcional — puedes saltar esta encuesta.)
      </p>

      {loadingCursos && <Spinner />}

      {errorCursos && (
        <Alert type="error" title="Error al cargar cursos">
          {errorCursos}
        </Alert>
      )}

      {exito && (
        <Alert type="success" title="Encuesta guardada">
          <p>Gracias por tu tiempo.</p>
          <button
            onClick={() => navigate('/confirmar-matricula')}
            className="mt-2 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Continuar con la matricula
          </button>
        </Alert>
      )}

      {!loadingCursos && !errorCursos && !exito && cursos && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <p className="text-sm text-gray-600 mb-4">
            Estudiante: <strong>#{estudianteId}</strong> | Ciclo:{' '}
            <strong>#{cicloId}</strong>
          </p>

          <fieldset className="mb-6">
            <legend className="font-semibold text-gray-800 mb-3 text-sm">
              Selecciona tus cursos favoritos:
            </legend>
            {cursos.length === 0 ? (
              <p className="text-gray-500 text-sm">No hay cursos disponibles para este ciclo.</p>
            ) : (
              <div className="space-y-2">
                {cursos.map((curso) => (
                  <label
                    key={curso.ciclo_curso_id}
                    className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={seleccionados.has(curso.ciclo_curso_id)}
                      onChange={() => toggleCurso(curso.ciclo_curso_id)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-800">
                      {curso.curso_nombre}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">
                      {curso.curso_codigo}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Que te gusto mas de los cursos? (opcional)
            </label>
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              placeholder="Escribe tu comentario..."
            />
          </div>

          {errorGuardar && (
            <Alert type="error" title="Error al guardar">
              {errorGuardar}
            </Alert>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleGuardar}
              disabled={guardando || cursos.length === 0}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar respuestas'}
            </button>
            <button
              onClick={handleSkip}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm"
            >
              Saltar encuesta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
