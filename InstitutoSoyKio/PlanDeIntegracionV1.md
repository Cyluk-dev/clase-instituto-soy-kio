# Plan de Integracion V1 — InstitutoSoyKio

> **Regla fundamental del proyecto:** Funcionalidad primero, apariencia despues.
> En esta V1 usamos la minima estilizacion necesaria para que cada pantalla sea usable y navegable. El refinamiento visual llega en una fase posterior, una vez que todo el flujo este completo y probado.

---

## 0. Arquitectura y Estructura Modular

```
InstitutoSoyKio/
├── .env                          # Variables de entorno (no se sube a git)
├── .env.example                  # Plantilla de variables para desarrollo
├── vite.config.ts
├── package.json
├── tsconfig.*.json
├── index.html
├── src/
│   ├── main.tsx                  # Punto de entrada
│   ├── App.tsx                   # Router principal
│   ├── index.css                 # Entrada de Tailwind + CSS global minimo
│   │
│   ├── types/                    # Tipos TypeScript globales
│   │   └── index.ts
│   │
│   ├── config/                   # Configuracion centralizada
│   │   └── api.ts                # URL base de la API, constantes
│   │
│   ├── services/                 # Capa de comunicacion con el backend
│   │   ├── estudianteService.ts
│   │   ├── programaService.ts
│   │   ├── matriculaService.ts
│   │   ├── pagoService.ts
│   │   ├── notificacionService.ts
│   │   └── adminService.ts
│   │
│   ├── hooks/                    # Custom hooks
│   │   ├── useEstudiante.ts
│   │   ├── useProgramas.ts
│   │   ├── useMatricula.ts
│   │   ├── usePago.ts
│   │   └── useAdmin.ts
│   │
│   ├── components/               # Componentes reutilizables (UI minima)
│   │   ├── Layout.tsx            # Layout base con navegacion
│   │   ├── Spinner.tsx           # Indicador de carga
│   │   ├── Alert.tsx             # Mensajes de error/confirmacion
│   │   ├── ProgramaCard.tsx
│   │   ├── CicloCard.tsx
│   │   ├── CursoRow.tsx
│   │   ├── SeccionSelector.tsx
│   │   └── PagoStripeButton.tsx
│   │
│   ├── pages/                    # Vistas de alto nivel
│   │   ├── HomePage.tsx          # Landing
│   │   ├── ProgramasPage.tsx     # CUS01
│   │   ├── CursosDisponiblesPage.tsx  # CUS02
│   │   ├── EncuestaPage.tsx      # CUS02-3
│   │   ├── ConfirmarMatriculaPage.tsx # CUS03
│   │   ├── PagoPage.tsx          # CUS05
│   │   ├── PagoExitoPage.tsx
│   │   ├── PagoErrorPage.tsx
│   │   ├── AdminDashboardPage.tsx     # CUS04
│   │   └── NotFoundPage.tsx
│   │
│   └── utils/                    # Helpers generales
│       └── formatters.ts
│
└── public/
    └── (assets estaticos si se necesitan)
```

---

## 1. Fase: Fundamentos y Configuracion

**Objetivo:** Tener el proyecto listo para conectar con el backend y navegar entre pantallas.

### 1.1 Variables de entorno
Crear `.env` y `.env.example`:

```
VITE_API_BASE_URL=http://localhost:3000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```

> `.env` ya esta protegido por `.gitignore`. `.env.example` si se sube como referencia.

### 1.2 Configuracion de API
- Archivo `src/config/api.ts` con la URL base y helpers para fetch/axios.

### 1.3 Router basico
- Instalar `react-router-dom`.
- Configurar en `App.tsx` las rutas principales para todas las paginas listadas arriba.
- Layout minimo con navegacion simple (links de texto plano, sin estilos elaborados).

### 1.4 Tailwind activo
- Importar Tailwind en `index.css`.
- Importar `tailwindcss-animate` solo si se usa algun componente que lo necesite (por ahora se puede omitir).

### 1.5 Tipos globales
- Definir en `src/types/index.ts` las interfaces principales derivadas del schema SQL:
  - `Estudiante`, `ProgramaTecnico`, `CicloAcademico`, `Curso`, `SeccionCiclo`, `Matricula`, `Pago`, `Notificacion`, etc.

---

## 2. Fase: Catalogo Academico (CUS01 + CUS01-1)

