import type { ParticipantKind, ParticipantLayout } from '../../../types/sequence'
import { PARTICIPANT_ICON_Y } from '../../../lib/sequenceLayout'
import { wrapText } from '../../../lib/text'

export function ParticipantNode({ participant }: { participant: ParticipantLayout }) {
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
