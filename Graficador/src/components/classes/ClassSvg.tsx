import type { PointerEvent } from 'react'
import type { ClassBoxLayout, ClassDiagramLayout, ClassRelationLayout } from '../../types/classDiagram'

type ClassSvgProps = {
  layout: ClassDiagramLayout
  zoom: number
  pan: {
    x: number
    y: number
  }
  selectedClassName: string
  relatedClassNames: string[]
  highlightedRelationIds: string[]
  onClassPointerDown: (className: string, event: PointerEvent<SVGGElement>) => void
  onClassSelect: (className: string) => void
}

export function ClassSvg({
  layout,
  zoom,
  pan,
  selectedClassName,
  relatedClassNames,
  highlightedRelationIds,
  onClassPointerDown,
  onClassSelect,
}: ClassSvgProps) {
  const related = new Set(relatedClassNames)
  const highlightedRelations = new Set(highlightedRelationIds)
  const hasSelection = Boolean(selectedClassName)

  return (
    <div
      className="diagram-scale"
      style={{
        width: `${layout.width}px`,
        height: `${layout.height}px`,
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
      }}
    >
      <svg
        className="class-svg"
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label="Diagrama de clases UML"
      >
        <ClassDefs />
        <rect className="class-svg-bg" width={layout.width} height={layout.height} rx="22" />

        {layout.layers.map((layer) => (
          <g className="class-layer" key={layer.name}>
            <rect x={layer.x} y={layer.y} width={layer.width} height={layer.height} rx="18" />
            <text x={layer.x + 18} y={layer.y + 26}>
              {layer.name}
            </text>
          </g>
        ))}

        {layout.relations.map((relation) => (
          <ClassRelationPath
            key={relation.relation.id}
            relationLayout={relation}
            highlighted={highlightedRelations.has(relation.relation.id)}
            muted={hasSelection && !highlightedRelations.has(relation.relation.id)}
          />
        ))}

        {layout.boxes.map((box) => {
          const selected = box.classItem.nombre === selectedClassName
          const connected = related.has(box.classItem.nombre)

          return (
            <ClassBox
              key={box.classItem.id}
              box={box}
              selected={selected}
              connected={connected}
              muted={hasSelection && !selected && !connected}
              onPointerDown={onClassPointerDown}
              onSelect={onClassSelect}
            />
          )
        })}
      </svg>
    </div>
  )
}

function ClassRelationPath({
  relationLayout,
  highlighted,
  muted,
}: {
  relationLayout: ClassRelationLayout
  highlighted: boolean
  muted: boolean
}) {
  const relation = relationLayout.relation
  const markerStart = relation.tipo === 'composicion' ? 'url(#class-diamond-filled)' : relation.tipo === 'agregacion' ? 'url(#class-diamond-open)' : undefined
  const markerEnd =
    relation.tipo === 'herencia'
      ? 'url(#class-triangle-open)'
      : relation.tipo === 'dependencia' || relation.tipo === 'realizacion'
        ? 'url(#class-arrow-open)'
        : undefined

  return (
    <g className={`class-relation relation-${relation.tipo}${highlighted ? ' is-highlighted' : ''}${muted ? ' is-muted' : ''}`}>
      <path className="class-relation-hit" d={relationLayout.path} />
      <path
        className="class-relation-line"
        d={relationLayout.path}
        markerStart={markerStart}
        markerEnd={markerEnd}
      />
      {highlighted && (
        <>
          <text className="class-relation-label" x={relationLayout.labelX} y={relationLayout.labelY} textAnchor="middle">
            {relation.tipo}
          </text>
          {relationLayout.sourceLabel && (
            <text className="class-multiplicity" x={relationLayout.sourceLabel.x} y={relationLayout.sourceLabel.y} textAnchor="middle">
              {relationLayout.sourceLabel.text}
            </text>
          )}
          {relationLayout.targetLabel && (
            <text className="class-multiplicity" x={relationLayout.targetLabel.x} y={relationLayout.targetLabel.y} textAnchor="middle">
              {relationLayout.targetLabel.text}
            </text>
          )}
        </>
      )}
    </g>
  )
}

