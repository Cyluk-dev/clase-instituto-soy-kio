import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { BookOpen, FileJson, ImageDown, Keyboard, Upload } from 'lucide-react'
import { ClassCanvas } from './components/classes/ClassCanvas'
import { ClassSidebar } from './components/classes/ClassSidebar'
import { SequenceCanvas } from './components/diagram/SequenceCanvas'
import { Sidebar } from './components/sidebar/Sidebar'
import { createClassDiagramLayout, getDirectClassNames, getDirectRelations } from './lib/classLayout'
import type { ClassPositionOffsets } from './lib/classLayout'
import { loadClassData, normalizeDiagramData } from './lib/diagramData'
import { getDiagramStats } from './lib/diagramStats'
import { createDiagramLayout } from './lib/sequenceLayout'
import { loadSequenceData } from './lib/sequenceData'
import { downloadDiagramPng, downloadJsonGuide } from './lib/downloads'
import type { ClassJsonFile, ClassRoot } from './types/classDiagram'
import type { GroupLayout, JsonFile, SequenceRoot } from './types/sequence'

type DiagramKind = 'sequence' | 'class'

function App() {
  const [activeKind, setActiveKind] = useState<DiagramKind>('sequence')
  const [sequenceData, setSequenceData] = useState<SequenceRoot | null>(null)
  const [classData, setClassData] = useState<ClassRoot | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [selectedClassName, setSelectedClassName] = useState('')
  const [classOffsets, setClassOffsets] = useState<ClassPositionOffsets>({})
  const [showDb, setShowDb] = useState(true)
  const [zoom, setZoom] = useState(0.82)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loadMenuOpen, setLoadMenuOpen] = useState(false)
  const [jsonWriterOpen, setJsonWriterOpen] = useState(false)
  const [jsonText, setJsonText] = useState('')
  const [status, setStatus] = useState('Cargando diagramas por defecto...')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    async function loadData() {
      const messages: string[] = []

      try {
        const root = await loadSequenceData()
        setSequenceData(root)
        setSelectedId(root.diagramas[0]?.id ?? '')
        messages.push('Secuencias cargadas')
      } catch (error) {
        messages.push(`Secuencias no cargadas: ${error instanceof Error ? error.message : 'error desconocido'}`)
      }

      try {
        const root = await loadClassData()
        setClassData(root)
        setClassOffsets({})
        messages.push('Clases cargadas')
      } catch (error) {
        messages.push(`Clases no cargadas: ${error instanceof Error ? error.message : 'error desconocido'}`)
      }

      setStatus(`${messages.join(' | ')}.`)
    }

    loadData()
  }, [])

  const selectedDiagram = useMemo(() => {
    if (!sequenceData) {
      return null
    }
    return sequenceData.diagramas.find((diagram) => diagram.id === selectedId) ?? sequenceData.diagramas[0] ?? null
  }, [sequenceData, selectedId])

  const layout = useMemo(() => {
    if (!sequenceData || !selectedDiagram) {
      return null
    }
    return createDiagramLayout(selectedDiagram, sequenceData.participantes, showDb)
  }, [sequenceData, selectedDiagram, showDb])

  const classLayout = useMemo(() => {
    if (!classData) {
      return null
    }

    return createClassDiagramLayout(classData, classOffsets)
  }, [classData, classOffsets])

  const stats = useMemo(() => (selectedDiagram ? getDiagramStats(selectedDiagram) : null), [selectedDiagram])

  const selectedClass = useMemo(() => {
    if (!classData || !selectedClassName) {
      return null
    }

    return classData.clases.find((classItem) => classItem.nombre === selectedClassName) ?? null
  }, [classData, selectedClassName])

  const relatedClassNames = useMemo(() => {
    if (!classData || !selectedClass) {
      return []
    }

    return getDirectClassNames(classData, selectedClass.nombre)
  }, [classData, selectedClass])

  const directRelations = useMemo(() => {
    if (!classData || !selectedClass) {
      return []
    }

    return getDirectRelations(classData, selectedClass.nombre)
  }, [classData, selectedClass])

  const selectedGroup = useMemo(() => {
    if (!layout || !selectedGroupId) {
      return null
    }
    return layout.groups.find((group) => group.id === selectedGroupId) ?? null
  }, [layout, selectedGroupId])

  async function handleFileLoad(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    try {
      const text = await file.text()
      const json = JSON.parse(text) as JsonFile | ClassJsonFile
      applyJsonData(json)
      setStatus(`JSON cargado desde archivo: ${file.name}`)
    } catch (error) {
      setStatus(`El archivo no es un JSON valido: ${error instanceof Error ? error.message : 'error desconocido'}`)
    } finally {
      event.target.value = ''
    }
  }

  function applyJsonData(json: JsonFile | ClassJsonFile) {
    const normalized = normalizeDiagramData(json)
    setSelectedGroupId('')

    if (normalized.kind === 'sequence') {
      setSequenceData(normalized.root)
      setActiveKind('sequence')
      setSelectedId(normalized.root.diagramas[0]?.id ?? '')
      setZoom(0.82)
      return
    }

    setClassData(normalized.root)
    setClassOffsets({})
    setActiveKind('class')
    setSelectedClassName('')
    setZoom(0.64)
  }

  function handleDeviceLoadClick() {
    setLoadMenuOpen(false)
    fileInputRef.current?.click()
  }

  function openJsonWriter() {
    setLoadMenuOpen(false)
    setJsonWriterOpen(true)
  }

  function closeJsonWriter() {
    setJsonWriterOpen(false)
  }

  function handleWrittenJsonLoad() {
    try {
      const json = JSON.parse(jsonText) as JsonFile | ClassJsonFile
      applyJsonData(json)
      setJsonWriterOpen(false)
      setStatus('JSON cargado desde texto escrito.')
    } catch (error) {
      setStatus(`El texto no es un JSON valido: ${error instanceof Error ? error.message : 'error desconocido'}`)
    }
  }

  function handleGuideDownload() {
    downloadJsonGuide()
    setStatus('Guia de JSON descargada. Usala como referencia para crear archivos compatibles.')
  }

  async function handlePngDownload() {
    const svg = document.querySelector<SVGSVGElement>('.sequence-svg, .class-svg')

    if ((!layout && !classLayout) || !svg) {
      setStatus('No hay un diagrama listo para exportar como PNG.')
      return
    }

    try {
      setStatus('Preparando PNG de alta calidad...')
      const result = await downloadDiagramPng(svg, selectedDiagram?.nombre ?? classData?.nombre)
      setStatus(`PNG descargado: ${result.filename} (${result.width}x${result.height}px, escala ${result.scale.toFixed(2)}x).`)
    } catch (error) {
      setStatus(`No pude descargar el PNG: ${error instanceof Error ? error.message : 'error desconocido'}`)
    }
  }

  function handleGroupSelect(group: GroupLayout) {
    setSelectedGroupId((current) => (current === group.id ? '' : group.id))
  }

  function handleDiagramChange(id: string) {
    setSelectedId(id)
    setSelectedGroupId('')
  }

  function handleClassChange(className: string) {
    setSelectedClassName(className)
  }

  function handleClassMove(className: string, x: number, y: number) {
    setClassOffsets((current) => ({
      ...current,
      [className]: { x, y },
    }))
  }

  function handleKindChange(kind: DiagramKind) {
    setActiveKind(kind)
    setSelectedGroupId('')
    setLoadMenuOpen(false)
    setZoom(kind === 'sequence' ? 0.82 : 0.64)
  }

  return (
    <main className="app">
      <div className="diagram-kind-tabs" aria-label="Tipo de diagrama">
        <button
          className={activeKind === 'sequence' ? 'is-active' : ''}
          type="button"
          onClick={() => handleKindChange('sequence')}
          disabled={!sequenceData}
        >
          Secuencias
        </button>
        <button
          className={activeKind === 'class' ? 'is-active' : ''}
          type="button"
          onClick={() => handleKindChange('class')}
          disabled={!classData}
        >
          Clases
        </button>
      </div>

      <section className="workspace">
        {activeKind === 'class' ? (
          <>
            <ClassSidebar
              data={classData}
              selectedClass={selectedClass}
              relatedClassNames={relatedClassNames}
              directRelations={directRelations}
              status={status}
              zoom={zoom}
              open={sidebarOpen}
              onClassChange={handleClassChange}
              onZoomChange={setZoom}
              onToggle={() => setSidebarOpen((current) => !current)}
            />

            <ClassCanvas
              data={classData}
              layout={classLayout}
              zoom={zoom}
              onZoomChange={setZoom}
              selectedClassName={selectedClass?.nombre ?? ''}
              relatedClassNames={relatedClassNames}
              highlightedRelationIds={directRelations.map((relation) => relation.id)}
              classOffsets={classOffsets}
              onClassSelect={handleClassChange}
              onClassMove={handleClassMove}
            />
          </>
        ) : (
          <>
            <Sidebar
              data={sequenceData}
              selectedDiagram={selectedDiagram}
              stats={stats}
              status={status}
              showDb={showDb}
              zoom={zoom}
              open={sidebarOpen}
              selectedGroup={selectedGroup}
              onDiagramChange={handleDiagramChange}
              onShowDbChange={setShowDb}
              onZoomChange={setZoom}
              onToggle={() => setSidebarOpen((current) => !current)}
              onClearGroup={() => setSelectedGroupId('')}
            />

            <SequenceCanvas
              data={sequenceData}
              diagram={selectedDiagram}
              layout={layout}
              zoom={zoom}
              onZoomChange={setZoom}
              selectedGroupId={selectedGroupId}
              onGroupSelect={handleGroupSelect}
            />
          </>
        )}
      </section>

      <div className="floating-actions" aria-label="Acciones de descarga y carga">
        <button className="floating-action-button" type="button" onClick={handleGuideDownload}>
          <BookOpen size={19} aria-hidden="true" />
          Descargar guia de JSON
        </button>
        <button className="floating-action-button" type="button" onClick={handlePngDownload} disabled={!layout && !classLayout}>
          <ImageDown size={19} aria-hidden="true" />
          Descargar imagen PNG de alta calidad
        </button>
        <div className="floating-load-control">
          {loadMenuOpen && (
            <div className="floating-load-menu" id="jsonLoadMenu">
              <button type="button" onClick={handleDeviceLoadClick}>
                <Upload size={17} aria-hidden="true" />
                Cargar JSON desde el dispositivo
              </button>
              <button type="button" onClick={openJsonWriter}>
                <Keyboard size={17} aria-hidden="true" />
                Escribir JSON
              </button>
            </div>
          )}
          <button
            className="floating-json-button"
            type="button"
            aria-controls="jsonLoadMenu"
            aria-expanded={loadMenuOpen}
            onClick={() => setLoadMenuOpen((current) => !current)}
          >
            <FileJson size={20} aria-hidden="true" />
            Cargar JSON
          </button>
        </div>
      </div>
      <input
        ref={fileInputRef}
        className="floating-json-input"
        id="jsonFile"
        type="file"
        accept=".json,application/json"
        onChange={handleFileLoad}
      />

      {jsonWriterOpen && (
        <div className="json-writer-backdrop" role="dialog" aria-modal="true" aria-labelledby="jsonWriterTitle">
          <section className="json-writer-window">
            <header className="json-writer-header">
              <h2 id="jsonWriterTitle">Escribir JSON</h2>
            </header>
            <textarea
              className="json-writer-textarea"
              value={jsonText}
              onChange={(event) => setJsonText(event.target.value)}
              spellCheck={false}
              placeholder="{&#10;  &quot;diagrama_secuencia&quot;: {&#10;    &quot;nombre&quot;: &quot;Mi diagrama&quot;,&#10;    &quot;participantes&quot;: [],&#10;    &quot;diagramas&quot;: []&#10;  }&#10;}"
            />
            <footer className="json-writer-actions">
              <button className="json-writer-secondary" type="button" onClick={closeJsonWriter}>
                Volver a la ventana principal
              </button>
              <button className="json-writer-primary" type="button" onClick={handleWrittenJsonLoad}>
                Cargar
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
