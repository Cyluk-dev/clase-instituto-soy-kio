export type ParticipantKind =
  | 'actor'
  | 'boundary'
  | 'control'
  | 'database'
  | 'external_system'
  | string

export type StepKind = 'mensaje' | 'respuesta' | 'auto' | 'alt' | 'par' | 'opt' | string

export type Participant = {
  id: string
  nombre: string
  tipo: ParticipantKind
  actor_ref?: string
}

export type SequenceStep = {
  id?: string
  tipo: StepKind
  caso_uso?: string
  desde?: string
  hacia?: string
  mensaje?: string
  objetos_bd?: string[]
  nombre?: string
  condicion?: string
  ramas?: SequenceBranch[]
  pasos?: SequenceStep[]
}

export type SequenceBranch = {
  nombre?: string
  condicion?: string
  pasos?: SequenceStep[]
}

export type SequenceDiagram = {
  id: string
  nombre: string
  objetivo?: string
  casos_de_uso?: string[]
  participantes?: string[]
  pasos?: SequenceStep[]
  precondiciones?: string[]
  postcondiciones?: string[]
}

export type Rule = {
  id: string
  descripcion: string
}

export type Trace = {
  caso_uso: string
  objetivo: string
  lecturas?: string[]
  escrituras?: string[]
  sistema_externo?: string
}

export type SequenceRoot = {
  nombre: string
  descripcion?: string
  version?: string
  participantes: Participant[]
  diagramas: SequenceDiagram[]
  reglas_negocio?: Rule[]
  trazabilidad_base_datos?: Trace[]
}

export type JsonFile = {
  diagrama_secuencia?: SequenceRoot
}

export type ParticipantLayout = Participant & {
  x: number
  order: number
}

export type MessageLayout = {
  id: string
  step: SequenceStep
  y: number
  lineY: number
  height: number
  from: string
  to: string
  fromX: number
  toX: number
  textLines: string[]
  dbLines: string[]
  response: boolean
  self: boolean
  depth: number
}

export type BranchLayout = {
  label: string
  y: number
  height: number
  useCases: string[]
  messageCount: number
}

export type GroupLayout = {
  id: string
  type: StepKind
  title: string
  y: number
  height: number
  depth: number
  branches: BranchLayout[]
  useCases: string[]
  databaseObjects: string[]
  messageCount: number
}

export type DiagramLayout = {
  participants: ParticipantLayout[]
  messages: MessageLayout[]
  groups: GroupLayout[]
  width: number
  height: number
  laneTop: number
  laneBottom: number
  groupLeft: number
  groupWidth: number
}

export type DiagramStats = {
  messages: number
  blocks: number
  databaseObjects: string[]
}
