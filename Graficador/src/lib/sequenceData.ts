import type { JsonFile, SequenceRoot } from '../types/sequence'

export const DATA_URL = '/diagrama_secuencia.json'

export async function loadSequenceData(url = DATA_URL): Promise<SequenceRoot> {
  const response = await fetch(url, { cache: 'no-store' })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const json = (await response.json()) as JsonFile
  return normalizeData(json)
}

export function normalizeData(json: JsonFile): SequenceRoot {
  const root = json.diagrama_secuencia

  if (!root || !Array.isArray(root.participantes) || !Array.isArray(root.diagramas)) {
    throw new Error('El JSON debe contener diagrama_secuencia.participantes y diagrama_secuencia.diagramas.')
  }

  return root
}
