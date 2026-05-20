import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <nav className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-6">
          <Link to="/" className="font-bold text-lg text-gray-900 hover:text-blue-600">
            Instituto SoyKio
          </Link>
          <div className="flex gap-4 text-sm">
            <Link to="/programas" className="text-gray-600 hover:text-blue-600">
              Programas
            </Link>
            <Link to="/admin" className="text-gray-600 hover:text-blue-600">
              Admin
            </Link>
          </div>
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
