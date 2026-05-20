import type { VacanteSeccion } from '../services/estudianteService';

interface Props {
  secciones: VacanteSeccion[] | null;
  seleccionada: number | null;
  onSelect: (seccionId: number) => void;
  loading?: boolean;
}

export default function SeccionSelector({ secciones, seleccionada, onSelect, loading }: Props) {
  if (loading) {
    return (
      <div className="flex items-center gap-3 text-sm text-[#8a8a9a] py-2">
        <div className="h-5 w-5 border-2 border-[rgba(255,255,255,0.06)] border-t-[#5eead4] rounded-full animate-spin" />
        Cargando secciones...
      </div>
    );
  }

  if (!secciones || secciones.length === 0) {
    return <p className="text-sm text-[#555560]">No hay secciones disponibles.</p>;
  }

  return (
    <div className="space-y-2.5">
      {secciones.map((s) => {
        const selected = seleccionada === s.seccion_id;
        const hasVacancy = s.vacantes_disponibles > 0;
        return (
          <label
            key={s.seccion_id}
            className={`flex items-center justify-between p-3.5 border-2 rounded-xl cursor-pointer transition-all duration-300 ${
              selected
                ? 'border-[#c8a96e] bg-[rgba(200,169,110,0.08)] shadow-[0_0_16px_-4px_rgba(200,169,110,0.25)]'
                : 'border-[rgba(255,255,255,0.06)] bg-[#0e0e14] hover:border-[rgba(255,255,255,0.10)] hover:bg-[#13131d]'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <input
                type="radio"
                name="seccion"
                checked={selected}
                onChange={() => onSelect(s.seccion_id)}
                className="h-4 w-4 accent-[#c8a96e]"
              />
              <div>
                <p className="text-sm font-semibold text-[#f0f0f5]">
                  Seccion {s.seccion_codigo}
                </p>
                <p className="text-xs text-[#555560] mt-0.5">
                  {s.salon_nombre} — Capacidad: {s.capacidad_maxima}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gradient-gold">
                S/ {s.monto_matricula.toFixed(2)}
              </p>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold mt-0.5 ${hasVacancy ? 'text-[#6ee7b7]' : 'text-[#fca5a5]'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${hasVacancy ? 'bg-[#34d399]' : 'bg-[#f87171]'}`} />
                {s.vacantes_disponibles} vacantes
              </span>
            </div>
          </label>
        );
      })}
    </div>
  );
}
