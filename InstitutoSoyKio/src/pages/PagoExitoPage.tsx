import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { usePago } from '../hooks/usePago';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

/**
 * CUS05: Pago exitoso.
 */

export default function PagoExitoPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const { validando, valido, errorValidacion, validar } = usePago();

  useEffect(() => {
    if (sessionId) {
      validar(sessionId);
    }
  }, [sessionId, validar]);

  if (!sessionId) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[rgba(255,255,255,0.03)] text-[#555560] flex items-center justify-center border border-[rgba(255,255,255,0.06)]">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 8h.01" />
            <path d="M8 8h.01" />
            <path d="M8 16h.01" />
            <path d="M16 16h.01" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[#f0f0f5] mb-2">Sin sesion de pago</h1>
        <p className="text-[#555560] mb-6 italic">No se encontro informacion del pago.</p>
        <Link to="/" className="btn btn-primary">Volver al inicio</Link>
      </div>
    );
  }

  if (validando) {
    return (
      <div className="py-10">
        <Spinner />
        <p className="text-center text-[#555560] mt-4 font-medium tracking-wide">Validando tu pago...</p>
      </div>
    );
  }

  if (errorValidacion || valido === false) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#fca5a5] tracking-tight">Pago no confirmado</h1>
        <Alert type="error" title="No pudimos validar tu pago">
          {errorValidacion || 'El pago no fue procesado correctamente.'}
        </Alert>
        <div className="flex flex-wrap gap-3 mt-2">
          <Link to="/pago" className="btn btn-primary">Intentar de nuevo</Link>
          <Link to="/" className="btn btn-secondary">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-center py-10">
      <div className="w-20 h-20 mx-auto rounded-full bg-[rgba(52,211,153,0.08)] text-[#34d399] flex items-center justify-center border border-[rgba(52,211,153,0.15)] shadow-[0_0_24px_-4px_rgba(52,211,153,0.25)]">
        <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      </div>
      <div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#34d399] tracking-tight">Pago Exitoso</h1>
        <p className="text-[#555560] mt-3 max-w-md mx-auto italic font-light">Tu matricula ha sido confirmada. El pago fue validado correctamente.</p>
      </div>
      <Alert type="success" title="Tu matricula ha sido confirmada">
        <p>Tu matricula ahora esta en estado <strong className="text-[#6ee7b7]">MATRICULADA</strong>.</p>
      </Alert>
      <div className="pt-2">
        <Link to="/" className="btn btn-primary px-8">
          Aceptar y volver al inicio
        </Link>
      </div>
    </div>
  );
}
