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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bienvenido a Instituto SoyKio</h1>
        <p className="text-gray-600 mt-2">
          Sistema de matricula y gestion academica.
        </p>
      </div>

      {!sesion.estudianteId ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleIniciar} className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="font-semibold text-gray-800 mb-3">Iniciar sesion de estudiante</h2>
            <p className="text-sm text-gray-600 mb-4">
              Ingresa tu ID de estudiante para continuar tu proceso de matricula.
            </p>

            {loginError && (
              <div className="mb-4">
                <Alert type="error" title="No se pudo iniciar sesion">
                  {loginError}
                </Alert>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="number"
                min="1"
                value={estudianteIdInput}
                onChange={(e) => setEstudianteIdInput(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-64"
                placeholder="ID de estudiante"
              />
              <button
                type="submit"
                disabled={!estudianteIdInput || loginLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50"
              >
                {loginLoading ? 'Validando...' : 'Iniciar Sesion'}
              </button>
            </div>
          </form>

          <form onSubmit={handleRegistrar} className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="font-semibold text-gray-800 mb-3">Registrar nuevo alumno</h2>
            <p className="text-sm text-gray-600 mb-4">
              Crea un alumno nuevo y empieza la matricula con esa sesion.
            </p>

            {registroError && (
              <div className="mb-4">
                <Alert type="error" title="No se pudo registrar">
                  {registroError}
                </Alert>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="block text-xs font-medium text-gray-600 mb-1">DNI</span>
                <input
                  value={registro.dni}
                  onChange={(e) => actualizarRegistro('dni', e.target.value)}
                  maxLength={15}
                  required
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-full"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-gray-600 mb-1">Correo</span>
                <input
                  type="email"
                  value={registro.correo}
                  onChange={(e) => actualizarRegistro('correo', e.target.value)}
                  maxLength={150}
                  required
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-full"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-gray-600 mb-1">Nombres</span>
                <input
                  value={registro.nombres}
                  onChange={(e) => actualizarRegistro('nombres', e.target.value)}
                  maxLength={100}
                  required
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-full"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-gray-600 mb-1">Apellidos</span>
                <input
                  value={registro.apellidos}
                  onChange={(e) => actualizarRegistro('apellidos', e.target.value)}
                  maxLength={100}
                  required
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-full"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="block text-xs font-medium text-gray-600 mb-1">Telefono</span>
                <input
                  value={registro.telefono}
                  onChange={(e) => actualizarRegistro('telefono', e.target.value)}
                  maxLength={20}
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-full"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={registroLoading}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm disabled:opacity-50"
            >
              {registroLoading ? 'Registrando...' : 'Registrar e iniciar sesion'}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Sesion activa</p>
              <p className="font-semibold text-gray-900">
                Estudiante #{sesion.estudianteId}
              </p>
            </div>
            <button
              onClick={cerrarSesion}
              className="text-sm px-3 py-1 border border-gray-300 rounded hover:bg-gray-100"
            >
              Cerrar Sesion
            </button>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h2 className="font-semibold text-gray-800 mb-2">Flujo de matricula</h2>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
              <li>Ver programas tecnicos disponibles</li>
              <li>Consultar cursos y validar requisitos</li>
              <li>Confirmar reserva de matricula</li>
              <li>Realizar pago</li>
            </ol>
          </div>

          <div className="flex gap-3 mt-4">
            <Link
              to="/programas"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
            >
              Ver Programas
            </Link>
            <Link
              to="/admin"
              className="inline-block px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 text-sm"
            >
              Dashboard Admin
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
