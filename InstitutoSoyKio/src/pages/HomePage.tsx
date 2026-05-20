import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { estudianteService } from '../services/estudianteService';
import Alert from '../components/Alert';

const REGISTRO_INICIAL = {
  dni: '',
  nombres: '',
  apellidos: '',
  correo: '',
  telefono: '',
};

const steps = [
  'Ver programas tecnicos disponibles',
  'Consultar cursos y validar requisitos',
  'Confirmar reserva de matricula',
  'Realizar pago',
];

export default function HomePage() {
  const { sesion, iniciarSesion, cerrarSesion } = useSesion();
  const [estudianteIdInput, setEstudianteIdInput] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [registro, setRegistro] = useState(REGISTRO_INICIAL);
  const [registroLoading, setRegistroLoading] = useState(false);
  const [registroError, setRegistroError] = useState<string | null>(null);

  const handleIniciar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = Number(estudianteIdInput);
    if (id <= 0) return;

    setLoginLoading(true);
    setLoginError(null);
    try {
      const estudiante = await estudianteService.obtenerEstudiante(id);
      iniciarSesion(estudiante.estudiante_id);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'No se pudo iniciar sesion');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegistrar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistroLoading(true);
    setRegistroError(null);

    try {
      const result = await estudianteService.registrarEstudiante({
        dni: registro.dni.trim(),
        nombres: registro.nombres.trim(),
        apellidos: registro.apellidos.trim(),
        correo: registro.correo.trim(),
        telefono: registro.telefono.trim() || null,
      });
      setRegistro(REGISTRO_INICIAL);
      iniciarSesion(result.estudiante.estudiante_id);
    } catch (err) {
      setRegistroError(err instanceof Error ? err.message : 'No se pudo registrar el estudiante');
    } finally {
      setRegistroLoading(false);
    }
  };

  const actualizarRegistro = (campo: keyof typeof registro, valor: string) => {
    setRegistro((actual) => ({ ...actual, [campo]: valor }));
  };

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#111118] via-[#0e0e14] to-[#050507] border border-[rgba(255,255,255,0.06)] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6)]">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-72 h-72 bg-[rgba(200,169,110,0.04)] rounded-full blur-[80px]" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-56 h-56 bg-[rgba(94,234,212,0.03)] rounded-full blur-[60px]" />
        <div className="relative px-6 py-12 sm:px-12 sm:py-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-gradient-to-r from-[#c8a96e] to-transparent" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c8a96e]">Bienvenido</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#f0f0f5] tracking-tight leading-[1.1]">
            Instituto <span className="text-gradient-gold">SoyKio</span>
          </h1>
          <p className="mt-4 text-[#8a8a9a] max-w-xl text-base sm:text-lg leading-relaxed italic font-light">
            Sistema de matricula y gestion academica. Descubre nuestros programas tecnicos y asegura tu futuro profesional con excelencia.
          </p>
        </div>
      </section>

      {!sesion.estudianteId ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Login */}
          <form onSubmit={handleIniciar} className="card card-hover p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-[rgba(200,169,110,0.08)] text-[#c8a96e] flex items-center justify-center border border-[rgba(200,169,110,0.12)]">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
              </div>
              <div>
                <h2 className="font-bold text-[#f0f0f5] text-lg tracking-tight">Iniciar sesion</h2>
                <p className="text-sm text-[#555560] italic">Ingresa tu ID de estudiante para continuar.</p>
              </div>
            </div>

            {loginError && (
              <div className="mb-4">
                <Alert type="error" title="No se pudo iniciar sesion">{loginError}</Alert>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="number"
                min="1"
                value={estudianteIdInput}
                onChange={(e) => setEstudianteIdInput(e.target.value)}
                className="input"
                placeholder="ID de estudiante"
              />
              <button
                type="submit"
                disabled={!estudianteIdInput || loginLoading}
                className="btn btn-primary whitespace-nowrap"
              >
                {loginLoading ? 'Validando...' : 'Iniciar Sesion'}
              </button>
            </div>
          </form>

          {/* Registro */}
          <form onSubmit={handleRegistrar} className="card card-hover p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-[rgba(94,234,212,0.08)] text-[#5eead4] flex items-center justify-center border border-[rgba(94,234,212,0.12)]">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7" r="4" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                </svg>
              </div>
              <div>
                <h2 className="font-bold text-[#f0f0f5] text-lg tracking-tight">Registrar nuevo alumno</h2>
                <p className="text-sm text-[#555560] italic">Crea tu perfil y comienza tu matricula.</p>
              </div>
            </div>

            {registroError && (
              <div className="mb-4">
                <Alert type="error" title="No se pudo registrar">{registroError}</Alert>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="block text-xs font-semibold text-[#8a8a9a] uppercase tracking-wider mb-1.5">DNI</span>
                <input
                  value={registro.dni}
                  onChange={(e) => actualizarRegistro('dni', e.target.value)}
                  maxLength={15}
                  required
                  className="input"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#8a8a9a] uppercase tracking-wider mb-1.5">Correo</span>
                <input
                  type="email"
                  value={registro.correo}
                  onChange={(e) => actualizarRegistro('correo', e.target.value)}
                  maxLength={150}
                  required
                  className="input"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#8a8a9a] uppercase tracking-wider mb-1.5">Nombres</span>
                <input
                  value={registro.nombres}
                  onChange={(e) => actualizarRegistro('nombres', e.target.value)}
                  maxLength={100}
                  required
                  className="input"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#8a8a9a] uppercase tracking-wider mb-1.5">Apellidos</span>
                <input
                  value={registro.apellidos}
                  onChange={(e) => actualizarRegistro('apellidos', e.target.value)}
                  maxLength={100}
                  required
                  className="input"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="block text-xs font-semibold text-[#8a8a9a] uppercase tracking-wider mb-1.5">Telefono</span>
                <input
                  value={registro.telefono}
                  onChange={(e) => actualizarRegistro('telefono', e.target.value)}
                  maxLength={20}
                  className="input"
                  placeholder="Opcional"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={registroLoading}
              className="btn btn-cyan mt-6"
            >
              {registroLoading ? 'Registrando...' : 'Registrar e iniciar sesion'}
            </button>
          </form>
        </div>
      ) : (
        <div className="card p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[rgba(200,169,110,0.08)] text-[#c8a96e] flex items-center justify-center border border-[rgba(200,169,110,0.15)] shadow-[0_0_16px_-4px_rgba(200,169,110,0.2)]">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#555560]">Sesion activa</p>
                <p className="font-bold text-[#f0f0f5] text-xl tracking-tight">Estudiante #{sesion.estudianteId}</p>
              </div>
            </div>
            <button
              onClick={cerrarSesion}
              className="btn btn-ghost text-[#f87171] border-[rgba(248,113,113,0.15)] hover:bg-[rgba(248,113,113,0.08)]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Cerrar Sesion
            </button>
          </div>

          <div className="border-t border-[rgba(255,255,255,0.05)] pt-6">
            <h2 className="font-bold text-[#f0f0f5] mb-5 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#c8a96e] to-[#8a7040]" />
              Flujo de matricula
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] hover:border-[rgba(200,169,110,0.15)] transition-colors duration-300">
                  <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[rgba(200,169,110,0.10)] text-[#c8a96e] text-xs font-bold border border-[rgba(200,169,110,0.15)] shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-medium text-[#b0b0be] leading-snug">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-6 pt-2">
            <Link to="/programas" className="btn btn-primary">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
              Ver Programas
            </Link>
            <Link to="/admin" className="btn btn-secondary">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              Dashboard Admin
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
