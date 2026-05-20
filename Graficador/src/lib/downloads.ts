const GUIDE_FILENAME = 'guia-json-graficador.md'
const PNG_SCALE = 4
const MAX_CANVAS_SIDE = 32767
const MAX_CANVAS_PIXELS = 96_000_000

const INLINE_STYLE_PROPERTIES = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'paint-order',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'letter-spacing',
  'opacity',
  'filter',
]

const JSON_GUIDE = `# Guia para crear JSON de diagramas

El archivo debe ser JSON puro. Debe empezar con { y terminar con }. No lo envuelvas entre comillas.

El graficador muestra dos vistas: Secuencias y Clases. Por defecto carga diagrama_secuencia.json y diagramadeclases.json desde public, pero tambien puedes reemplazarlos cargando o escribiendo un JSON compatible.

Cada archivo debe usar una de estas raices:

- diagrama_secuencia: para diagramas de secuencia.
- diagrama_clases: para diagramas de clases.

No mezcles ambas raices en el mismo archivo si quieres reemplazar solo una vista desde Cargar JSON.

## Estructura minima para diagrama de secuencia

\`\`\`json
{
  "diagrama_secuencia": {
    "nombre": "Nombre del conjunto de diagramas",
    "participantes": [
      {
        "id": "CLIENTE",
        "nombre": "Cliente",
        "tipo": "actor"
      }
    ],
    "diagramas": [
      {
        "id": "SEQ-01",
        "nombre": "Crear pedido",
        "participantes": ["CLIENTE", "SISTEMA"],
        "pasos": [
          {
            "id": "S1",
            "tipo": "mensaje",
            "desde": "CLIENTE",
            "hacia": "SISTEMA",
            "mensaje": "Solicita crear pedido"
          }
        ]
      }
    ]
  }
}
\`\`\`

## Campos de diagrama_secuencia

- nombre: texto principal del archivo.
- descripcion: texto opcional para explicar el conjunto.
- version: texto opcional.
- fuentes_consultadas: arreglo opcional de textos con archivos o fuentes usadas.
- actores: arreglo opcional de actores de referencia.
- participantes: arreglo obligatorio. Define los elementos que aparecen en las lineas de vida.
- reglas_negocio: arreglo opcional con reglas del sistema.
- diagramas: arreglo obligatorio. Cada elemento es un diagrama seleccionable.
- trazabilidad_base_datos: arreglo opcional para documentar lecturas y escrituras.

## Participantes

Cada participante permite:

- id: obligatorio. Debe ser unico y se usa en desde, hacia y diagramas.participantes.
- nombre: obligatorio. Es el texto visible.
- tipo: obligatorio. Valores recomendados: actor, boundary, control, database, external_system.
- actor_ref: opcional. Sirve para enlazar con un actor declarado en actores.

## Diagramas

Cada diagrama permite:

- id: obligatorio y unico.
- nombre: obligatorio.
- objetivo: opcional.
- casos_de_uso: opcional, arreglo de ids como CUS01.
- participantes: opcional, arreglo de ids. Controla el orden horizontal. Si falta algun id usado en pasos, el graficador lo agrega al final.
- precondiciones: opcional, arreglo de textos.
- postcondiciones: opcional, arreglo de textos.
- pasos: obligatorio para ver mensajes.

## Tipos de pasos

### mensaje

Usa flecha continua.

\`\`\`json
{
  "id": "S1",
  "tipo": "mensaje",
  "desde": "CLIENTE",
  "hacia": "SISTEMA",
  "mensaje": "Procesar solicitud",
  "objetos_bd": ["pedidos"],
  "caso_uso": "CUS01"
}
\`\`\`

### respuesta

Usa flecha punteada de retorno.

\`\`\`json
{
  "id": "S2",
  "tipo": "respuesta",
  "desde": "SISTEMA",
  "hacia": "CLIENTE",
  "mensaje": "Confirma operacion"
}
\`\`\`

### auto

Usa un mensaje hacia el mismo participante.

\`\`\`json
{
  "id": "S3",
  "tipo": "auto",
  "desde": "SISTEMA",
  "hacia": "SISTEMA",
  "mensaje": "Calcular total"
}
\`\`\`

### alt

Representa alternativas. Usa ramas con condicion y pasos.

\`\`\`json
{
  "id": "S4",
  "tipo": "alt",
  "nombre": "Validacion de pago",
  "ramas": [
    {
      "condicion": "Pago aprobado",
      "pasos": [
        {
          "id": "S4.1",
          "tipo": "respuesta",
          "desde": "BANCO",
          "hacia": "SISTEMA",
          "mensaje": "Pago exitoso"
        }
      ]
    },
    {
      "condicion": "Pago rechazado",
      "pasos": []
    }
  ]
}
\`\`\`

### opt

Representa un bloque opcional. Puede usar condicion y pasos.

\`\`\`json
{
  "id": "S5",
  "tipo": "opt",
  "condicion": "Cliente acepta notificaciones",
  "pasos": [
    {
      "id": "S5.1",
      "tipo": "mensaje",
      "desde": "SISTEMA",
      "hacia": "CLIENTE",
      "mensaje": "Enviar correo de confirmacion"
    }
  ]
}
\`\`\`

### par

Representa procesos paralelos. Usa la misma estructura que alt, con ramas.

## Reglas para que siempre renderice

- Guarda el archivo con extension .json y contenido JSON valido.
- No pegues el JSON completo como string. El primer caracter debe ser {.
- Usa comillas dobles para nombres de campos y textos.
- Cada id usado en desde, hacia o diagramas.participantes debe existir en participantes, o se creara con estilo generico.
- Usa pasos como arreglo. Si no hay pasos, el diagrama cargara pero no mostrara mensajes.
- Usa objetos_bd solo como arreglo de textos.
- Evita comas finales despues del ultimo elemento de un objeto o arreglo.
- Manten ids de diagramas y pasos unicos para evitar selecciones ambiguas.

## Estructura minima para diagrama de clases

El graficador acepta archivos con la raiz diagrama_clases. Las relaciones usan el campo nombre de cada clase, no el id. Por eso origen y destino deben coincidir exactamente con clases.nombre.

\`\`\`json
{
  "diagrama_clases": {
    "nombre": "Nombre del diagrama de clases",
    "paquetes": [
      {
        "id": "PKG-USUARIOS",
        "nombre": "Usuarios",
        "clases": ["Usuario", "Estudiante"]
      }
    ],
    "clases": [
      {
        "id": "CLS-USUARIO",
        "nombre": "Usuario",
        "tipo": "abstracta",
        "estereotipo": "<<abstract>>",
        "paquete": "PKG-USUARIOS",
        "atributos": [
          {
            "visibilidad": "#",
            "nombre": "correo",
            "tipo": "String"
          }
        ],
        "metodos": [
          {
            "visibilidad": "+",
            "nombre": "obtenerNombreCompleto",
            "retorno": "String",
            "parametros": []
          }
        ]
      },
      {
        "id": "CLS-ESTUDIANTE",
        "nombre": "Estudiante",
        "tipo": "entidad",
        "paquete": "PKG-USUARIOS",
        "atributos": [
          {
            "visibilidad": "-",
            "nombre": "estudianteId",
            "tipo": "Long"
          }
        ],
        "metodos": [
          {
            "visibilidad": "+",
            "nombre": "matricularse",
            "retorno": "void",
            "parametros": []
          }
        ]
      }
    ],
    "relaciones": [
      {
        "id": "REL-01",
        "tipo": "herencia",
        "origen": "Estudiante",
        "destino": "Usuario",
        "descripcion": "Estudiante especializa Usuario."
      }
    ],
    "layout_sugerido": {
      "capas": [
        {
          "nombre": "Usuarios",
          "clases": ["Usuario", "Estudiante"]
        }
      ]
    }
  }
}
\`\`\`

## Campos de diagrama_clases

- nombre: texto principal del diagrama.
- descripcion: texto opcional.
- version: texto opcional.
- tipo: texto opcional, por ejemplo UML Class Diagram.
- paquetes: arreglo opcional para agrupar clases.
- enumeraciones: arreglo opcional para documentar enums del dominio.
- clases: arreglo obligatorio. Cada clase se renderiza como una entidad UML.
- relaciones: arreglo recomendado. Permite iluminar conexiones directas al seleccionar una clase.
- layout_sugerido: opcional. Si contiene capas, el graficador las usa como columnas.

## Clases

Cada clase permite:

- id: obligatorio y unico.
- nombre: obligatorio. Las relaciones deben usar este valor en origen y destino.
- tipo: opcional, por ejemplo abstracta, entidad, servicio o gateway.
- estereotipo: opcional, por ejemplo <<abstract>>, <<service>> o <<entity>>.
- paquete: opcional. Puede apuntar a un id de paquetes.
- responsabilidad: opcional. Se muestra en el panel lateral.
- persistencia: opcional. Puede indicar la tabla o vista asociada.
- atributos: arreglo opcional de atributos.
- metodos: arreglo opcional de operaciones.
- casos_uso: arreglo opcional de ids de casos de uso relacionados.

## Atributos y metodos

Los atributos permiten visibilidad, nombre y tipo.

Los metodos permiten visibilidad, nombre, retorno y parametros. Parametros debe ser un arreglo de textos.

## Relaciones de clases

Cada relacion permite:

- id: obligatorio y unico.
- tipo: obligatorio. Valores recomendados: herencia, composicion, agregacion, asociacion, dependencia, realizacion.
- origen: obligatorio. Debe coincidir con el nombre de una clase.
- destino: obligatorio. Debe coincidir con el nombre de una clase.
- multiplicidad_origen: opcional, por ejemplo 1, 0..1, 0..*, 1..*.
- multiplicidad_destino: opcional.
- rol_origen: opcional.
- rol_destino: opcional.
- descripcion: opcional. Se muestra en el inspector lateral.

## Reglas para el diagrama de clases

- Usa nombres de clase consistentes: origen y destino comparan contra clases.nombre.
- Si quieres controlar el orden visual, usa layout_sugerido.capas con arreglos de nombres de clase.
- Al seleccionar una clase, el graficador resalta esa clase, sus clases conectadas y sus relaciones directas.
`

