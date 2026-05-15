import { ChevronLeft, ChevronRight, Database, GitBranch, Info, Layers3, MousePointer2, ScanSearch } from 'lucide-react'
import type { GroupLayout, SequenceDiagram, SequenceRoot } from '../../types/sequence'
import type { DiagramStats } from '../../types/sequence'

type SidebarProps = {
  data: SequenceRoot | null
  selectedDiagram: SequenceDiagram | null
  stats: DiagramStats | null
  status: string
  showDb: boolean
  zoom: number
  open: boolean
  selectedGroup: GroupLayout | null
  onDiagramChange: (id: string) => void
  onShowDbChange: (show: boolean) => void
  onZoomChange: (zoom: number) => void
  onToggle: () => void
  onClearGroup: () => void
}

export function Sidebar({
  data,
  selectedDiagram,
  stats,
  status,
  showDb,
  zoom,
  open,
  selectedGroup,
  onDiagramChange,
  onShowDbChange,
  onZoomChange,
  onToggle,
  onClearGroup,
}: SidebarProps) {
  return (
    <aside className={`sidebar-drawer${open ? ' is-open' : ' is-closed'}`} aria-label="Controles del graficador">
      <button className="sidebar-toggle" type="button" onClick={onToggle} aria-label={open ? 'Ocultar menu lateral' : 'Mostrar menu lateral'}>
        {open ? <ChevronLeft size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
      </button>

      <div className="sidebar">
        <section className="panel">
          <PanelTitle icon={<Layers3 size={17} />} title="Selector" />
          <label className="field">
            <span>Diagrama</span>
            <select value={selectedDiagram?.id ?? ''} onChange={(event) => onDiagramChange(event.target.value)} disabled={!data}>
              {(data?.diagramas ?? []).map((diagram) => (
                <option key={diagram.id} value={diagram.id}>
                  {diagram.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="check-control">
            <input type="checkbox" checked={showDb} onChange={(event) => onShowDbChange(event.target.checked)} />
            Mostrar tablas y vistas
          </label>

          <label className="field">
            <span>Zoom {Math.round(zoom * 100)}%</span>
            <input
              type="range"
              min="0.35"
              max="1.6"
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
              <dd>{selectedDiagram?.nombre ?? '-'}</dd>
            </div>
            <div>
              <dt>CUS</dt>
              <dd>{selectedDiagram?.casos_de_uso?.join(', ') ?? '-'}</dd>
            </div>
            <div>
              <dt>Mensajes</dt>
              <dd>{stats?.messages ?? '-'}</dd>
            </div>
            <div>
              <dt>Bloques</dt>
              <dd>{stats?.blocks ?? '-'}</dd>
            </div>
          </dl>
        </section>

        <section className="panel">
          <PanelTitle icon={<MousePointer2 size={17} />} title="Inspector" />
          <GroupInspector selectedGroup={selectedGroup} onClearGroup={onClearGroup} />
        </section>

        <section className="panel">
          <PanelTitle icon={<Database size={17} />} title="Base de datos" />
          <div className="chip-list">
            {(stats?.databaseObjects ?? []).slice(0, 28).map((item) => (
              <span className="chip" key={item}>
                {item}
              </span>
            ))}
            {(stats?.databaseObjects.length ?? 0) === 0 && <p className="muted">Sin objetos asociados.</p>}
          </div>
        </section>

        <section className="panel">
          <PanelTitle icon={<ScanSearch size={17} />} title="Estado" />
          <p className="status-text">{status}</p>
        </section>
      </div>
    </aside>
  )
}

function GroupInspector({
  selectedGroup,
  onClearGroup,
}: {
  selectedGroup: GroupLayout | null
  onClearGroup: () => void
}) {
  if (!selectedGroup) {
    return (
      <p className="muted inspector-hint">
        Presiona un bloque <strong>ALT</strong>, <strong>PAR</strong> u <strong>OPT</strong> dentro del diagrama para ver sus casos de uso.
      </p>
    )
  }

  return (
    <div className="inspector-card">
      <div className="inspector-card-head">
        <span className={`block-pill block-pill-${selectedGroup.type}`}>{selectedGroup.type.toUpperCase()}</span>
        <button type="button" onClick={onClearGroup}>
          limpiar
        </button>
      </div>
      <h3>{selectedGroup.title}</h3>
      <dl className="detail-list compact">
        <div>
          <dt>CUS</dt>
          <dd>{selectedGroup.useCases.length ? selectedGroup.useCases.join(', ') : 'Sin CUS directo'}</dd>
        </div>
        <div>
          <dt>Mensajes</dt>
          <dd>{selectedGroup.messageCount}</dd>
        </div>
        <div>
          <dt>Ramas</dt>
          <dd>{selectedGroup.branches.length}</dd>
        </div>
      </dl>

      <div className="branch-summary">
        {selectedGroup.branches.map((branch) => (
          <div key={`${selectedGroup.id}-${branch.label}`} className="branch-summary-item">
            <GitBranch size={14} aria-hidden="true" />
            <span>{branch.label}</span>
            <small>{branch.useCases.length ? branch.useCases.join(', ') : `${branch.messageCount} mensaje(s)`}</small>
          </div>
        ))}
      </div>

      {selectedGroup.databaseObjects.length > 0 && (
        <div className="mini-chip-list">
          {selectedGroup.databaseObjects.slice(0, 8).map((item) => (
            <span className="chip" key={item}>
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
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
