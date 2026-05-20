import type { CicloAgrupado } from '../services/programaService';
import CursoRow from './CursoRow';

interface Props {
  ciclo: CicloAgrupado;
}

export default function CicloCard({ ciclo }: Props) {
  return (
    <div className="border-l-4 border-blue-500 pl-3 py-2 bg-gray-50 rounded-r">
      <h3 className="font-semibold text-gray-800 text-sm mb-1">
        Ciclo {ciclo.ciclo_numero}: {ciclo.ciclo_nombre}
      </h3>

      {ciclo.cursos.length === 0 ? (
        <p className="text-gray-500 text-xs">Sin cursos asignados.</p>
      ) : (
        <ul className="space-y-1">
          {ciclo.cursos.map((curso) => (
            <CursoRow key={curso.curso_id} curso={curso} />
          ))}
        </ul>
      )}
    </div>
  );
}
