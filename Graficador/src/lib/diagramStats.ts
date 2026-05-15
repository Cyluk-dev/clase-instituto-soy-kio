import type { DiagramStats, SequenceDiagram, SequenceStep } from '../types/sequence'

export function getDiagramStats(diagram: SequenceDiagram): DiagramStats {
  const pasos = diagram.pasos ?? []

  return {
    messages: countMessages(pasos),
    blocks: countBlocks(pasos),
    databaseObjects: collectDatabaseObjects(pasos),
  }
}

export function countMessages(steps: SequenceStep[]): number {
  return steps.reduce((total, step) => {
    if (isMessageStep(step)) {
      return total + 1
    }

    return total + countMessages(getNestedSteps(step))
  }, 0)
}

export function countBlocks(steps: SequenceStep[]): number {
  return steps.reduce((total, step) => {
    const isBlock = step.tipo === 'alt' || step.tipo === 'par' || step.tipo === 'opt'
    return total + (isBlock ? 1 : 0) + countBlocks(getNestedSteps(step))
  }, 0)
}

export function collectDatabaseObjects(steps: SequenceStep[]): string[] {
  const objects = new Set<string>()

  visitSteps(steps, (step) => {
    step.objetos_bd?.forEach((item) => objects.add(item))
  })

  return Array.from(objects).sort()
}

export function collectUseCases(steps: SequenceStep[]): string[] {
  const cases = new Set<string>()

  visitSteps(steps, (step) => {
    if (step.caso_uso) {
      cases.add(step.caso_uso)
    }
    const inferred = inferUseCaseFromId(step.id)
    if (inferred) {
      cases.add(inferred)
    }
  })

  return Array.from(cases).sort()
}

export function isMessageStep(step: SequenceStep) {
  return step.tipo === 'mensaje' || step.tipo === 'respuesta' || step.tipo === 'auto'
}

export function getNestedSteps(step: SequenceStep): SequenceStep[] {
  return (step.pasos ?? []).concat((step.ramas ?? []).flatMap((branch) => branch.pasos ?? []))
}

function visitSteps(steps: SequenceStep[], visit: (step: SequenceStep) => void) {
  steps.forEach((step) => {
    visit(step)
    visitSteps(getNestedSteps(step), visit)
  })
}

function inferUseCaseFromId(id?: string) {
  return id?.match(/^(CUS\d+(?:-\d+)*)/)?.[1]
}
