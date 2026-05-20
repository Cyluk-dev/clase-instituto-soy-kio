import { Boxes, ChevronLeft, ChevronRight, GitBranch, Info, MousePointer2, Package } from 'lucide-react'
import type { ClassEntity, ClassRelation, ClassRoot } from '../../types/classDiagram'

type ClassSidebarProps = {
  data: ClassRoot | null
  selectedClass: ClassEntity | null
  relatedClassNames: string[]
  directRelations: ClassRelation[]
  status: string
  zoom: number
  open: boolean
  onClassChange: (className: string) => void
  onZoomChange: (zoom: number) => void
  onToggle: () => void
}

export function ClassSidebar({
  data,
  selectedClass,
  relatedClassNames,
  directRelations,
  status,
  zoom,
  open,
  onClassChange,
  onZoomChange,
  onToggle,
}: ClassSidebarProps) {
  return (
    <aside className={`sidebar-drawer${open ? ' is-open' : ' is-closed'}`} aria-label="Controles del diagrama de clases">
      <button className="sidebar-toggle" type="button" onClick={onToggle} aria-label={open ? 'Ocultar menu lateral' : 'Mostrar menu lateral'}>
        {open ? <ChevronLeft size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
      </button>

      <div className="sidebar">
        <section className="panel">
          <PanelTitle icon={<Boxes size={17} />} title="Clases" />
          <label className="field">
            <span>Entidad</span>
            <select value={selectedClass?.nombre ?? ''} onChange={(event) => onClassChange(event.target.value)} disabled={!data}>
              <option value="">Sin seleccion</option>
              {(data?.clases ?? []).map((classItem) => (
                <option key={classItem.id} value={classItem.nombre}>
                  {classItem.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Zoom {Math.round(zoom * 100)}%</span>
            <input
              type="range"
              min="0.28"
              max="1.35"
              step="0.05"
              value={zoom}
              onChange={(event) => onZoomChange(Number(event.target.value))}
            />
          </label>
        </section>

        <section className="panel">
          <PanelTitle icon={<Info size={17} />} title="Detalle" />
          <dl className="detail-list">
            <div>
              <dt>Nombre</dt>
              <dd>{selectedClass?.nombre ?? '-'}</dd>
            </div>
            <div>
              <dt>Tipo</dt>
              <dd>{selectedClass?.tipo ?? '-'}</dd>
            </div>
            <div>
              <dt>Atributos</dt>
              <dd>{selectedClass?.atributos?.length ?? '-'}</dd>
            </div>
            <div>
              <dt>Metodos</dt>
              <dd>{selectedClass?.metodos?.length ?? '-'}</dd>
            </div>
          </dl>
          {selectedClass?.responsabilidad && <p className="class-responsibility">{selectedClass.responsabilidad}</p>}
        </section>

        <section className="panel">
          <PanelTitle icon={<GitBranch size={17} />} title="Relaciones" />
          <div className="class-relation-list">
            {directRelations.map((relation) => (
              <div className="class-relation-item" key={relation.id}>
                <span className={`class-relation-chip relation-${relation.tipo}`}>{relation.tipo}</span>
                <strong>
                  {relation.origen} {'->'} {relation.destino}
                </strong>
                {relation.descripcion && <small>{relation.descripcion}</small>}
              </div>
            ))}
            {directRelations.length === 0 && <p className="muted">Sin relaciones directas.</p>}
          </div>
        </section>

        <section className="panel">
          <PanelTitle icon={<MousePointer2 size={17} />} title="Conectadas" />
          <div className="chip-list">
            {relatedClassNames.map((className) => (
              <button className="class-chip-button" key={className} type="button" onClick={() => onClassChange(className)}>
                {className}
              </button>
            ))}
            {relatedClassNames.length === 0 && <p className="muted">Selecciona una clase para ver conexiones.</p>}
          </div>
        </section>

        <section className="panel">
          <PanelTitle icon={<Package size={17} />} title="Resumen" />
          <dl className="detail-list">
            <div>
              <dt>Clases</dt>
              <dd>{data?.clases.length ?? '-'}</dd>
            </div>
            <div>
              <dt>Relaciones</dt>
              <dd>{data?.relaciones?.length ?? '-'}</dd>
            </div>
            <div>
              <dt>Paquetes</dt>
              <dd>{data?.paquetes?.length ?? '-'}</dd>
            </div>
          </dl>
        </section>

        <section className="panel">
          <PanelTitle icon={<Info size={17} />} title="Estado" />
          <p className="status-text">{status}</p>
        </section>
      </div>
    </aside>
  )
}

function PanelTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h2 className="panel-title">
      {icon}
      {title}
    </h2>
  )
}