export function downloadJsonGuide() {
  downloadBlob(new Blob([JSON_GUIDE], { type: 'text/markdown;charset=utf-8' }), GUIDE_FILENAME)
}

export async function downloadDiagramPng(svg: SVGSVGElement, diagramName?: string) {
  await document.fonts?.ready

  const width = getSvgNumber(svg, 'width')
  const height = getSvgNumber(svg, 'height')
  const scale = getExportScale(width, height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('No se pudo preparar el canvas de exportacion.')
  }

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'

  const svgBlob = new Blob([serializeSvgForExport(svg)], { type: 'image/svg+xml;charset=utf-8' })
  const imageUrl = URL.createObjectURL(svgBlob)

  try {
    const image = await loadImage(imageUrl)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
  } finally {
    URL.revokeObjectURL(imageUrl)
  }

  const pngBlob = await canvasToBlob(canvas)
  const filename = `${slugify(diagramName ?? 'diagrama-secuencia')}-alta-calidad.png`
  downloadBlob(pngBlob, filename)

  return {
    filename,
    width: canvas.width,
    height: canvas.height,
    scale,
  }
}

function serializeSvgForExport(svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  clone.removeAttribute('role')
  clone.removeAttribute('aria-label')
  inlineComputedStyles(svg, clone)

  return `<?xml version="1.0" encoding="UTF-8"?>${new XMLSerializer().serializeToString(clone)}`
}

