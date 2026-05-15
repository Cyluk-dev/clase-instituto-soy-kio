import type { KeyboardEvent } from 'react'
import type { GroupLayout } from '../../../types/sequence'

type GroupBoxProps = {
  group: GroupLayout
  left: number
  width: number
  selected: boolean
  onSelect: (group: GroupLayout) => void
}

export function GroupBox({ group, left, width, selected, onSelect }: GroupBoxProps) {
  const inset = group.depth * 16
  const x = left + inset
  const boxWidth = width - inset * 2
  const title = `${group.type.toUpperCase()} ${group.title}`

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(group)
    }
  }

  return (
    <g
      className={`group-box group-${group.type}${selected ? ' is-selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`Ver detalle del bloque ${title}`}
      onClick={() => onSelect(group)}
      onKeyDown={handleKeyDown}
    >
      <rect x={x} y={group.y} width={boxWidth} height={group.height} rx="14" />
      <path d={`M ${x} ${group.y + 32} H ${x + boxWidth}`} />
      <text x={x + 16} y={group.y + 22}>
        {title}
      </text>
      {group.branches.map((branch, index) => (
        <g key={`${group.id}-branch-${index}`}>
          {index > 0 && <line x1={x} x2={x + boxWidth} y1={branch.y - 10} y2={branch.y - 10} />}
          <rect
            className="branch-label-bg"
            x={x + 12}
            y={branch.y - 2}
            width={Math.min(470, branch.label.length * 7 + 34)}
            height="24"
            rx="12"
          />
          <text className="branch-label" x={x + 26} y={branch.y + 15}>
            {branch.label}
          </text>
        </g>
      ))}
    </g>
  )
}
