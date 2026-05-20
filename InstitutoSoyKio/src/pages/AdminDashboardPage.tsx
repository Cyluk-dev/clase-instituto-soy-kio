import { useAdmin } from '../hooks/useAdmin';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

/**
 * CUS04: Dashboard administrativo.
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
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px w-8 bg-gradient-to-r from-[#5eead4] to-transparent" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5eead4]">Administracion</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] tracking-tight">Dashboard Administrativo</h1>
          <p className="text-[#555560] mt-2 italic font-light text-sm sm:text-base">Historial de reservas y matriculas concluidas.</p>
        </div>
        <button onClick={recargar} disabled={loading} className="btn btn-secondary self-start sm:self-auto">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Recargar
        </button>
      </div>

      {loading && <Spinner />}

      {error && (
        <Alert type="error" title="Error al cargar datos">{error}</Alert>
      )}

      {!loading && !error && (
        <div className="space-y-12">
          {/* Reservas */}
          <section>
            <h2 className="text-lg font-bold text-[#f0f0f5] mb-4 flex items-center gap-2 tracking-tight">
              <svg className="w-5 h-5 text-[#c8a96e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              Historial de Reservas
            </h2>
            {reservas && reservas.length === 0 ? (
              <p className="text-[#555560] text-sm italic">No hay reservas registradas.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[rgba(255,255,255,0.06)] shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)] bg-[#0e0e14]">
                <table className="min-w-full text-sm">
                  <thead className="bg-[#111118] border-b border-[rgba(255,255,255,0.06)]">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Estudiante</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">DNI</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Seccion</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Programa / Ciclo</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Fecha Reserva</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Estado</th>
                      <th className="px-4 py-3 text-right font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Monto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(255,255,255,0.04)]">
                    {reservas?.map((r) => (
                      <tr key={r.matricula_id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors duration-200">
                        <td className="px-4 py-3 text-[#f0f0f5] font-mono text-xs">#{r.matricula_id}</td>
                        <td className="px-4 py-3 text-[#e2e2ea] font-medium">{r.estudiante_nombre}</td>
                        <td className="px-4 py-3 text-[#555560] font-mono text-xs">{r.estudiante_dni}</td>
                        <td className="px-4 py-3 text-[#f0f0f5]">{r.seccion_codigo}</td>
                        <td className="px-4 py-3 text-[#8a8a9a]">{r.programa_nombre} / {r.ciclo_nombre}</td>
                        <td className="px-4 py-3 text-[#555560]">{formatearFecha(r.fecha_reserva)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            r.estado === 'RESERVADA'
                              ? 'bg-[rgba(251,191,36,0.08)] text-[#fbbf24] border-[rgba(251,191,36,0.18)]'
                              : r.estado === 'MATRICULADA'
                              ? 'bg-[rgba(52,211,153,0.08)] text-[#34d399] border-[rgba(52,211,153,0.18)]'
                              : 'bg-[rgba(248,113,113,0.08)] text-[#f87171] border-[rgba(248,113,113,0.18)]'
                          }`}>
                            {r.estado}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-gradient-gold">
                          S/ {r.monto_total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Matriculas Concluidas */}
          <section>
            <h2 className="text-lg font-bold text-[#f0f0f5] mb-4 flex items-center gap-2 tracking-tight">
              <svg className="w-5 h-5 text-[#34d399]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Matriculas Concluidas
            </h2>
            {matriculas && matriculas.length === 0 ? (
              <p className="text-[#555560] text-sm italic">No hay matriculas concluidas.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[rgba(255,255,255,0.06)] shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)] bg-[#0e0e14]">
                <table className="min-w-full text-sm">
                  <thead className="bg-[#111118] border-b border-[rgba(255,255,255,0.06)]">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Estudiante</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">DNI</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Seccion</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Programa / Ciclo</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Fecha Matricula</th>
                      <th className="px-4 py-3 text-left font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Pago</th>
                      <th className="px-4 py-3 text-right font-semibold text-[#8a8a9a] uppercase text-[11px] tracking-wider">Monto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(255,255,255,0.04)]">
                    {matriculas?.map((m) => (
                      <tr key={m.matricula_id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors duration-200">
                        <td className="px-4 py-3 text-[#f0f0f5] font-mono text-xs">#{m.matricula_id}</td>
                        <td className="px-4 py-3 text-[#e2e2ea] font-medium">{m.estudiante_nombre}</td>
                        <td className="px-4 py-3 text-[#555560] font-mono text-xs">{m.estudiante_dni}</td>
                        <td className="px-4 py-3 text-[#f0f0f5]">{m.seccion_codigo}</td>
                        <td className="px-4 py-3 text-[#8a8a9a]">{m.programa_nombre} / {m.ciclo_nombre}</td>
                        <td className="px-4 py-3 text-[#555560]">{m.fecha_matricula ? formatearFecha(m.fecha_matricula) : '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            m.pago_estado === 'VALIDADO'
                              ? 'bg-[rgba(52,211,153,0.08)] text-[#34d399] border-[rgba(52,211,153,0.18)]'
                              : m.pago_estado === 'PENDIENTE'
                              ? 'bg-[rgba(251,191,36,0.08)] text-[#fbbf24] border-[rgba(251,191,36,0.18)]'
                              : m.pago_estado === 'RECHAZADO'
                              ? 'bg-[rgba(248,113,113,0.08)] text-[#f87171] border-[rgba(248,113,113,0.18)]'
                              : 'bg-[rgba(255,255,255,0.04)] text-[#8a8a9a] border-[rgba(255,255,255,0.08)]'
                          }`}>
                            {m.pago_estado ?? 'Sin pago'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-gradient-gold">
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
