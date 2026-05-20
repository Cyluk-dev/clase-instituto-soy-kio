import type { CicloAgrupado } from '../services/programaService';
import CursoRow from './CursoRow';

interface Props {
  ciclo: CicloAgrupado;
}

export default function CicloCard({ ciclo }: Props) {
  return (
    <div className="border border-[rgba(255,255,255,0.06)] rounded-xl pl-4 pr-3 py-3 bg-[rgba(255,255,255,0.02)]">
      <div className="flex items-center gap-2 mb-2">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[rgba(94,234,212,0.10)] text-[#5eead4] text-xs font-bold border border-[rgba(94,234,212,0.15)]">
          {ciclo.ciclo_numero}
        </span>
        <h3 className="font-semibold text-[#e2e2ea] text-sm">
          {ciclo.ciclo_nombre}
        </h3>
      </div>

      {ciclo.cursos.length === 0 ? (
        <p className="text-[#555560] text-xs">Sin cursos asignados.</p>
      ) : (
        <ul className="space-y-1.5">
          {ciclo.cursos.map((curso) => (
            <CursoRow key={curso.curso_id} curso={curso} />
          ))}
        </ul>
      )}
    </div>
  );
}
