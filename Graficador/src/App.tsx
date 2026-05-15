import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { FileJson } from 'lucide-react'
import { SequenceCanvas } from './components/diagram/SequenceCanvas'
import { Sidebar } from './components/sidebar/Sidebar'
import { getDiagramStats } from './lib/diagramStats'
import { createDiagramLayout } from './lib/sequenceLayout'
import { loadSequenceData, normalizeData } from './lib/sequenceData'
import type { GroupLayout, JsonFile, SequenceRoot } from './types/sequence'

function App() {
  const [data, setData] = useState<SequenceRoot | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [showDb, setShowDb] = useState(true)
  const [zoom, setZoom] = useState(0.82)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [status, setStatus] = useState('Cargando diagrama_secuencia.json...')

  useEffect(() => {
    async function loadData() {
      try {
        const root = await loadSequenceData()
        setData(root)
        setSelectedId(root.diagramas[0]?.id ?? '')
        setStatus('JSON cargado correctamente desde public/diagrama_secuencia.json')
      } catch (error) {
        setStatus(
          `No pude cargar el JSON automaticamente: ${error instanceof Error ? error.message : 'error desconocido'}. Usa "Cargar JSON".`,
        )
      }
    }

    loadData()
  }, [])

  const selectedDiagram = useMemo(() => {
    if (!data) {
      return null
    }
    return data.diagramas.find((diagram) => diagram.id === selectedId) ?? data.diagramas[0] ?? null
  }, [data, selectedId])

  const layout = useMemo(() => {
    if (!data || !selectedDiagram) {
      return null
    }
    return createDiagramLayout(selectedDiagram, data.participantes, showDb)
  }, [data, selectedDiagram, showDb])

  const stats = useMemo(() => (selectedDiagram ? getDiagramStats(selectedDiagram) : null), [selectedDiagram])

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
      const json = JSON.parse(text) as JsonFile
      const root = normalizeData(json)
      setData(root)
      setSelectedId(root.diagramas[0]?.id ?? '')
      setSelectedGroupId('')
      setStatus(`JSON cargado desde archivo: ${file.name}`)
    } catch (error) {
      setStatus(`El archivo no es un JSON valido: ${error instanceof Error ? error.message : 'error desconocido'}`)
    }
  }

  function handleGroupSelect(group: GroupLayout) {
    setSelectedGroupId((current) => (current === group.id ? '' : group.id))
  }

  function handleDiagramChange(id: string) {
    setSelectedId(id)
    setSelectedGroupId('')
  }

  return (
    <main className="app">
      <section className="workspace">
        <Sidebar
          data={data}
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
          data={data}
          diagram={selectedDiagram}
          layout={layout}
          zoom={zoom}
          onZoomChange={setZoom}
          selectedGroupId={selectedGroupId}
          onGroupSelect={handleGroupSelect}
        />
      </section>

      <label className="floating-json-button" htmlFor="jsonFile">
        <FileJson size={20} aria-hidden="true" />
        Cargar JSON
      </label>
      <input className="floating-json-input" id="jsonFile" type="file" accept=".json,application/json" onChange={handleFileLoad} />
    </main>
  )
}

export default App
