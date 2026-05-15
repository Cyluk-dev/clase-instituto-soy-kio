import { Minus, Move, Plus, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import type { PointerEvent, WheelEvent } from 'react'
import type { DiagramLayout, GroupLayout, SequenceDiagram, SequenceRoot } from '../../types/sequence'
import { SequenceSvg } from './SequenceSvg'

type SequenceCanvasProps = {
  data: SequenceRoot | null
  diagram: SequenceDiagram | null
  layout: DiagramLayout | null
  zoom: number
  onZoomChange: (zoom: number) => void
  selectedGroupId: string
  onGroupSelect: (group: GroupLayout) => void
}

export function SequenceCanvas({
  data,
  diagram,
  layout,
  zoom,
  onZoomChange,
  selectedGroupId,
  onGroupSelect,
}: SequenceCanvasProps) {
  const [pan, setPan] = useState({ x: 96, y: 74 })
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ pointerId: 0, x: 0, y: 0, panX: 0, panY: 0 })

  function clampZoom(value: number) {
    return Math.min(Math.max(value, 0.35), 1.6)
  }

  function zoomAt(nextZoom: number, clientX?: number, clientY?: number) {
    const clamped = clampZoom(nextZoom)

    if (clientX === undefined || clientY === undefined) {
      onZoomChange(clamped)
      return
    }

    const viewport = document.querySelector('.board-viewport')
    const rect = viewport?.getBoundingClientRect()
    if (!rect) {
      onZoomChange(clamped)
      return
    }

    const localX = clientX - rect.left
    const localY = clientY - rect.top
    const worldX = (localX - pan.x) / zoom
    const worldY = (localY - pan.y) / zoom
    setPan({
      x: localX - worldX * clamped,
      y: localY - worldY * clamped,
    })
    onZoomChange(clamped)
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault()
    const nextZoom = zoom * (event.deltaY > 0 ? 0.92 : 1.08)
    zoomAt(nextZoom, event.clientX, event.clientY)
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest?.('button')) {
      return
    }

    setDragging(true)
    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging || event.pointerId !== dragStart.current.pointerId) {
      return
    }

    setPan({
      x: dragStart.current.panX + event.clientX - dragStart.current.x,
      y: dragStart.current.panY + event.clientY - dragStart.current.y,
    })
  }

  function stopDragging() {
    setDragging(false)
  }

  function resetView() {
    setPan({ x: 96, y: 74 })
    onZoomChange(0.82)
  }

  return (
    <section className="canvas-shell" aria-label="Pizarra del diagrama">
      <div
        className={`board-viewport${dragging ? ' is-dragging' : ''}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      >
        <div className="board-watermark">
          <strong>{diagram?.nombre ?? 'Diagrama de secuencia'}</strong>
          <span>{diagram?.objetivo ?? data?.descripcion ?? 'Arrastra para moverte. Usa la rueda para acercar o alejar.'}</span>
        </div>

        <div className="board-tools" aria-label="Controles de pizarra">
          <button type="button" onClick={() => zoomAt(zoom + 0.08)} aria-label="Acercar">
            <Plus size={17} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => zoomAt(zoom - 0.08)} aria-label="Alejar">
            <Minus size={17} aria-hidden="true" />
          </button>
          <button type="button" onClick={resetView} aria-label="Recentrar diagrama">
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="board-hint">
          <Move size={15} aria-hidden="true" />
          Arrastra la pizarra. Rueda para zoom.
        </div>

        {layout ? (
          <SequenceSvg
            layout={layout}
            zoom={zoom}
            pan={pan}
            selectedGroupId={selectedGroupId}
            onGroupSelect={onGroupSelect}
          />
        ) : (
          <div className="empty-state">No hay diagrama listo para graficar.</div>
        )}
      </div>
    </section>
  )
}