**Objetivo:** El estudiante puede ver programas, ciclos y cursos.

### 2.1 Servicio `programaService.ts`
- `GET /programas` → lista de programas tecnicos activos con sus ciclos y cursos.

### 2.2 Hook `useProgramas.ts`
- Carga la lista al montar la pagina.
- Estados: `loading`, `data`, `error`.

### 2.3 Pagina `ProgramasPage.tsx`
- Listado simple de programas (texto plano, estructura basica).
- Cada programa expande o navega a sus ciclos y cursos.
- **Apariencia minima:** solo lista ordenada, bordes basicos para distinguir items, sin colores ni animaciones complejas.

---

## 3. Fase: Validacion de Elegibilidad (CUS02, CUS02-1, CUS02-1-1, CUS02-1-2, CUS02-2)

**Objetivo:** Al seleccionar un programa, el sistema valida si el estudiante puede matricularse.

### 3.1 Servicio `estudianteService.ts`
- `GET /estudiantes/:id/historial` → cursos aprobados/notas.
- `GET /estudiantes/:id/prerrequisitos/:cicloId` → validacion de dependencias.
- `GET /secciones/:cicloId/vacantes` → disponibilidad de vacantes.

### 3.2 Hook `useEstudiante.ts`
- Encapsula las consultas de historial y prerrequisitos.

### 3.3 Pagina `CursosDisponiblesPage.tsx`
- Recibe el `programaId` y `estudianteId` (o los toma de contexto/sesion).
- Muestra las tres validaciones en paralelo:
  1. Cursos del ciclo previo aprobados (nota >= 13).
  2. Prerrequisitos del ciclo siguiente cumplidos.
  3. Vacantes disponibles.
- **Alertas:** Si falla alguna, muestra mensaje claro (componente `Alert.tsx`) y bloquea la seleccion de ciclo.
- Si todo OK, muestra los ciclos/secciones disponibles para elegir.

---

## 4. Fase: Encuesta de Interes (CUS02-3) — Opcional pero incluida

**Objetivo:** Permite al estudiante dejar feedback antes de matricularse.

### 4.1 Servicio
- `POST /encuestas` → guarda respuesta.

### 4.2 Pagina `EncuestaPage.tsx`
- Boton "Quiero responder unas preguntas" en `CursosDisponiblesPage`.
- Lista de cursos del siguiente ciclo con checkboxes.
- Campo de comentario general.
- Boton "Saltar" (skip) funcional.
- **Apariencia minima:** formulario basico, checkboxes nativos, textarea sin estilo.

---

## 5. Fase: Confirmar Matricula (CUS03, CUS03-1, CUS03-2, CUS03-3)

**Objetivo:** Reservar una vacante y registrar el historial.

### 5.1 Servicio `matriculaService.ts`
- `POST /matriculas` → crea matricula con estado `RESERVADA`.
- `GET /matriculas/:id` → consulta estado.

### 5.2 Hook `useMatricula.ts`
- Maneja la creacion y el seguimiento del estado de la matricula.

### 5.3 Pagina `ConfirmarMatriculaPage.tsx`
- El estudiante selecciona una seccion/ciclo disponible.
- Al confirmar:
  1. Valida que haya vacantes (segunda validacion en frontend).
  2. Crea la matricula en estado `RESERVADA`.
  3. Registra evento `RESERVA_REGISTRADA` en `matricula_eventos` (via backend).
  4. Historial de reservas actualizado (CUS03-2).
- **Opcion de aviso:** Checkbox "Quiero que me avisen sobre mi matricula".
  - Si se marca: actualiza `quiere_aviso=true` + inserta notificacion `PENDIENTE` + evento `AVISO_SOLICITADO`.
- **Apariencia minima:** botones simples, texto claro, sin animaciones.

### 5.4 Manejo de errores
- Si falla la reserva: mensaje de error y sugerencia de reintento.
- Log del error en `errores_sistema` (backend).

---

## 6. Fase: Pago con Stripe (CUS05, CUS05-1)

**Objetivo:** Completar el pago para confirmar la matricula.

### 6.1 Servicio `pagoService.ts`
- `POST /pagos/intent` → crea PaymentIntent con Stripe.
- `POST /pagos/confirmar` → valida pago y actualiza matricula.

