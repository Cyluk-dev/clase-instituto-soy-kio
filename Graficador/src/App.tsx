import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import './App.css'

type ParticipantKind =
  | 'actor'
  | 'boundary'
  | 'control'
  | 'database'
  | 'external_system'
  | string

type StepKind = 'mensaje' | 'respuesta' | 'auto' | 'alt' | 'par' | 'opt' | string

type Participant = {
  id: string
  nombre: string
  tipo: ParticipantKind
  actor_ref?: string
}

type SequenceStep = {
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

type SequenceBranch = {
  nombre?: string
  condicion?: string
  pasos?: SequenceStep[]
}

type SequenceDiagram = {
  id: string
  nombre: string
  objetivo?: string
  casos_de_uso?: string[]
  participantes?: string[]
  pasos?: SequenceStep[]
  precondiciones?: string[]
  postcondiciones?: string[]
}

type Rule = {
  id: string
  descripcion: string
}

type Trace = {
  caso_uso: string
  objetivo: string
  lecturas?: string[]
  escrituras?: string[]
  sistema_externo?: string
}

type SequenceRoot = {
  nombre: string
  descripcion?: string
  version?: string
  participantes: Participant[]
  diagramas: SequenceDiagram[]
  reglas_negocio?: Rule[]
  trazabilidad_base_datos?: Trace[]
}

type JsonFile = {
  diagrama_secuencia?: SequenceRoot
}

type ParticipantLayout = Participant & {
  x: number
  order: number
}

type MessageLayout = {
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

type BranchLayout = {
  label: string
  y: number
  height: number
}

type GroupLayout = {
  id: string
  type: StepKind
  title: string
  y: number
  height: number
  depth: number
  branches: BranchLayout[]
}

type DiagramLayout = {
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

const DATA_URL = '/diagrama_secuencia.json'
const HEADER_HEIGHT = 126
const FIRST_MESSAGE_Y = 164
const LANE_GAP = 260
const SIDE_PADDING = 104
const GROUP_BOTTOM_PADDING = 18
const PARTICIPANT_ICON_Y = 36
const MIN_DIAGRAM_WIDTH = 1040

const palette = {
  ink: '#102a3a',
  muted: '#5b7080',
  line: '#1b3443',
  sky: '#7bd0ef',
  skyDark: '#2695c7',
  skySoft: '#eaf8ff',
  panel: '#f8fcff',
  branch: '#d6f1fb',
  note: '#fff7dc',
  noteStroke: '#d8b766',
  white: '#ffffff',
}

function App() {
  const [data, setData] = useState<SequenceRoot | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [showDb, setShowDb] = useState(true)
  const [zoom, setZoom] = useState(0.82)
  const [status, setStatus] = useState('Cargando diagrama_secuencia.json...')

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch(DATA_URL, { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const json = (await response.json()) as JsonFile
        const root = normalizeData(json)
        setData(root)
        setSelectedId(root.diagramas[0]?.id ?? '')
        setStatus('JSON cargado correctamente desde public/diagrama_secuencia.json')
      } catch (error) {
        setStatus(
          `No pude cargar el JSON automaticamente: ${error instanceof Error ? error.message : 'error desconocido'}. Usa "Cargar JSON".`,
        )
      }
    }

    loadData()
  }, [])

  const selectedDiagram = useMemo(() => {
    if (!data) {
      return null
    }
    return data.diagramas.find((diagram) => diagram.id === selectedId) ?? data.diagramas[0] ?? null
  }, [data, selectedId])

  const layout = useMemo(() => {
    if (!data || !selectedDiagram) {
      return null
    }
    return createDiagramLayout(selectedDiagram, data.participantes, showDb)
  }, [data, selectedDiagram, showDb])

  const diagramStats = useMemo(() => {
    if (!selectedDiagram) {
      return null
    }
    return {
      steps: countMessages(selectedDiagram.pasos ?? []),
      blocks: countBlocks(selectedDiagram.pasos ?? []),
      databaseObjects: collectDatabaseObjects(selectedDiagram.pasos ?? []),
    }
  }, [selectedDiagram])

  function handleDiagramChange(event: ChangeEvent<HTMLSelectElement>) {
    setSelectedId(event.target.value)
  }

  async function handleFileLoad(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    try {
      const text = await file.text()
      const json = JSON.parse(text) as JsonFile
      const root = normalizeData(json)
      setData(root)
      setSelectedId(root.diagramas[0]?.id ?? '')
      setStatus(`JSON cargado desde archivo: ${file.name}`)
    } catch (error) {
      setStatus(`El archivo no es un JSON valido: ${error instanceof Error ? error.message : 'error desconocido'}`)
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">SoyKio UML</p>
          <h1>Graficador de diagramas de secuencia</h1>
        </div>
        <div className="header-actions">
          <label className="file-action" htmlFor="jsonFile">
            Cargar JSON
          </label>
          <input id="jsonFile" type="file" accept=".json,application/json" onChange={handleFileLoad} />
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar" aria-label="Controles del graficador">
          <section className="panel">
            <h2>Selector</h2>
            <label className="field">
              <span>Diagrama</span>
              <select value={selectedDiagram?.id ?? ''} onChange={handleDiagramChange} disabled={!data}>
                {(data?.diagramas ?? []).map((diagram) => (
                  <option key={diagram.id} value={diagram.id}>
                    {diagram.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="check-control">
              <input type="checkbox" checked={showDb} onChange={(event) => setShowDb(event.target.checked)} />
              Mostrar tablas y vistas
            </label>

            <label className="field">
              <span>Zoom</span>
              <input
                type="range"
                min="0.45"
                max="1.2"
                step="0.05"
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
              />
            </label>
          </section>

          <section className="panel">
            <h2>Detalle</h2>
            <dl className="detail-list">
              <div>
                <dt>Nombre</dt>
                <dd>{selectedDiagram?.nombre ?? '-'}</dd>
              </div>
              <div>
                <dt>CUS</dt>
                <dd>{selectedDiagram?.casos_de_uso?.join(', ') ?? '-'}</dd>
              </div>
              <div>
                <dt>Mensajes</dt>
                <dd>{diagramStats?.steps ?? '-'}</dd>
              </div>
              <div>
                <dt>Bloques</dt>
                <dd>{diagramStats?.blocks ?? '-'}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <h2>Base de datos</h2>
            <div className="chip-list">
              {(diagramStats?.databaseObjects ?? []).slice(0, 28).map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
              {(diagramStats?.databaseObjects.length ?? 0) === 0 && <p className="muted">Sin objetos asociados.</p>}
            </div>
          </section>

          <section className="panel">
            <h2>Estado</h2>
            <p className="status-text">{status}</p>
          </section>
        </aside>

        <section className="canvas-shell" aria-label="Lienzo del diagrama">
          <div className="canvas-topbar">
            <div>
              <h2>{selectedDiagram?.nombre ?? 'Diagrama de secuencia'}</h2>
              <p>{selectedDiagram?.objetivo ?? data?.descripcion ?? 'Carga un JSON para empezar.'}</p>
            </div>
            <div className="legend" aria-label="Leyenda">
              <span>
                <i className="legend-solid" /> llamada
              </span>
              <span>
                <i className="legend-dashed" /> respuesta
              </span>
              <span>
                <i className="legend-block" /> bloque
              </span>
            </div>
          </div>

          <div className="canvas-scroll">
            {layout ? (
              <SequenceSvg layout={layout} zoom={zoom} />
            ) : (
              <div className="empty-state">No hay diagrama listo para graficar.</div>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}

function normalizeData(json: JsonFile): SequenceRoot {
  const root = json.diagrama_secuencia

  if (!root || !Array.isArray(root.participantes) || !Array.isArray(root.diagramas)) {
    throw new Error('El JSON debe contener diagrama_secuencia.participantes y diagrama_secuencia.diagramas.')
  }

  return root
}

function SequenceSvg({ layout, zoom }: { layout: DiagramLayout; zoom: number }) {
  return (
    <div
      className="diagram-scale"
      style={{
        width: `${layout.width * zoom}px`,
        height: `${layout.height * zoom}px`,
      }}
    >
      <svg
        className="sequence-svg"
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        style={{ transform: `scale(${zoom})` }}
        role="img"
        aria-label="Diagrama de secuencia UML"
      >
        <defs>
          <marker id="arrow-solid" markerWidth="13" markerHeight="10" refX="11" refY="5" orient="auto">
            <path d="M 0 0 L 12 5 L 0 10 z" fill={palette.line} />
          </marker>
          <marker id="arrow-return" markerWidth="13" markerHeight="10" refX="11" refY="5" orient="auto">
            <path d="M 0 0 L 12 5 L 0 10 z" fill={palette.skyDark} />
          </marker>
          <filter id="soft-shadow" x="-12%" y="-12%" width="124%" height="124%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#1e5873" floodOpacity="0.16" />
          </filter>
        </defs>

        <rect className="svg-bg" width={layout.width} height={layout.height} rx="22" />
        <rect className="header-band" x="28" y="24" width={layout.width - 56} height="96" rx="18" />

        {[...layout.groups].sort((first, second) => first.depth - second.depth || first.y - second.y).map((group) => (
          <GroupBox key={group.id} group={group} left={layout.groupLeft} width={layout.groupWidth} />
        ))}

        {layout.participants.map((participant) => (
          <line
            className="lifeline"
            key={`${participant.id}-line`}
            x1={participant.x}
            x2={participant.x}
            y1={layout.laneTop}
            y2={layout.laneBottom}
          />
        ))}

        {layout.participants.map((participant) => (
          <ParticipantNode key={participant.id} participant={participant} />
        ))}

        {layout.messages.map((message) => (
          <ActivationBar key={`${message.id}-activation`} message={message} />
        ))}

        {layout.messages.map((message, index) => (
          <MessageArrow key={message.id} message={message} number={index + 1} />
        ))}
      </svg>
    </div>
  )
}

function GroupBox({ group, left, width }: { group: GroupLayout; left: number; width: number }) {
  const inset = group.depth * 16
  const x = left + inset
  const boxWidth = width - inset * 2
  const title = `${group.type.toUpperCase()} ${group.title}`

  return (
    <g className={`group-box group-${group.type}`}>
      <rect x={x} y={group.y} width={boxWidth} height={group.height} rx="14" />
      <path d={`M ${x} ${group.y + 32} H ${x + boxWidth}`} />
      <text x={x + 16} y={group.y + 22}>
        {title}
      </text>
      {group.branches.map((branch, index) => (
        <g key={`${group.id}-branch-${index}`}>
          {index > 0 && <line x1={x} x2={x + boxWidth} y1={branch.y - 10} y2={branch.y - 10} />}
          <rect className="branch-label-bg" x={x + 12} y={branch.y - 2} width={Math.min(470, branch.label.length * 7 + 34)} height="24" rx="12" />
          <text className="branch-label" x={x + 26} y={branch.y + 15}>
            {branch.label}
          </text>
        </g>
      ))}
    </g>
  )
}

function ParticipantNode({ participant }: { participant: ParticipantLayout }) {
  const labelLines = wrapText(participant.nombre, 18)
  const typeText = participantTypeLabel(participant.tipo)

  return (
    <g className={`participant participant-${participant.tipo}`} transform={`translate(${participant.x}, ${PARTICIPANT_ICON_Y})`}>
      {participant.tipo === 'actor' ? <ActorIcon /> : <ObjectIcon type={participant.tipo} />}
      <text className="participant-name" textAnchor="middle" y="60">
        {labelLines.map((line, index) => (
          <tspan key={`${line}-${index}`} x="0" dy={index === 0 ? 0 : 15}>
            {line}
          </tspan>
        ))}
      </text>
      <text className="participant-type" textAnchor="middle" y={78 + (labelLines.length - 1) * 15}>
        {typeText}
      </text>
    </g>
  )
}

function ActorIcon() {
  return (
    <g className="actor-icon">
      <circle cx="0" cy="-2" r="7" />
      <line x1="0" x2="0" y1="5" y2="30" />
      <line x1="-16" x2="16" y1="14" y2="14" />
      <line x1="0" x2="-15" y1="30" y2="48" />
      <line x1="0" x2="15" y1="30" y2="48" />
    </g>
  )
}

function ObjectIcon({ type }: { type: ParticipantKind }) {
  if (type === 'database') {
    return (
      <g className="object-icon database-icon">
        <ellipse cx="0" cy="0" rx="26" ry="10" />
        <path d="M -26 0 V 34 C -26 40 -14 46 0 46 C 14 46 26 40 26 34 V 0" />
        <ellipse cx="0" cy="34" rx="26" ry="10" />
      </g>
    )
  }

  return (
    <g className="object-icon">
      <circle cx="0" cy="8" r="24" />
      {type === 'control' && <path className="control-mark" d="M 3 -7 C 14 -10 20 -2 19 8" />}
      {type === 'boundary' && <line className="boundary-mark" x1="-38" x2="-24" y1="8" y2="8" />}
      {type === 'external_system' && <circle className="external-ring" cx="0" cy="8" r="18" />}
    </g>
  )
}

function ActivationBar({ message }: { message: MessageLayout }) {
  if (message.response) {
    return null
  }

  const x = message.toX - 6
  const y = message.lineY - 10
  const height = Math.max(36, message.height - 14)

  return <rect className="activation" x={x} y={y} width="12" height={height} rx="3" />
}

function MessageArrow({ message, number }: { message: MessageLayout; number: number }) {
  if (message.self) {
    return <SelfMessage message={message} number={number} />
  }

  const direction = message.fromX < message.toX ? 1 : -1
  const startX = message.fromX + direction * 12
  const endX = message.toX - direction * 12
  const midX = (startX + endX) / 2
  const marker = message.response ? 'url(#arrow-return)' : 'url(#arrow-solid)'
  const y = message.lineY

  return (
    <g className={`message-row ${message.response ? 'is-response' : 'is-call'}`}>
      <line className="message-line" x1={startX} x2={endX} y1={y} y2={y} markerEnd={marker} />
      <MessageLabel x={midX} y={y - 12} lines={message.textLines} number={number} />
      {message.dbLines.length > 0 && <DatabaseNote x={midX} y={y + 12} lines={message.dbLines} />}
    </g>
  )
}

function SelfMessage({ message, number }: { message: MessageLayout; number: number }) {
  const x = message.fromX
  const y = message.lineY
  const loopWidth = 92
  const loopHeight = 32

  return (
    <g className={`message-row self-message ${message.response ? 'is-response' : 'is-call'}`}>
      <path
        className="message-line"
        d={`M ${x + 10} ${y} H ${x + loopWidth} V ${y + loopHeight} H ${x + 14}`}
        markerEnd={message.response ? 'url(#arrow-return)' : 'url(#arrow-solid)'}
      />
      <MessageLabel x={x + loopWidth / 2} y={y - 12} lines={message.textLines} number={number} />
      {message.dbLines.length > 0 && <DatabaseNote x={x + loopWidth / 2} y={y + loopHeight + 8} lines={message.dbLines} />}
    </g>
  )
}

function MessageLabel({ x, y, lines, number }: { x: number; y: number; lines: string[]; number: number }) {
  const labelLines = lines.length > 0 ? lines : ['Mensaje']

  return (
    <g className="message-label">
      <text x={x} y={y} textAnchor="middle">
        {labelLines.map((line, index) => (
          <tspan key={`${number}-${line}-${index}`} x={x} dy={index === 0 ? 0 : 15}>
            {index === 0 ? `${number}: ${line}` : line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

function DatabaseNote({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  const width = Math.min(430, Math.max(170, Math.max(...lines.map((line) => line.length)) * 6 + 24))
  const height = lines.length * 14 + 14

  return (
    <g className="db-note">
      <rect x={x - width / 2} y={y} width={width} height={height} rx="8" />
      <text x={x} y={y + 18} textAnchor="middle">
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x={x} dy={index === 0 ? 0 : 14}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

function createDiagramLayout(diagram: SequenceDiagram, globalParticipants: Participant[], showDb: boolean): DiagramLayout {
  const participants = resolveParticipants(diagram, globalParticipants)
  const width = Math.max(MIN_DIAGRAM_WIDTH, SIDE_PADDING * 2 + Math.max(participants.length - 1, 1) * LANE_GAP)
  const groupLeft = 50
  const groupWidth = width - 100
  const participantLayouts = participants.map((participant, order) => ({
    ...participant,
    order,
    x: width / 2 - ((participants.length - 1) * LANE_GAP) / 2 + order * LANE_GAP,
  }))
  const xById = new Map(participantLayouts.map((participant) => [participant.id, participant.x]))
  const messages: MessageLayout[] = []
  const groups: GroupLayout[] = []
  let cursor = FIRST_MESSAGE_Y

  function addSteps(steps: SequenceStep[], depth: number) {
    steps.forEach((step) => {
      if (isMessageStep(step)) {
        const from = step.desde ?? step.hacia ?? 'SISTEMA'
        const to = step.hacia ?? step.desde ?? from
        const fromX = xById.get(from) ?? participantLayouts[0]?.x ?? SIDE_PADDING
        const toX = xById.get(to) ?? fromX
        const availableWidth = from === to ? 160 : Math.max(120, Math.abs(toX - fromX) - 46)
        const maxChars = clamp(Math.floor(availableWidth / 6.8), 18, 54)
        const textLines = wrapText(step.mensaje ?? step.id ?? 'Mensaje', maxChars)
        const dbLines = showDb && step.objetos_bd?.length ? wrapText(`BD: ${step.objetos_bd.join(', ')}`, 56) : []
        const height = Math.max(58, 34 + textLines.length * 16 + dbLines.length * 14)

        messages.push({
          id: step.id ?? `message-${messages.length}`,
          step,
          y: cursor,
          lineY: cursor + 28,
          height,
          from,
          to,
          fromX,
          toX,
          textLines,
          dbLines,
          response: step.tipo === 'respuesta',
          self: from === to || step.tipo === 'auto',
          depth,
        })
        cursor += height
        return
      }

      if (step.tipo === 'alt' || step.tipo === 'par' || step.tipo === 'opt') {
        const startY = cursor
        const blockTitle = blockTitleFor(step)
        const branches = step.tipo === 'opt' ? [{ condicion: step.condicion ?? step.nombre ?? 'Opcional', pasos: step.pasos ?? [] }] : step.ramas ?? []
        const branchLayouts: BranchLayout[] = []
        cursor += 42

        branches.forEach((branch, index) => {
          if (index > 0) {
            cursor += 20
          }
          const branchY = cursor
          cursor += 30
          addSteps(branch.pasos ?? [], depth + 1)
          branchLayouts.push({
            label: branch.condicion ?? branch.nombre ?? `Rama ${index + 1}`,
            y: branchY,
            height: cursor - branchY,
          })
        })

        cursor += GROUP_BOTTOM_PADDING
        groups.push({
          id: step.id ?? `group-${groups.length}`,
          type: step.tipo,
          title: blockTitle,
          y: startY,
          height: cursor - startY,
          depth,
          branches: branchLayouts,
        })
      }
    })
  }

  addSteps(diagram.pasos ?? [], 0)

  const height = Math.max(620, cursor + 76)

  return {
    participants: participantLayouts,
    messages,
    groups,
    width,
    height,
    laneTop: HEADER_HEIGHT - 4,
    laneBottom: height - 44,
    groupLeft,
    groupWidth,
  }
}

function resolveParticipants(diagram: SequenceDiagram, globalParticipants: Participant[]): Participant[] {
  const globalById = new Map(globalParticipants.map((participant) => [participant.id, participant]))
  const orderedIds = new Set<string>()

  ;(diagram.participantes ?? []).forEach((id) => orderedIds.add(id))
  collectParticipantsFromSteps(diagram.pasos ?? []).forEach((id) => orderedIds.add(id))

  return Array.from(orderedIds).map((id) => globalById.get(id) ?? { id, nombre: id, tipo: 'control' })
}

function collectParticipantsFromSteps(steps: SequenceStep[]): string[] {
  const ids: string[] = []

  steps.forEach((step) => {
    if (step.desde) {
      ids.push(step.desde)
    }
    if (step.hacia) {
      ids.push(step.hacia)
    }
    if (step.pasos) {
      ids.push(...collectParticipantsFromSteps(step.pasos))
    }
    step.ramas?.forEach((branch) => ids.push(...collectParticipantsFromSteps(branch.pasos ?? [])))
  })

  return ids
}

function isMessageStep(step: SequenceStep) {
  return step.tipo === 'mensaje' || step.tipo === 'respuesta' || step.tipo === 'auto'
}

function blockTitleFor(step: SequenceStep) {
  if (step.nombre) {
    return step.nombre
  }
  if (step.tipo === 'alt') {
    return 'Flujo alternativo'
  }
  if (step.tipo === 'par') {
    return 'Procesos paralelos'
  }
  return 'Flujo opcional'
}

function countMessages(steps: SequenceStep[]): number {
  return steps.reduce((total, step) => {
    if (isMessageStep(step)) {
      return total + 1
    }
    const nested = (step.pasos ?? []).concat((step.ramas ?? []).flatMap((branch) => branch.pasos ?? []))
    return total + countMessages(nested)
  }, 0)
}

function countBlocks(steps: SequenceStep[]): number {
  return steps.reduce((total, step) => {
    const nested = (step.pasos ?? []).concat((step.ramas ?? []).flatMap((branch) => branch.pasos ?? []))
    return total + (step.tipo === 'alt' || step.tipo === 'par' || step.tipo === 'opt' ? 1 : 0) + countBlocks(nested)
  }, 0)
}

function collectDatabaseObjects(steps: SequenceStep[]): string[] {
  const objects = new Set<string>()

  function visit(items: SequenceStep[]) {
    items.forEach((step) => {
      step.objetos_bd?.forEach((item) => objects.add(item))
      if (step.pasos) {
        visit(step.pasos)
      }
      step.ramas?.forEach((branch) => visit(branch.pasos ?? []))
    })
  }

  visit(steps)
  return Array.from(objects).sort()
}

function wrapText(value: string, maxChars: number): string[] {
  const words = value.replace(/\s+/g, ' ').trim().split(' ')
  const lines: string[] = []
  let current = ''

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxChars) {
      current = candidate
      return
    }
    if (current) {
      lines.push(current)
    }
    current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}...` : word
  })

  if (current) {
    lines.push(current)
  }

  return lines.length > 0 ? lines : ['']
}

function participantTypeLabel(type: ParticipantKind): string {
  if (type === 'actor') {
    return 'actor'
  }
  if (type === 'boundary') {
    return 'interfaz'
  }
  if (type === 'control') {
    return 'control'
  }
  if (type === 'database') {
    return 'base de datos'
  }
  if (type === 'external_system') {
    return 'externo'
  }
  return type
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export default App
