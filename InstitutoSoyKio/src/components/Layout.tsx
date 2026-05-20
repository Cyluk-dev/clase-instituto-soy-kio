import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';

function GraduationCapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5" />
    </svg>
  );
}

function Layout() {
  const location = useLocation();
  const { sesion, cerrarSesion } = useSesion();

  const navLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/programas', label: 'Programas' },
    { to: '/admin', label: 'Admin' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 glass">
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#c8a96e] to-[#8a7040] text-[#09090e] shadow-[0_0_12px_-2px_rgba(200,169,110,0.4)] transition-shadow duration-300 group-hover:shadow-[0_0_20px_-2px_rgba(200,169,110,0.55)]">
              <GraduationCapIcon className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-gradient-gold">
              Instituto SoyKio
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            {navLinks.map((link) => {
              const active = location.pathname === link.to || (link.to !== '/' && location.pathname.startsWith(link.to));
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'text-[#c8a96e] bg-[rgba(200,169,110,0.10)]'
                      : 'text-[#8a8a9a] hover:text-[#f0f0f5] hover:bg-[rgba(255,255,255,0.04)]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {sesion.estudianteId && (
              <button
                onClick={cerrarSesion}
                className="ml-2 flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#8a8a9a] hover:text-[#f87171] hover:bg-[rgba(248,113,113,0.08)] rounded-lg transition-all duration-300"
                title="Cerrar sesion"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span className="hidden sm:inline">Salir</span>
              </button>
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-[rgba(255,255,255,0.05)] bg-[rgba(9,9,14,0.6)] backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-[#555560]">
          <p className="italic tracking-wide">Instituto SoyKio &copy; {new Date().getFullYear()}</p>
          <p className="text-xs tracking-widest uppercase text-[#555560]">Sistema de matricula y gestion academica</p>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
