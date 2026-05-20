import type { CursoItem } from '../services/programaService';

interface Props {
  curso: CursoItem;
}

export default function CursoRow({ curso }: Props) {
  return (
    <li className="flex items-center gap-2 text-sm text-gray-700">
      <span className="text-gray-400">&#8226;</span>
      <span className="font-mono text-xs text-gray-500">{curso.curso_codigo}</span>
      <span>{curso.curso_nombre}</span>
    </li>
  );
}
