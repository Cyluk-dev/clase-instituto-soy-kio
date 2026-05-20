import type { VacanteSeccion } from '../services/estudianteService';

interface Props {
  secciones: VacanteSeccion[] | null;
  seleccionada: number | null;
  onSelect: (seccionId: number) => void;
  loading?: boolean;
}

export default function SeccionSelector({ secciones, seleccionada, onSelect, loading }: Props) {
  if (loading) {
    return <p className="text-sm text-gray-500">Cargando secciones...</p>;
  }

  if (!secciones || secciones.length === 0) {
    return <p className="text-sm text-gray-500">No hay secciones disponibles.</p>;
  }

  return (
    <div className="space-y-2">
      {secciones.map((s) => (
        <label
          key={s.seccion_id}
          className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer ${
            seleccionada === s.seccion_id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 bg-white hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="seccion"
              checked={seleccionada === s.seccion_id}
              onChange={() => onSelect(s.seccion_id)}
              className="h-4 w-4 text-blue-600"
            />
            <div>
              <p className="text-sm font-medium text-gray-800">
                Seccion {s.seccion_codigo}
              </p>
              <p className="text-xs text-gray-500">
                {s.salon_nombre} — Capacidad: {s.capacidad_maxima}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-900">
              S/ {s.monto_matricula.toFixed(2)}
            </p>
            <p className={`text-xs ${s.vacantes_disponibles > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {s.vacantes_disponibles} vacantes
            </p>
          </div>
        </label>
      ))}
    </div>
  );
}