function ClassBox({
  box,
  selected,
  connected,
  muted,
  onPointerDown,
  onSelect,
}: {
  box: ClassBoxLayout
  selected: boolean
  connected: boolean
  muted: boolean
  onPointerDown: (className: string, event: PointerEvent<SVGGElement>) => void
  onSelect: (className: string) => void
}) {
  const className = `class-box${selected ? ' is-selected' : ''}${connected ? ' is-connected' : ''}${muted ? ' is-muted' : ''}`

  return (
    <g
      className={className}
      role="button"
      tabIndex={0}
      aria-label={`Seleccionar clase ${box.classItem.nombre}`}
      transform={`translate(${box.x}, ${box.y})`}
      onPointerDown={(event) => onPointerDown(box.classItem.nombre, event)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(selected ? '' : box.classItem.nombre)
        }
      }}
    >
      <rect className="class-card" width={box.width} height={box.height} rx="10" />
      <rect className="class-card-head" width={box.width} height="58" rx="10" />
      <path className="class-head-bottom" d={`M 0 58 H ${box.width}`} />
      {box.classItem.estereotipo && (
        <text className="class-stereotype" x={box.width / 2} y="18" textAnchor="middle">
          {box.classItem.estereotipo}
        </text>
      )}
      <text className="class-name" x={box.width / 2} y={box.classItem.estereotipo ? 40 : 34} textAnchor="middle">
        {box.classItem.nombre}
      </text>
      {box.packageName && (
        <text className="class-package" x={box.width / 2} y="53" textAnchor="middle">
          {box.packageName}
        </text>
      )}

      <ClassSection lines={box.attributeLines} y={74} />
      <path className="class-section-rule" d={`M 0 ${getMethodStartY(box)} H ${box.width}`} />
      <ClassSection lines={box.methodLines} y={getMethodStartY(box) + 18} />
    </g>
  )
}

function ClassSection({ lines, y }: { lines: ClassBoxLayout['attributeLines']; y: number }) {
  const positionedLines = lines.map((item, index) => ({
    item,
    y:
      y +
      lines
        .slice(0, index)
        .reduce((height, current) => height + current.lines.length * 15 + 4, 0),
  }))

  return (
    <g>
      {positionedLines.map(({ item, y: lineY }) => (
        <text className={`class-member${item.muted ? ' is-muted' : ''}`} key={item.id} x="16" y={lineY}>
          {item.lines.map((line, index) => (
            <tspan key={`${item.id}-${index}`} x="16" dy={index === 0 ? 0 : 15}>
              {line}
            </tspan>
          ))}
        </text>
      ))}
    </g>
  )
}

function getMethodStartY(box: ClassBoxLayout) {
  const attributeHeight = box.attributeLines.reduce((height, item) => height + item.lines.length * 15 + 4, 0)

  return 74 + attributeHeight + 10
}

function ClassDefs() {
  return (
    <defs>
      <marker id="class-arrow-open" markerWidth="14" markerHeight="12" refX="12" refY="6" orient="auto">
        <path d="M 1 1 L 12 6 L 1 11" fill="none" stroke="#31576a" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </marker>
      <marker id="class-triangle-open" markerWidth="16" markerHeight="14" refX="14" refY="7" orient="auto">
        <path d="M 1 1 L 14 7 L 1 13 Z" fill="#ffffff" stroke="#31576a" strokeWidth="1.5" strokeLinejoin="round" />
      </marker>
      <marker id="class-diamond-filled" markerWidth="18" markerHeight="14" refX="2" refY="7" orient="auto">
        <path d="M 2 7 L 8 1 L 16 7 L 8 13 Z" fill="#31576a" stroke="#31576a" strokeWidth="1.3" strokeLinejoin="round" />
      </marker>
      <marker id="class-diamond-open" markerWidth="18" markerHeight="14" refX="2" refY="7" orient="auto">
        <path d="M 2 7 L 8 1 L 16 7 L 8 13 Z" fill="#ffffff" stroke="#31576a" strokeWidth="1.3" strokeLinejoin="round" />
      </marker>
      <filter id="class-glow" x="-22%" y="-22%" width="144%" height="144%">
        <feDropShadow dx="0" dy="0" stdDeviation="7" floodColor="#23add7" floodOpacity="0.42" />
      </filter>
      <filter id="class-card-shadow" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#1e5873" floodOpacity="0.13" />
      </filter>
    </defs>
  )
}
