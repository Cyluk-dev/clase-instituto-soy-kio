export default function Spinner() {
  return (
    <div className="flex items-center justify-center py-10">
      <div className="relative">
        <div className="h-10 w-10 border-[3px] border-[rgba(255,255,255,0.06)] border-t-[#5eead4] rounded-full animate-spin" />
        <div className="absolute inset-0 h-10 w-10 rounded-full shadow-[0_0_12px_-2px_rgba(94,234,212,0.35)]" />
      </div>
      <span className="ml-3 text-[#8a8a9a] font-medium tracking-wide">Cargando...</span>
    </div>
  );
}
