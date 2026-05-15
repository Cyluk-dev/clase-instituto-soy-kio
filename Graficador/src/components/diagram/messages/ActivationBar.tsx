import type { MessageLayout } from '../../../types/sequence'

export function ActivationBar({ message }: { message: MessageLayout }) {
  if (message.response) {
    return null
  }

  const x = message.toX - 6
  const y = message.lineY - 10
  const height = Math.max(36, message.height - 14)

  return <rect className="activation" x={x} y={y} width="12" height={height} rx="3" />
}
