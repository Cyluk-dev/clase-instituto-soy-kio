import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="text-center py-16 sm:py-24">
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[rgba(255,255,255,0.03)] text-[#555560] flex items-center justify-center border border-[rgba(255,255,255,0.06)]">
        <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      </div>
      <h1 className="text-5xl sm:text-7xl font-extrabold text-[#f0f0f5] mb-3 tracking-tight">404</h1>
      <p className="text-[#555560] text-lg mb-8 italic font-light">Pagina no encontrada</p>
      <Link to="/" className="btn btn-primary px-8">
        Volver al inicio
      </Link>
    </div>
  );
}
