export default function Spinner() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="h-8 w-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
      <span className="ml-3 text-gray-600">Cargando...</span>
    </div>
  );
}