### 6.2 Hook `usePago.ts`
- Integra con la API de Stripe (stripe.js).
- Estados: `iniciando`, `procesando`, `validado`, `rechazado`, `error`.

### 6.3 Pagina `PagoPage.tsx`
- Recibe `matriculaId`.
- Muestra el monto total.
- Boton "Pagar ahora" que abre el checkout de Stripe (o Stripe Elements).
- **Apariencia minima:** solo monto en texto grande y boton de pago basico.

### 6.4 Paginas de resultado
- `PagoExitoPage.tsx`:
  - Pago `VALIDADO`.
  - Matricula actualizada a `MATRICULADA`.
  - Eventos `PAGO_VALIDADO` + `MATRICULA_CONFIRMADA` registrados.
  - Boton "Aceptar" → redirige al inicio.
- `PagoErrorPage.tsx`:
  - Pago `RECHAZADO` → permite reintentar.
  - Error de pasarela → mensaje + log en `errores_sistema`.

---

## 7. Fase: Dashboard Administrativo (CUS04)

**Objetivo:** El area administrativa puede ver reservas y matriculas.

### 7.1 Servicio `adminService.ts`
- `GET /admin/reservas` → historial de reservas (`vw_historial_reservas`).
- `GET /admin/matriculas` → historial de matriculas concluidas (`vw_historial_matriculas`).

### 7.2 Hook `useAdmin.ts`
- Carga ambos historiales.

### 7.3 Pagina `AdminDashboardPage.tsx`
- Ruta protegida (simulada o real segun auth implementada).
- Dos tablas simples:
  - Reservas (estudiante, seccion, fecha, estado).
  - Matriculas concluidas (estudiante, seccion, fecha pago, estado).
- **Apariencia minima:** tablas HTML sin estilo elaborado, solo bordes basicos para legibilidad.

---

## 8. Fase: Navegacion Global y Estados

**Objetivo:** Que el flujo sea navegable de extremo a extremo.

### 8.1 Contexto de sesion (simple)
- `src/context/SesionContext.tsx`:
  - Guarda `estudianteId` (o un mock para pruebas).
  - Permite que cualquier pagina acceda al usuario activo sin prop drilling.

### 8.2 Flujo completo verificado
1. Estudiante entra → ve programas (CUS01).
2. Selecciona programa → ve validaciones (CUS02).
3. (Opcional) Responde encuesta (CUS02-3).
4. Selecciona ciclo → confirma reserva (CUS03).
5. (Opcional) Solicita aviso (CUS03-3).
6. Paga via Stripe (CUS05).
7. Admin ve reserva y matricula en dashboard (CUS04).

---

## 9. Fase: Calidad y Pruebas Funcionales

**Objetivo:** Todo flujo debe funcionar sin errores antes de pasar a apariencia.

### 9.1 Checklist por caso de uso
- [ ] CUS01: Lista programas correctamente.
- [ ] CUS01-1: Agrupacion por ciclos correcta.
- [ ] CUS02: Validaciones paralelas funcionan (prerrequisitos, vacantes).
- [ ] CUS02-1-1: Detecta cursos desaprobados (<13).
- [ ] CUS02-1-2: Detecta dependencias faltantes.
- [ ] CUS02-2: Calcula vacantes correctamente.
- [ ] CUS02-3: Guarda encuesta (con y sin respuesta).
- [ ] CUS03: Reserva vacante, estado `RESERVADA`.
- [ ] CUS03-1: Registro en BD correcto.
- [ ] CUS03-2: Historial de reservas actualizado.
- [ ] CUS03-3: Aviso y notificacion creada.
- [ ] CUS05: Stripe procesa pago (test mode).
- [ ] CUS05-1: Monto correcto generado.
- [ ] CUS04: Admin ve ambos historiales.

### 9.2 Manejo de errores
- Probar cada rama del diagrama de secuencia:
  - Sin programas activos → alerta.
  - Sin vacantes → alerta.
  - Pago rechazado → reintentar.
  - Error de pasarela → log con ticket.

---

## 10. Fase: Backend API PHP 8.2

**Objetivo:** Crear el servidor backend en PHP 8.2 que conecte el frontend con la base de datos MySQL de Hostinger.

