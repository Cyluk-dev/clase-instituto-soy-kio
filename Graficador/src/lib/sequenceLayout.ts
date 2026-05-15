import type {
  DiagramLayout,
  GroupLayout,
  MessageLayout,
  Participant,
  SequenceBranch,
  SequenceDiagram,
  SequenceStep,
} from '../types/sequence'
import { collectDatabaseObjects, collectUseCases, countMessages, isMessageStep } from './diagramStats'
import { clamp, wrapText } from './text'

export const HEADER_HEIGHT = 126
export const PARTICIPANT_ICON_Y = 36

const FIRST_MESSAGE_Y = 164
const LANE_GAP = 260
const SIDE_PADDING = 104
const GROUP_BOTTOM_PADDING = 18
const MIN_DIAGRAM_WIDTH = 1040

export function createDiagramLayout(
  diagram: SequenceDiagram,
  globalParticipants: Participant[],
  showDb: boolean,
): DiagramLayout {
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
        addGroup(step, depth)
      }
    })
  }

  function addGroup(step: SequenceStep, depth: number) {
    const startY = cursor
    const branches = getBranchesForStep(step)
    const branchLayouts: GroupLayout['branches'] = []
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
        useCases: collectUseCases(branch.pasos ?? []),
        messageCount: countMessages(branch.pasos ?? []),
      })
    })

    cursor += GROUP_BOTTOM_PADDING
    const groupSteps = branches.flatMap((branch) => branch.pasos ?? [])
    groups.push({
      id: step.id ?? `group-${groups.length}`,
      type: step.tipo,
      title: getBlockTitle(step),
      y: startY,
      height: cursor - startY,
      depth,
      branches: branchLayouts,
      useCases: collectUseCases([step]),
      databaseObjects: collectDatabaseObjects(groupSteps),
      messageCount: countMessages(groupSteps),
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

function getBranchesForStep(step: SequenceStep): SequenceBranch[] {
  if (step.tipo === 'opt') {
    return [{ condicion: step.condicion ?? step.nombre ?? 'Opcional', pasos: step.pasos ?? [] }]
  }

  return step.ramas ?? []
}

function getBlockTitle(step: SequenceStep) {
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
