# Pruebas Funcionales — InstitutoSoyKio V1

> **Estado:** En desarrollo (sin backend conectado). Las pruebas actuales verifican el frontend, la navegacion y la logica de sesion.
> Cuando el backend (Fase 10) este listo, se actualizaran estas pruebas para incluir datos reales.

---

## Como ejecutar la aplicacion

```bash
npm run dev
```

La app se abre en `http://localhost:5173` (o el puerto que asigne Vite).

---

## Flujo de prueba manual completo

### Preparacion
1. Abrir la app en el navegador.
2. Abrir DevTools (F12) → pestana Console para ver errores.
3. Cada prueba debe hacerse en una pestana limpia (o presionar "Cerrar Sesion" entre pruebas).

---

## Checklist por Caso de Uso

### CUS01 — Mostrar programas tecnicos

- [ ] **CUS01-1** La pagina `/programas` carga sin errores en consola.
- [ ] Se muestra un mensaje de carga (`Spinner`) mientras consulta la API.
- [ ] Si la API devuelve datos: se renderizan programas, cada uno con sus ciclos y cursos.
- [ ] Si la API devuelve vacio: se muestra "No hay programas academicos disponibles".
- [ ] Si la API falla: se muestra `Alert` de error con boton "Recargar".
- [ ] El estudiante puede hacer clic en un programa para seleccionarlo.
- [ ] Al seleccionar programa, el boton "Continuar con este programa" se habilita.

### CUS02 — Consultar cursos disponibles

- [ ] Desde `/programas`, al presionar "Continuar" navega a `/cursos-disponibles`.
- [ ] Si no hay sesion iniciada: muestra alerta "Sin sesion activa" con enlace a inicio.
- [ ] Si no hay programa seleccionado: muestra alerta "Sin programa seleccionado".
- [ ] Se ejecutan las 3 validaciones en paralelo con indicadores de carga.

#### CUS02-1-1 — Cursos del ciclo previo
- [ ] Si el estudiante tiene ciclo previo: se listan cursos con notas.
- [ ] Si todos los cursos tienen nota >= 13: muestra mensaje verde "Aprobados".
- [ ] Si hay cursos desaprobados (< 13): muestra lista roja con los cursos y notas.
- [ ] Si es estudiante nuevo (sin ciclo previo): muestra "No hay ciclo previo registrado".

#### CUS02-1-2 — Dependencias de cursos
- [ ] Si cumple todos los prerrequisitos: mensaje verde.
- [ ] Si faltan cursos previos: lista roja con curso faltante.

#### CUS02-2 — Disponibilidad de vacantes
- [ ] Si hay vacantes: mensaje verde con cantidad de secciones disponibles.
- [ ] Si no hay vacantes: mensaje rojo "No hay vacantes disponibles".
- [ ] Se listan las secciones con capacidad, matriculados y vacantes.

#### Resultado final
- [ ] Si alguna validacion falla: alerta de bloqueo roja con motivo especifico.
- [ ] Si todas pasan: alerta verde "Puedes matricularte" + botones para continuar.

### CUS02-3 — Encuesta de interes (opcional)

- [ ] Boton "Responder encuesta de interes (opcional)" navega a `/encuesta`.
- [ ] Si no hay ciclo seleccionado: alerta "Faltan datos".
- [ ] Se cargan los cursos del ciclo en checkboxes.
- [ ] El estudiante puede marcar/desmarcar cursos favoritos.
- [ ] Puede escribir un comentario opcional.
- [ ] Boton "Guardar respuestas" envia datos a la API.
- [ ] Si guarda correctamente: muestra "Gracias por tu tiempo" + boton para continuar.
- [ ] Boton "Saltar encuesta" redirige a `/confirmar-matricula` sin guardar nada.

### CUS03 — Confirmar matricula

- [ ] Si no hay sesion: alerta "Sin sesion activa".
- [ ] Se muestra selector de secciones con radio buttons.
- [ ] Cada seccion muestra: codigo, salon, capacidad, vacantes, monto.
- [ ] Al seleccionar una seccion: se muestra resumen con monto.
- [ ] Checkbox "Quiero que me avisen sobre mi matricula" funcional.
- [ ] Boton "Confirmar Matricula":
  - [ ] Se deshabilita si no hay seccion seleccionada.
  - [ ] Muestra estado de carga mientras reserva.
  - [ ] Si es exito: muestra confirmacion con ID de matricula, estado RESERVADA, monto.
  - [ ] Si falla: alerta de error con boton para reintentar.

### CUS03-3 — Avisar al estudiante (opcional)
- [ ] Despues de reservar, aparece opcion "Si, quiero que me avisen".
- [ ] Al presionar: registra aviso, muestra confirmacion.
- [ ] Si ya se marco antes de reservar: el aviso ya deberia estar activo.

### CUS05 — Realizar pago

- [ ] Desde la confirmacion, "Ir a pagar ahora" navega a `/pago`.
- [ ] Si no hay matricula seleccionada: alerta "Sin matricula".
- [ ] Carga automaticamente los datos del pago con `matriculaId` del contexto.
- [ ] Muestra: nombre del estudiante, ID de matricula, monto grande.
- [ ] **Modo simulacion activo** (panel amarillo con 3 botones):
  - [ ] "Simular Pago Exitoso": redirige a `/pago/exito?session_id=...`
  - [ ] "Simular Rechazado": redirige a `/pago/error?motivo=rechazo`
  - [ ] "Simular Error Pasarela": redirige a `/pago/error?motivo=error_pasarela`
