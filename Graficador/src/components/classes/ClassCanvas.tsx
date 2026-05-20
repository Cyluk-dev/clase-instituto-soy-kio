import { Minus, Move, Plus, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import type { PointerEvent, WheelEvent } from 'react'
import type { ClassDiagramLayout, ClassRoot } from '../../types/classDiagram'
import type { ClassPositionOffsets } from '../../lib/classLayout'
import { ClassSvg } from './ClassSvg'

type DragState =
  | {
      type: 'pan'
      pointerId: number
      x: number
      y: number
      panX: number
      panY: number
    }
  | {
      type: 'class'
      pointerId: number
      className: string
      x: number
      y: number
      offsetX: number
      offsetY: number
      moved: boolean
      wasSelected: boolean
    }
  | null

type ClassCanvasProps = {
  data: ClassRoot | null
  layout: ClassDiagramLayout | null
  zoom: number
  onZoomChange: (zoom: number) => void
  selectedClassName: string
  relatedClassNames: string[]
  highlightedRelationIds: string[]
  classOffsets: ClassPositionOffsets
  onClassSelect: (className: string) => void
  onClassMove: (className: string, x: number, y: number) => void
}

export function ClassCanvas({
  data,
  layout,
  zoom,
  onZoomChange,
  selectedClassName,
  relatedClassNames,
  highlightedRelationIds,
  classOffsets,
  onClassSelect,
  onClassMove,
}: ClassCanvasProps) {
  const [pan, setPan] = useState({ x: 72, y: 54 })
  const [draggingMode, setDraggingMode] = useState<'pan' | 'class' | ''>('')
  const dragState = useRef<DragState>(null)
  const boardRef = useRef<HTMLDivElement>(null)

  function clampZoom(value: number) {
    return Math.min(Math.max(value, 0.28), 1.35)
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
    setPan((current) => ({
      x: current.x - event.deltaX,
      y: current.y - event.deltaY,
    }))
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 1 || (event.target as HTMLElement).closest?.('button')) {
      return
    }

    event.preventDefault()
    setDraggingMode('pan')
    dragState.current = {
      type: 'pan',
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handleClassPointerDown(className: string, event: PointerEvent<SVGGElement>) {
    if (event.button !== 0) {
      return
    }

    event.preventDefault()
    event.stopPropagation()

    const offset = classOffsets[className] ?? { x: 0, y: 0 }
    const wasSelected = selectedClassName === className

    if (!wasSelected) {
      onClassSelect(className)
    }

    setDraggingMode('class')
    dragState.current = {
      type: 'class',
      pointerId: event.pointerId,
      className,
      x: event.clientX,
      y: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
      moved: false,
      wasSelected,
    }

    boardRef.current?.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragState.current
    if (!drag || event.pointerId !== drag.pointerId) {
      return
    }

    if (drag.type === 'pan') {
      setPan({
        x: drag.panX + event.clientX - drag.x,
        y: drag.panY + event.clientY - drag.y,
      })
      return
    }

    const dx = (event.clientX - drag.x) / zoom
    const dy = (event.clientY - drag.y) / zoom
    drag.moved = drag.moved || Math.abs(event.clientX - drag.x) > 3 || Math.abs(event.clientY - drag.y) > 3
    onClassMove(drag.className, drag.offsetX + dx, drag.offsetY + dy)
  }

  function stopDragging(event: PointerEvent<HTMLDivElement>) {
    const drag = dragState.current

    if (drag?.type === 'class' && event.pointerId === drag.pointerId && !drag.moved && drag.wasSelected) {
      onClassSelect('')
    }

    if (drag?.pointerId === event.pointerId) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // Pointer capture may already be released by the browser.
      }
      dragState.current = null
      setDraggingMode('')
    }
  }

  function resetView() {
    setPan({ x: 72, y: 54 })
    onZoomChange(0.64)
  }

  return (
    <section className="canvas-shell" aria-label="Pizarra del diagrama de clases">
      <div
        ref={boardRef}
        className={`board-viewport${draggingMode === 'pan' ? ' is-dragging' : ''}${draggingMode === 'class' ? ' is-moving-class' : ''}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onAuxClick={(event) => event.preventDefault()}
      >
        <div className="board-watermark">
          <strong>{data?.nombre ?? 'Diagrama de clases'}</strong>
          <span>{data?.descripcion ?? 'Selecciona una clase para iluminar sus relaciones directas.'}</span>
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
          Click izquierdo: seleccionar o mover entidad. Boton central: mover pizarra.
        </div>

        {layout ? (
          <ClassSvg
            layout={layout}
            zoom={zoom}
            pan={pan}
            selectedClassName={selectedClassName}
            relatedClassNames={relatedClassNames}
            highlightedRelationIds={highlightedRelationIds}
            onClassPointerDown={handleClassPointerDown}
            onClassSelect={onClassSelect}
          />
        ) : (
          <div className="empty-state">No hay diagrama de clases listo para graficar.</div>
        )}
      </div>
    </section>
  )
}
