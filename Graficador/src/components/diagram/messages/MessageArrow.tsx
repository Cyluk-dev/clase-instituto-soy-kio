import type { MessageLayout } from '../../../types/sequence'

export function MessageArrow({ message, number }: { message: MessageLayout; number: number }) {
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