> **Por que PHP 8.2 y no Node.js?**
> Hostinger (planes compartidos) soporta PHP de forma nativa. Node.js requiere VPS o configuracion manual. PHP 8.2 es compatible con MySQL via PDO, maneja JSON para APIs REST, y se despliega facilmente subiendo archivos a `public_html`.
> Esta fase es **obligatoria** para que el frontend deje de simular y use datos reales.

### 10.1 Cambios en el Frontend (minimos)

Solo actualizar la URL del backend en `.env`:

```
# Antes (simulacion local)
VITE_API_BASE_URL=http://localhost:3000/api

# Despues (cuando el backend PHP este desplegado en Hostinger)
VITE_API_BASE_URL=https://tudominio.com/api
```

> **El resto del frontend no cambia.** Los servicios (`src/services/*.ts`) ya usan rutas relativas (`/api/...`) que funcionan con cualquier backend que responda JSON.

### 10.2 Estructura del Backend PHP

```
api/                              <-- Carpeta del backend (subir a Hostinger)
├── .htaccess                     <-- URL limpias: /api/programas -> index.php
├── index.php                     <-- Router principal (entry point)
├── config.php                    <-- Conexion PDO a MySQL (Hostinger)
├── .env                          <-- Credenciales DB (NO se sube a git)
├── .env.example                  <-- Plantilla de credenciales
├── composer.json                 <-- Si usamos Composer (stripe-php, vlucas/phpdotenv)
├── vendor/                       <-- Dependencias de Composer (opcional)
└── endpoints/
    ├── programas.php             # GET /vistas/programas-ciclos-cursos
    ├── estudiantes.php           # GET /estudiantes/:id/historial
    ├── matriculas.php            # POST /matriculas, PATCH /matriculas/:id/aviso
    ├── pagos.php                 # GET /pagos/datos, POST /pagos/simular-*, GET /pagos/validar
    ├── encuestas.php             # GET /ciclos/:id/cursos-encuesta, POST /encuestas
    └── admin.php                 # GET /admin/reservas, GET /admin/matriculas
```

### 10.3 Tecnologia PHP 8.2

- **Motor:** PHP 8.2 (compatible con Hostinger, soporta tipos de retorno, atributos, y mejoras de rendimiento).
- **Base de datos:** PDO (PHP Data Objects) con MySQL.
- **Formato:** API REST — recibe JSON (`file_get_contents('php://input')`), devuelve JSON (`json_encode`).
- **Rutas:** `.htaccess` redirige todas las peticiones a `index.php` para URLs limpias (`/api/programas` en vez de `/api/programas.php`).
- **CORS:** Headers enviados desde PHP para permitir peticiones del frontend:
  ```php
  header("Access-Control-Allow-Origin: *");
  header("Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS");
  header("Content-Type: application/json; charset=utf-8");
  ```
- **Seguridad:**
  - Prepared Statements en PDO (evita SQL Injection).
  - Sanitizacion de entrada JSON.
  - Archivo `.env` protegido por `.htaccess` (no accesible desde el navegador).

### 10.4 Conexion a la Base de Datos (Hostinger)

Credenciales en `.env` del backend:
```
DB_HOST=212.85.3.23
DB_NAME=u658564875_NameSoyKio
DB_USER=u658564875_UserSoyKio
DB_PASSWORD=Luis189XD.
```

Conexion PDO en PHP 8.2:
```php
$dsn = "mysql:host={$host};dbname={$db};charset=utf8mb4";
$pdo = new PDO($dsn, $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
```

### 10.5 Endpoints a implementar (mismos que espera el frontend)

Todos bajo el prefijo `/api`:

