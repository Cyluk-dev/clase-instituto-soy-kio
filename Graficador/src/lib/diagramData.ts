import type { ClassJsonFile, ClassRoot } from '../types/classDiagram'
import type { JsonFile, SequenceRoot } from '../types/sequence'

export const CLASS_DATA_URL = '/diagramadeclases.json'

export type LoadedDiagramData =
  | {
      kind: 'sequence'
      root: SequenceRoot
    }
  | {
      kind: 'class'
      root: ClassRoot
    }

export async function loadClassData(url = CLASS_DATA_URL): Promise<ClassRoot> {
  const response = await fetch(url, { cache: 'no-store' })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const json = (await response.json()) as ClassJsonFile
  const normalized = normalizeDiagramData(json)

  if (normalized.kind !== 'class') {
    throw new Error('El JSON cargado no contiene diagrama_clases.')
  }

  return normalized.root
}

export function normalizeDiagramData(json: JsonFile | ClassJsonFile): LoadedDiagramData {
  if (!json || typeof json !== 'object') {
    throw new Error('El JSON debe ser un objeto y no un texto envuelto entre comillas.')
  }

  if ('diagrama_secuencia' in json && json.diagrama_secuencia) {
    const root = json.diagrama_secuencia

    if (!Array.isArray(root.participantes) || !Array.isArray(root.diagramas)) {
      throw new Error('El JSON debe contener diagrama_secuencia.participantes y diagrama_secuencia.diagramas.')
    }

    return { kind: 'sequence', root }
  }

  if ('diagrama_clases' in json && json.diagrama_clases) {
    const root = json.diagrama_clases

    if (!Array.isArray(root.clases) || !Array.isArray(root.relaciones ?? [])) {
      throw new Error('El JSON debe contener diagrama_clases.clases y diagrama_clases.relaciones.')
    }

    return { kind: 'class', root }
  }

  throw new Error('El JSON debe contener diagrama_secuencia o diagrama_clases.')
}