- [ ] **Modo Stripe real** (cuando `VITE_MODO_SIMULACION_STRIPE=false`):
  - [ ] Boton "Pagar S/ X.XX ahora" redirige a Stripe Checkout.

#### CUS05-1 — Generar monto a pagar
- [ ] El monto mostrado coincide con el de la reserva.
- [ ] La moneda mostrada es PEN.

### Pago Exitoso

- [ ] Recibe `?session_id` en la URL.
- [ ] Muestra "Validando tu pago..." con spinner.
- [ ] Si validacion OK: muestra "Pago Exitoso" + estado MATRICULADA + boton "Aceptar".
- [ ] Si validacion falla: muestra "Pago no confirmado" + boton "Intentar de nuevo".
- [ ] Si no hay `session_id`: muestra "Sin sesion de pago".

### Pago Error

- [ ] Muestra mensaje de error segun el motivo (`rechazo` o `error_pasarela`).
- [ ] Botones funcionales: "Intentar de nuevo", "Volver a la reserva", "Volver al inicio".

### CUS04 — Dashboard Administrativo

- [ ] La pagina `/admin` carga sin errores.
- [ ] Muestra spinner mientras carga datos.
- [ ] Si falla la carga: alerta de error.
- [ ] Tabla "Historial de Reservas":
  - [ ] Columnas: ID, Estudiante, DNI, Seccion, Programa/Ciclo, Fecha, Estado, Monto.
  - [ ] Estados con badges de color (amarillo=RESERVADA, verde=MATRICULADA, rojo=ANULADA).
  - [ ] Si no hay datos: "No hay reservas registradas".
- [ ] Tabla "Matriculas Concluidas":
  - [ ] Columnas similares + estado de pago.
  - [ ] Estados de pago con badges (verde=VALIDADO, amarillo=PENDIENTE, rojo=RECHAZADO).
  - [ ] Si no hay datos: "No hay matriculas concluidas".
- [ ] Boton "Recargar" actualiza ambas tablas.

---

## Pruebas de navegacion y estado

- [ ] Iniciar sesion → seleccionar programa → validaciones → encuesta (opcional) → confirmar matricula → pagar → exito → volver al inicio. **Todo en una sola secuencia sin recargar la pagina.**
- [ ] Al cerrar sesion desde cualquier pagina, se limpian todos los datos del contexto.
- [ ] Si se recarga la pagina en medio del flujo, los datos del contexto se pierden (esperado en V1, no hay persistencia localStorage).
- [ ] Navegar directamente a `/pago` sin matricula muestra alerta de error apropiada.
- [ ] Navegar directamente a `/confirmar-matricula` sin sesion muestra alerta.
- [ ] Navegar directamente a `/encuesta` sin ciclo muestra alerta.
- [ ] Navegar a una ruta inexistente (`/cualquiercosa`) muestra pagina 404.

---

## Pruebas de UI/UX minimas (funcionalidad)

- [ ] Todos los botones tienen estado `disabled` durante operaciones de carga.
- [ ] Los formularios no se pueden enviar vacios o con datos invalidos.
- [ ] Las tablas del admin tienen scroll horizontal en pantallas pequenas (responsive).
- [ ] No hay errores de consola (warnings de React son aceptables en desarrollo).
- [ ] El build de produccion (`npm run build`) completa sin errores de TypeScript.

---

## Pruebas de errores del diagrama de secuencia

| Situacion | Resultado esperado | Estado |
|-----------|-------------------|--------|
| Sin programas activos | Alerta amarilla "No hay programas" | ⬜ |
| Estudiante sin ciclo previo | Mensaje informativo, no bloquea | ⬜ |
| Cursos desaprobados (<13) | Alerta roja + lista de cursos | ⬜ |
| Faltan prerrequisitos | Alerta roja + lista de faltantes | ⬜ |
| Sin vacantes disponibles | Alerta roja "No hay vacantes" | ⬜ |
| Reserva falla (error de BD) | Alerta roja + sugerencia reintentar | ⬜ |
| Pago rechazado | Pagina `/pago/error` + boton reintentar | ⬜ |
| Error de pasarela | Pagina `/pago/error` + mensaje de ticket | ⬜ |

---

## Comandos de verificacion automatica

```bash
# Verificar que TypeScript compila sin errores
npm run build

# Verificar lint (si esta configurado)
npm run lint
```

---

## Notas para cuando el backend este listo

Cuando se conecte el backend real (Fase 10), actualizar este documento:

1. Reemplazar los datos mock (`SELECCIONES_MOCK`) por datos reales.
2. Probar que la API responde correctamente en cada endpoint.
3. Verificar que los errores del backend se muestran correctamente en los `Alert`.
4. Probar con datos reales de la base de datos de Hostinger.
5. Validar que las transacciones (reserva + evento + historial) son atomicas.

---

*Documento de pruebas para InstitutoSoyKio V1. Funcionalidad primero, apariencia despues.*
