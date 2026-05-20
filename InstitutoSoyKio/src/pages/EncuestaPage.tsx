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

  const { cursos, loadingCursos, errorCursos, guardando, errorGuardar, exito, cargarCursos, guardar } = useEncuesta();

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
    await guardar(estudianteId, cicloId, comentario.trim() || null, Array.from(seleccionados));
  };

  const handleSkip = () => {
    navigate('/confirmar-matricula');
  };

  if (!estudianteId || !cicloId) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Encuesta de Interes</h1>
        <Alert type="warning" title="Faltan datos">
          <p className="text-sm">
            No hay un ciclo seleccionado.{' '}
            <Link to="/cursos-disponibles" className="underline text-[#c8a96e] font-medium">Volver a validar disponibilidad.</Link>
          </p>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8 bg-gradient-to-r from-[#c8a96e] to-transparent" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8a96e]">Tu opinion</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Encuesta de Interes</h1>
        <p className="text-[#555560] mt-2 italic font-light text-sm sm:text-base">
          Cual es tu opinion sobre los cursos? Nos ayuda a mejorar. (Opcional)
        </p>
      </div>

      {loadingCursos && <Spinner />}

      {errorCursos && (
        <Alert type="error" title="Error al cargar cursos">{errorCursos}</Alert>
      )}

      {exito && (
        <Alert type="success" title="Encuesta guardada">
          <p>Gracias por tu tiempo.</p>
          <button
            onClick={() => navigate('/confirmar-matricula')}
            className="mt-3 btn btn-primary"
          >
            Continuar con la matricula
          </button>
        </Alert>
      )}

      {!loadingCursos && !errorCursos && !exito && cursos && (
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm text-[#8a8a9a] mb-6 bg-[#0e0e14] border border-[rgba(255,255,255,0.05)] rounded-xl px-3 py-2">
            <span className="w-2 h-2 rounded-full bg-[#c8a96e] shadow-[0_0_6px_rgba(200,169,110,0.5)]" />
            Estudiante: <strong className="text-[#f0f0f5]">#{estudianteId}</strong>
            <span className="text-[#555560]">|</span>
            Ciclo: <strong className="text-[#f0f0f5]">#{cicloId}</strong>
          </div>

          <fieldset className="mb-6">
            <legend className="font-bold text-[#f0f0f5] mb-4 flex items-center gap-2 tracking-tight">
              <svg className="w-5 h-5 text-[#5eead4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              Selecciona tus cursos favoritos
            </legend>
            {cursos.length === 0 ? (
              <p className="text-[#555560] text-sm">No hay cursos disponibles para este ciclo.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {cursos.map((curso) => {
                  const checked = seleccionados.has(curso.ciclo_curso_id);
                  return (
                    <label
                      key={curso.ciclo_curso_id}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                        checked
                          ? 'border-[#c8a96e] bg-[rgba(200,169,110,0.06)] shadow-[0_0_12px_-4px_rgba(200,169,110,0.15)]'
                          : 'border-transparent bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.04)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCurso(curso.ciclo_curso_id)}
                        className="h-4 w-4 accent-[#c8a96e] rounded"
                      />
                      <span className="text-sm font-medium text-[#e2e2ea]">{curso.curso_nombre}</span>
                      <span className="text-[11px] text-[#555560] font-mono ml-auto bg-[#0e0e14] px-1.5 py-0.5 rounded border border-[rgba(255,255,255,0.05)]">{curso.curso_codigo}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </fieldset>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-[#8a8a9a] uppercase tracking-wider mb-2">
              Que te gusto mas de los cursos? (opcional)
            </label>
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={3}
              className="input resize-none"
              placeholder="Escribe tu comentario..."
            />
          </div>

          {errorGuardar && (
            <Alert type="error" title="Error al guardar">{errorGuardar}</Alert>
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2">
            <button
              onClick={handleGuardar}
              disabled={guardando || cursos.length === 0}
              className="btn btn-primary"
            >
              {guardando ? 'Guardando...' : 'Guardar respuestas'}
            </button>
            <button
              onClick={handleSkip}
              className="btn btn-ghost"
            >
              Saltar encuesta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
