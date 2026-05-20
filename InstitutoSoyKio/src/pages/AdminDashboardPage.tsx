import { useAdmin } from '../hooks/useAdmin';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

/**
 * CUS04: Ver matricula desde administracion.
 * Dashboard con historial de reservas y matriculas concluidas.
 */

export default function AdminDashboardPage() {
  const { reservas, matriculas, loading, error, recargar } = useAdmin();

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Administrativo</h1>
        <button
          onClick={recargar}
          disabled={loading}
          className="text-sm px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
        >
          Recargar
        </button>
      </div>

      {loading && <Spinner />}

      {error && (
        <Alert type="error" title="Error al cargar datos">
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <div className="space-y-8">
          {/* Tabla de Reservas */}
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Historial de Reservas
            </h2>
            {reservas && reservas.length === 0 ? (
              <p className="text-gray-500 text-sm">No hay reservas registradas.</p>
            ) : (
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">ID</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Estudiante</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">DNI</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Seccion</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Programa / Ciclo</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Fecha Reserva</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Estado</th>
                      <th className="px-3 py-2 text-right font-medium text-gray-700">Monto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {reservas?.map((r) => (
                      <tr key={r.matricula_id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-gray-900">#{r.matricula_id}</td>
                        <td className="px-3 py-2 text-gray-900">{r.estudiante_nombre}</td>
                        <td className="px-3 py-2 text-gray-500">{r.estudiante_dni}</td>
                        <td className="px-3 py-2 text-gray-900">{r.seccion_codigo}</td>
                        <td className="px-3 py-2 text-gray-600">
                          {r.programa_nombre} / {r.ciclo_nombre}
                        </td>
                        <td className="px-3 py-2 text-gray-500">{formatearFecha(r.fecha_reserva)}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                              r.estado === 'RESERVADA'
                                ? 'bg-yellow-50 text-yellow-700'
                                : r.estado === 'MATRICULADA'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {r.estado}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-medium text-gray-900">
                          S/ {r.monto_total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Tabla de Matriculas Concluidas */}
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Matriculas Concluidas
            </h2>
            {matriculas && matriculas.length === 0 ? (
              <p className="text-gray-500 text-sm">No hay matriculas concluidas.</p>
            ) : (
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">ID</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Estudiante</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">DNI</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Seccion</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Programa / Ciclo</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Fecha Matricula</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Pago</th>
                      <th className="px-3 py-2 text-right font-medium text-gray-700">Monto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {matriculas?.map((m) => (
                      <tr key={m.matricula_id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-gray-900">#{m.matricula_id}</td>
                        <td className="px-3 py-2 text-gray-900">{m.estudiante_nombre}</td>
                        <td className="px-3 py-2 text-gray-500">{m.estudiante_dni}</td>
                        <td className="px-3 py-2 text-gray-900">{m.seccion_codigo}</td>
                        <td className="px-3 py-2 text-gray-600">
                          {m.programa_nombre} / {m.ciclo_nombre}
                        </td>
                        <td className="px-3 py-2 text-gray-500">
                          {m.fecha_matricula ? formatearFecha(m.fecha_matricula) : '—'}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                              m.pago_estado === 'VALIDADO'
                                ? 'bg-green-50 text-green-700'
                                : m.pago_estado === 'PENDIENTE'
                                ? 'bg-yellow-50 text-yellow-700'
                                : m.pago_estado === 'RECHAZADO'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-gray-50 text-gray-600'
                            }`}
                          >
                            {m.pago_estado ?? 'Sin pago'}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-medium text-gray-900">
                          S/ {m.monto_total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
