import type {
  ClassBoxLayout,
  ClassDiagramLayout,
  ClassEntity,
  ClassLayerSuggestion,
  ClassLineLayout,
  ClassRelation,
  ClassRoot,
} from '../types/classDiagram'
import { wrapText } from './text'

export type ClassPositionOffsets = Record<string, { x: number; y: number }>

const SIDE_PADDING = 86
const TOP_PADDING = 120
const BOTTOM_PADDING = 90
const COLUMN_WIDTH = 378
const BOX_WIDTH = 318
const BOX_GAP = 34
const TITLE_HEIGHT = 40
const HEADER_HEIGHT = 58
const SECTION_PADDING = 14
const LINE_HEIGHT = 15
const LINE_GAP = 4
const MAX_TEXT_CHARS = 38

export function createClassDiagramLayout(root: ClassRoot, offsets: ClassPositionOffsets = {}): ClassDiagramLayout {
  const packageById = new Map((root.paquetes ?? []).map((item) => [item.id, item.nombre]))
  const classByName = new Map(root.clases.map((item) => [item.nombre, item]))
  const layers = resolveLayers(root)
  const boxes: ClassBoxLayout[] = []
  const layerLayouts: ClassDiagramLayout['layers'] = []
  let maxColumnHeight = 0

  layers.forEach((layer, layerIndex) => {
    const x = SIDE_PADDING + layerIndex * COLUMN_WIDTH
    let y = TOP_PADDING + TITLE_HEIGHT

    layer.clases?.forEach((className) => {
      const classItem = classByName.get(className)
      if (!classItem) {
        return
      }

      const attributeLines = buildAttributeLines(classItem)
      const methodLines = buildMethodLines(classItem)
      const height = getBoxHeight(attributeLines, methodLines, classItem.estereotipo)
      const offset = offsets[classItem.nombre] ?? { x: 0, y: 0 }

      boxes.push({
        classItem,
        x: x + offset.x,
        y: y + offset.y,
        width: BOX_WIDTH,
        height,
        layerName: layer.nombre,
        packageName: classItem.paquete ? packageById.get(classItem.paquete) : undefined,
        attributeLines,
        methodLines,
      })

      y += height + BOX_GAP
    })

    const columnHeight = y - TOP_PADDING
    maxColumnHeight = Math.max(maxColumnHeight, columnHeight)
    layerLayouts.push({
      name: layer.nombre,
      x: x - 20,
      y: TOP_PADDING,
      width: BOX_WIDTH + 40,
      height: Math.max(220, columnHeight + 8),
    })
  })

  const boxByName = new Map(boxes.map((box) => [box.classItem.nombre, box]))
  const relations = (root.relaciones ?? [])
    .filter((relation) => boxByName.has(relation.origen) && boxByName.has(relation.destino))
    .map((relation, index) => buildRelationLayout(relation, boxByName, index))
  const bounds = getBoxesBounds(boxes)
  const baseWidth = Math.max(1040, SIDE_PADDING * 2 + Math.max(layers.length, 1) * COLUMN_WIDTH - (COLUMN_WIDTH - BOX_WIDTH))
  const baseHeight = Math.max(720, TOP_PADDING + maxColumnHeight + BOTTOM_PADDING)

  return {
    boxes,
    relations,
    layers: layerLayouts,
    width: Math.max(baseWidth, bounds.maxX + SIDE_PADDING),
    height: Math.max(baseHeight, bounds.maxY + BOTTOM_PADDING),
  }
}

export function getDirectClassNames(root: ClassRoot, className: string): string[] {
  const names = new Set<string>()

  ;(root.relaciones ?? []).forEach((relation) => {
    if (relation.origen === className) {
      names.add(relation.destino)
    }
    if (relation.destino === className) {
      names.add(relation.origen)
    }
  })

  return Array.from(names).sort()
}

export function getDirectRelations(root: ClassRoot, className: string): ClassRelation[] {
  return (root.relaciones ?? []).filter((relation) => relation.origen === className || relation.destino === className)
}

function resolveLayers(root: ClassRoot): ClassLayerSuggestion[] {
  const usedClassNames = new Set<string>()
  const suggestedLayers = (root.layout_sugerido?.capas ?? [])
    .map((layer) => ({
      nombre: layer.nombre,
      clases: (layer.clases ?? []).filter((className) => {
        const exists = root.clases.some((classItem) => classItem.nombre === className)
        if (exists) {
          usedClassNames.add(className)
        }
        return exists
      }),
    }))
    .filter((layer) => layer.clases.length > 0)

  const remaining = root.clases.filter((classItem) => !usedClassNames.has(classItem.nombre)).map((classItem) => classItem.nombre)

  if (suggestedLayers.length === 0) {
    return [{ nombre: 'Clases', clases: root.clases.map((classItem) => classItem.nombre) }]
  }

  if (remaining.length > 0) {
    suggestedLayers.push({ nombre: 'Otras clases', clases: remaining })
  }

  return suggestedLayers
}

