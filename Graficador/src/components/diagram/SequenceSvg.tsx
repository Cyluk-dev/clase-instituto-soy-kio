import type { DiagramLayout, GroupLayout } from '../../types/sequence'
import { GroupBox } from './blocks/GroupBox'
import { MessageArrow } from './messages/MessageArrow'
import { ActivationBar } from './messages/ActivationBar'
import { ParticipantNode } from './participants/ParticipantNode'
import { SvgDefs } from './SvgDefs'

type SequenceSvgProps = {
  layout: DiagramLayout
  zoom: number
  pan: {
    x: number
    y: number
  }
  selectedGroupId: string
  onGroupSelect: (group: GroupLayout) => void
}

export function SequenceSvg({ layout, zoom, pan, selectedGroupId, onGroupSelect }: SequenceSvgProps) {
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
        className="sequence-svg"
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label="Diagrama de secuencia UML"
      >
        <SvgDefs />
        <rect className="svg-bg" width={layout.width} height={layout.height} rx="22" />
        <rect className="header-band" x="28" y="24" width={layout.width - 56} height="96" rx="18" />

        {[...layout.groups]
          .sort((first, second) => first.depth - second.depth || first.y - second.y)
          .map((group) => (
            <GroupBox
              key={group.id}
              group={group}
              left={layout.groupLeft}
              width={layout.groupWidth}
              selected={selectedGroupId === group.id}
              onSelect={onGroupSelect}
            />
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
