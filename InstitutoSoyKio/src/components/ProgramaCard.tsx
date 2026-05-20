import type { ProgramaAgrupado } from '../services/programaService';
import CicloCard from './CicloCard';

interface Props {
  programa: ProgramaAgrupado;
}

export default function ProgramaCard({ programa }: Props) {
  return (
    <div className="border border-gray-200 rounded-lg bg-white p-4 mb-4">
      <div className="mb-3">
        <h2 className="text-xl font-bold text-gray-900">
          {programa.programa_nombre}
        </h2>
        <span className="text-xs text-gray-500 font-mono">
          {programa.programa_codigo}
        </span>
      </div>

      {programa.ciclos.length === 0 ? (
        <p className="text-gray-500 text-sm">No hay ciclos activos.</p>
      ) : (
        <div className="space-y-3">
          {programa.ciclos.map((ciclo) => (
            <CicloCard key={ciclo.ciclo_id} ciclo={ciclo} />
          ))}
        </div>
      )}
    </div>
  );
}