function buildAttributeLines(classItem: ClassEntity): ClassLineLayout[] {
  const attributes = classItem.atributos ?? []

  if (attributes.length === 0) {
    return [{ id: `${classItem.id}-no-attributes`, lines: ['sin atributos'], muted: true }]
  }

  return attributes.map((attribute) => ({
    id: `${classItem.id}-attr-${attribute.nombre}`,
    lines: wrapText(`${attribute.visibilidad ?? ''} ${attribute.nombre}: ${attribute.tipo ?? 'Any'}`.trim(), MAX_TEXT_CHARS),
  }))
}

function buildMethodLines(classItem: ClassEntity): ClassLineLayout[] {
  const methods = classItem.metodos ?? []

  if (methods.length === 0) {
    return [{ id: `${classItem.id}-no-methods`, lines: ['sin metodos'], muted: true }]
  }

  return methods.map((method) => {
    const params = method.parametros?.length ? '...' : ''
    const signature = `${method.visibilidad ?? ''} ${method.nombre}(${params}): ${method.retorno ?? 'void'}`.trim()

    return {
      id: `${classItem.id}-method-${method.nombre}`,
      lines: wrapText(signature, MAX_TEXT_CHARS),
    }
  })
}

function getBoxHeight(attributeLines: ClassLineLayout[], methodLines: ClassLineLayout[], stereotype?: string) {
  const stereotypeHeight = stereotype ? 16 : 0
  const attributeHeight = getSectionHeight(attributeLines)
  const methodHeight = getSectionHeight(methodLines)

  return HEADER_HEIGHT + stereotypeHeight + attributeHeight + methodHeight + SECTION_PADDING * 2
}

function getSectionHeight(lines: ClassLineLayout[]) {
  return lines.reduce((height, item) => height + item.lines.length * LINE_HEIGHT + LINE_GAP, 0)
}

function buildRelationLayout(relation: ClassRelation, boxByName: Map<string, ClassBoxLayout>, index: number) {
  const source = boxByName.get(relation.origen)!
  const target = boxByName.get(relation.destino)!
  const sourceCenter = getCenter(source)
  const targetCenter = getCenter(target)
  const targetIsRight = targetCenter.x >= sourceCenter.x
  const verticalDistance = Math.abs(targetCenter.y - sourceCenter.y)
  const horizontalDistance = Math.abs(targetCenter.x - sourceCenter.x)

  if (horizontalDistance > BOX_WIDTH * 0.65) {
    const start = {
      x: targetIsRight ? source.x + source.width : source.x,
      y: sourceCenter.y,
    }
    const end = {
      x: targetIsRight ? target.x : target.x + target.width,
      y: targetCenter.y,
    }
    const curve = Math.max(80, Math.abs(end.x - start.x) * 0.48)
    const path = `M ${start.x} ${start.y} C ${start.x + (targetIsRight ? curve : -curve)} ${start.y}, ${end.x + (targetIsRight ? -curve : curve)} ${end.y}, ${end.x} ${end.y}`

    return {
      relation,
      path,
      labelX: (start.x + end.x) / 2,
      labelY: (start.y + end.y) / 2 - 8,
      sourceLabel: buildMultiplicityLabel(relation.multiplicidad_origen, start.x + (targetIsRight ? 18 : -18), start.y - 8),
      targetLabel: buildMultiplicityLabel(relation.multiplicidad_destino, end.x + (targetIsRight ? -18 : 18), end.y - 8),
    }
  }

  const sameColumnOffset = 54 + (index % 5) * 18 + Math.min(120, verticalDistance * 0.04)
  const side = sourceCenter.y <= targetCenter.y ? 1 : -1
  const start = {
    x: source.x + source.width,
    y: sourceCenter.y,
  }
  const end = {
    x: target.x + target.width,
    y: targetCenter.y,
  }
  const elbowX = Math.max(start.x, end.x) + sameColumnOffset
  const path = `M ${start.x} ${start.y} C ${elbowX} ${start.y}, ${elbowX} ${end.y}, ${end.x} ${end.y}`

  return {
    relation,
    path,
    labelX: elbowX,
    labelY: (start.y + end.y) / 2 - side * 10,
    sourceLabel: buildMultiplicityLabel(relation.multiplicidad_origen, start.x + 18, start.y - 8),
    targetLabel: buildMultiplicityLabel(relation.multiplicidad_destino, end.x + 18, end.y - 8),
  }
}

function buildMultiplicityLabel(text: string | undefined, x: number, y: number) {
  if (!text) {
    return undefined
  }

  return { x, y, text }
}

function getCenter(box: ClassBoxLayout) {
  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  }
}

function getBoxesBounds(boxes: ClassBoxLayout[]) {
  return boxes.reduce(
    (bounds, box) => ({
      maxX: Math.max(bounds.maxX, box.x + box.width),
      maxY: Math.max(bounds.maxY, box.y + box.height),
    }),
    { maxX: 0, maxY: 0 },
  )
}
