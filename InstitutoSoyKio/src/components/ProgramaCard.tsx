import type { ProgramaAgrupado } from '../services/programaService';
import CicloCard from './CicloCard';

interface Props {
  programa: ProgramaAgrupado;
}

export default function ProgramaCard({ programa }: Props) {
  return (
    <div className="card card-hover shine p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-[#f0f0f5] leading-tight tracking-tight">
            {programa.programa_nombre}
          </h2>
          <span className="inline-block mt-2 text-[11px] font-mono font-semibold text-[#8a8a9a] bg-[rgba(255,255,255,0.04)] px-2 py-0.5 rounded-md border border-[rgba(255,255,255,0.05)]">
            {programa.programa_codigo}
          </span>
        </div>
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(200,169,110,0.10)] text-[#c8a96e] shrink-0 border border-[rgba(200,169,110,0.15)]">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
        </div>
      </div>

      {programa.ciclos.length === 0 ? (
        <p className="text-[#555560] text-sm">No hay ciclos activos.</p>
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