| Metodo | Endpoint | Archivo PHP | Proposito |
|--------|----------|-------------|-----------|
| GET | `/vistas/programas-ciclos-cursos` | `programas.php` | CUS01-1: Vista plana para agrupar programas |
| GET | `/estudiantes/:id/historial` | `estudiantes.php` | CUS02-1-1: Cursos del ciclo previo |
| GET | `/estudiantes/:id/prerrequisitos` | `estudiantes.php` | CUS02-1-2: Dependencias |
| GET | `/secciones/vacantes` | `estudiantes.php` | CUS02-2: Vacantes por ciclo |
| GET | `/ciclos/:id/cursos-encuesta` | `encuestas.php` | CUS02-3: Cursos para encuesta |
| POST | `/encuestas` | `encuestas.php` | CUS02-3: Guardar encuesta |
| POST | `/matriculas` | `matriculas.php` | CUS03: Crear reserva |
| PATCH | `/matriculas/:id/aviso` | `matriculas.php` | CUS03-3: Solicitar aviso |
| GET | `/matriculas/:id` | `matriculas.php` | Consultar matricula |
| GET | `/pagos/datos` | `pagos.php` | CUS05-1: Datos para mostrar monto |
| POST | `/pagos/checkout-session` | `pagos.php` | CUS05: Crear sesion Stripe real (futuro) |
| POST | `/pagos/simular-exito` | `pagos.php` | Simular pago exitoso |
| POST | `/pagos/simular-rechazo` | `pagos.php` | Simular pago rechazado |
| POST | `/pagos/simular-error` | `pagos.php` | Simular error pasarela |
| GET | `/pagos/validar` | `pagos.php` | Validar estado tras redireccion |
| GET | `/admin/reservas` | `admin.php` | CUS04: Historial de reservas |
| GET | `/admin/matriculas` | `admin.php` | CUS04: Historial de matriculas |

### 10.6 Simulacion de Stripe en PHP

Los endpoints `POST /pagos/simular-*` ejecutan queries SQL que:
1. Insertan un registro en `pagos` con estado `VALIDADO`, `RECHAZADO` o `ERROR`.
2. Si es exito: actualizan `matriculas.estado = 'MATRICULADA'`.
3. Registran eventos en `matricula_eventos` (`PAGO_VALIDADO`, `PAGO_RECHAZADO`, `ERROR_REGISTRADO`).
4. Si es error: insertan en `errores_sistema` con ticket.
5. Retornan JSON con `session_id` ficticio para que el frontend navegue a `/pago/exito` o `/pago/error`.

### 10.7 Stripe Real (futuro)

Cuando se tengan credenciales reales de Stripe:
- Instalar `stripe/stripe-php` via Composer.
- Crear Checkout Session desde PHP con `\Stripe\Checkout\Session::create(...)`.
- El resto del frontend no necesita cambios.

---

## 11. Fase Futura (NO ahora): Apariencia y UX

> Esta fase se activa **solo despues** de que el checklist de la Fase 9 este 100% completo **y el backend (Fase 10) este funcionando**.

- Paleta de colores institucional.
- Tipografia y espaciado refinado.
- Animaciones con `tailwindcss-animate`.
- Componentes visuales: cards, modales, skeleton loaders.
- Responsive design completo.
- Iconos de `lucide-react` en toda la interfaz.
- Dark mode (opcional).

---

## Resumen de Archivos a Crear/Modificar por Fase

| Fase | Archivos clave |
|------|----------------|
| 1 | `.env`, `.env.example`, `src/config/api.ts`, `src/App.tsx`, `src/types/index.ts`, `src/index.css` |
| 2 | `src/services/programaService.ts`, `src/hooks/useProgramas.ts`, `src/pages/ProgramasPage.tsx`, `src/components/ProgramaCard.tsx` |
| 3 | `src/services/estudianteService.ts`, `src/hooks/useEstudiante.ts`, `src/pages/CursosDisponiblesPage.tsx`, `src/components/Alert.tsx` |
| 4 | `src/pages/EncuestaPage.tsx` (opcional, si se implementa CUS02-3) |
| 5 | `src/services/matriculaService.ts`, `src/hooks/useMatricula.ts`, `src/pages/ConfirmarMatriculaPage.tsx` |
| 6 | `src/services/pagoService.ts`, `src/hooks/usePago.ts`, `src/pages/PagoPage.tsx`, `src/pages/PagoExitoPage.tsx`, `src/pages/PagoErrorPage.tsx` |
| 7 | `src/services/adminService.ts`, `src/hooks/useAdmin.ts`, `src/pages/AdminDashboardPage.tsx` |
| 8 | `src/context/SesionContext.tsx`, navegacion entre todas las paginas |
| 9 | Pruebas manuales del flujo completo, revision de logs |
| 10 | Carpeta `api/` con PHP 8.2, PDO, `.htaccess` para rutas limpias, endpoints REST JSON, `.env` con credenciales DB Hostinger |
| 11 | (Futura) Estilos, animaciones, paleta de colores, responsive |

---

*Plan generado para InstitutoSoyKio V1. Funcionalidad primero, apariencia despues.*
