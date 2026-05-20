import type { CursoItem } from '../services/programaService';

interface Props {
  curso: CursoItem;
}

export default function CursoRow({ curso }: Props) {
  return (
    <li className="flex items-center gap-2.5 text-sm text-[#b0b0be] py-0.5">
      <span className="w-1.5 h-1.5 rounded-full bg-[#5eead4] shrink-0 shadow-[0_0_6px_rgba(94,234,212,0.5)]" />
      <span className="font-mono text-[11px] text-[#555560] bg-[rgba(255,255,255,0.04)] px-1.5 py-0.5 rounded border border-[rgba(255,255,255,0.05)]">{curso.curso_codigo}</span>
      <span className="font-medium">{curso.curso_nombre}</span>
    </li>
  );
}
