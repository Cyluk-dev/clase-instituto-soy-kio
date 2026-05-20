export type ClassAttribute = {
  visibilidad?: string
  nombre: string
  tipo?: string
}

export type ClassMethod = {
  visibilidad?: string
  nombre: string
  retorno?: string
  parametros?: string[]
}

export type ClassEntity = {
  id: string
  nombre: string
  tipo?: string
  estereotipo?: string
  paquete?: string
  responsabilidad?: string
  persistencia?: string | null
  atributos?: ClassAttribute[]
  metodos?: ClassMethod[]
  casos_uso?: string[]
}

export type ClassPackage = {
  id: string
  nombre: string
  clases?: string[]
}

export type ClassRelationKind =
  | 'herencia'
  | 'composicion'
  | 'agregacion'
  | 'asociacion'
  | 'dependencia'
  | 'realizacion'
  | string

export type ClassRelation = {
  id: string
  tipo: ClassRelationKind
  origen: string
  destino: string
  multiplicidad_origen?: string
  multiplicidad_destino?: string
  rol_origen?: string
  rol_destino?: string
  descripcion?: string
}

export type ClassLayerSuggestion = {
  nombre: string
  clases?: string[]
}

export type ClassRoot = {
  nombre: string
  descripcion?: string
  version?: string
  tipo?: string
  paquetes?: ClassPackage[]
  clases: ClassEntity[]
  relaciones?: ClassRelation[]
  layout_sugerido?: {
    orientacion?: string
    capas?: ClassLayerSuggestion[]
  }
}

export type ClassJsonFile = {
  diagrama_clases?: ClassRoot
}

export type ClassLineLayout = {
  id: string
  lines: string[]
  muted?: boolean
}

export type ClassBoxLayout = {
  classItem: ClassEntity
  x: number
  y: number
  width: number
  height: number
  layerName: string
  packageName?: string
  attributeLines: ClassLineLayout[]
  methodLines: ClassLineLayout[]
}

export type ClassRelationLayout = {
  relation: ClassRelation
  path: string
  labelX: number
  labelY: number
  sourceLabel?: {
    x: number
    y: number
    text: string
  }
  targetLabel?: {
    x: number
    y: number
    text: string
  }
}

export type ClassDiagramLayout = {
  boxes: ClassBoxLayout[]
  relations: ClassRelationLayout[]
  layers: {
    name: string
    x: number
    y: number
    width: number
    height: number
  }[]
  width: number
  height: number
}