function inlineComputedStyles(source: Element, target: Element) {
  copyComputedStyles(source, target)

  const sourceChildren = Array.from(source.children)
  const targetChildren = Array.from(target.children)

  sourceChildren.forEach((child, index) => {
    const targetChild = targetChildren[index]
    if (targetChild) {
      inlineComputedStyles(child, targetChild)
    }
  })
}

function copyComputedStyles(source: Element, target: Element) {
  const computedStyle = window.getComputedStyle(source)
  const targetElement = target as HTMLElement | SVGElement

  INLINE_STYLE_PROPERTIES.forEach((property) => {
    const value = computedStyle.getPropertyValue(property)
    if (value) {
      targetElement.style.setProperty(property, value)
    }
  })
}

function getSvgNumber(svg: SVGSVGElement, attribute: 'width' | 'height') {
  const fromAttribute = Number(svg.getAttribute(attribute))
  if (Number.isFinite(fromAttribute) && fromAttribute > 0) {
    return fromAttribute
  }

  const viewBoxValue = svg.viewBox.baseVal[attribute]
  if (Number.isFinite(viewBoxValue) && viewBoxValue > 0) {
    return viewBoxValue
  }

  const rect = svg.getBoundingClientRect()
  return Math.max(1, Math.round(rect[attribute]))
}

function getExportScale(width: number, height: number) {
  const sideScale = Math.min(MAX_CANVAS_SIDE / width, MAX_CANVAS_SIDE / height)
  const pixelScale = Math.sqrt(MAX_CANVAS_PIXELS / (width * height))
  const scale = Math.min(PNG_SCALE, sideScale, pixelScale)

  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error('El diagrama es demasiado grande para exportarlo como PNG.')
  }

  return scale
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('No se pudo rasterizar el SVG para PNG.'))
    image.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob)
        return
      }

      reject(new Error('No se pudo crear el archivo PNG.'))
    }, 'image/png')
  })
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function slugify(value: string) {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug || 'diagrama-secuencia'
}
