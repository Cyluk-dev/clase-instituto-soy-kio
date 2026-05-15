# Diagrama de secuencia - SoyKio

Este documento representa los diagramas de secuencia del sistema SoyKio segun `CasosDeUso.json`, los diagramas de actividad `CUS01` a `CUS05` y el esquema SQL de `DataBase`.

## Flujo principal del estudiante

```mermaid
sequenceDiagram
    autonumber
    actor Estudiante
    participant UI as Interfaz SoyKio
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio
    participant Stripe as Stripe

    Estudiante->>UI: Presiona "ver programas tecnicos"
    UI->>Sistema: Solicitar programas tecnicos
    Sistema->>BD: Consultar programas_tecnicos, ciclos_academicos y ciclo_cursos

    alt Existen programas
        BD-->>Sistema: Programas, ciclos y cursos
        Sistema-->>UI: Lista organizada por ciclos
        UI-->>Estudiante: Renderiza programas disponibles
    else No existen programas
        BD-->>Sistema: Sin programas activos
        Sistema-->>UI: Alerta de programas no disponibles
        UI-->>Estudiante: Muestra alerta
    end

    Estudiante->>UI: Selecciona programa de interes
    UI->>Sistema: Consultar cursos disponibles por ciclo

    par Verificar avance academico
        Sistema->>BD: Obtener cursos y notas del estudiante
        BD-->>Sistema: Historial academico
        Sistema->>Sistema: Validar cursos del ciclo previo con nota >= 13
    and Consultar dependencias
        Sistema->>BD: Obtener prerrequisitos de cursos del siguiente ciclo
        BD-->>Sistema: Dependencias de cursos
        Sistema->>Sistema: Comparar prerrequisitos con cursos aprobados
    and Validar vacantes
        Sistema->>BD: Obtener salones, capacidad y matriculas activas
        BD-->>Sistema: Vacantes por seccion
        Sistema->>Sistema: Descartar secciones sin cupo
    end

    alt Cumple prerrequisitos y hay vacantes
        Sistema->>BD: Obtener cursos, ciclos y horarios disponibles
        BD-->>Sistema: Oferta disponible
        Sistema-->>UI: Cursos, ciclos y opcion de encuesta
        UI-->>Estudiante: Muestra cursos y ciclos disponibles
        opt Estudiante responde encuesta de interes
            Estudiante->>UI: Selecciona cursos favoritos y comentario
            UI->>Sistema: Registrar encuesta
            Sistema->>BD: Insertar encuestas_interes y encuesta_interes_cursos
            BD-->>Sistema: Encuesta guardada
            Sistema-->>UI: Gracias por tu tiempo
        end
        Estudiante->>UI: Elige ciclo
        UI->>Sistema: Confirmar matricula
        Sistema->>BD: Obtener datos del estudiante y seccion
        Sistema->>BD: Reservar vacante en matriculas
        BD-->>Sistema: Matricula reservada
        Sistema->>BD: Registrar evento RESERVA_REGISTRADA
        BD-->>Sistema: Historial actualizado
        Sistema-->>UI: Matricula registrada como reserva

        opt Estudiante solicita aviso
            Estudiante->>UI: Confirma que desea ser avisado
            UI->>Sistema: Registrar solicitud de aviso
            Sistema->>BD: Actualizar quiere_aviso y crear notificacion
            BD-->>Sistema: Aviso pendiente
            Sistema-->>UI: Aviso registrado
        end

        Sistema-->>UI: Habilitar boton "pagar ahora"
        Estudiante->>UI: Presiona "pagar ahora"
        UI->>Sistema: Iniciar pago de matricula
        Sistema->>BD: Obtener matricula reservada y monto_total
        BD-->>Sistema: Datos de pago
        Sistema->>Stripe: Enviar datos de pago
        Stripe-->>Sistema: Resultado de validacion

        alt Pago validado
            Sistema->>BD: Registrar pago VALIDADO
            Sistema->>BD: Cambiar matricula a MATRICULADA
            Sistema->>BD: Registrar eventos PAGO_VALIDADO y MATRICULA_CONFIRMADA
            BD-->>Sistema: Matricula concluida
            Sistema-->>UI: Pago correcto
            UI-->>Estudiante: Muestra confirmacion
        else Pago no valido o error
            Sistema->>BD: Registrar pago RECHAZADO o ERROR
            Sistema->>BD: Registrar evento PAGO_RECHAZADO o ERROR_REGISTRADO
            BD-->>Sistema: Intento registrado
            Sistema-->>UI: Pago no valido, intentar de nuevo
            UI-->>Estudiante: Muestra alerta
        end
    else No cumple prerrequisitos
        Sistema-->>UI: Alertas de cursos desaprobados o prerrequisitos faltantes
        UI-->>Estudiante: Muestra alertas
    else No hay vacantes
        Sistema-->>UI: Alerta "no tenemos vacantes actualmente"
        UI-->>Estudiante: Muestra alerta
    end
```

## CUS01 - Mostrar programas tecnicos

```mermaid
sequenceDiagram
    autonumber
    actor Estudiante
    participant UI as Interfaz SoyKio
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio

    Estudiante->>UI: Presiona "ver programas tecnicos"
    UI->>Sistema: Solicitar lista de programas y ciclos
    Sistema->>BD: Consultar programas_tecnicos activos
    Sistema->>BD: Consultar ciclos_academicos y ciclo_cursos

    alt Hay programas
        BD-->>Sistema: Lista de programas con ciclos
        Sistema->>Sistema: Agrupar programas por ciclos academicos
        Sistema-->>UI: Lista completa organizada
        UI-->>Estudiante: Visualiza programas
    else No hay programas
        BD-->>Sistema: Sin resultados
        Sistema-->>UI: Alerta de programas no disponibles
        UI-->>Estudiante: Muestra alerta
    end
```

## CUS02 - Consultar cursos disponibles por ciclo

```mermaid
sequenceDiagram
    autonumber
    actor Estudiante
    participant UI as Interfaz SoyKio
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio

    Estudiante->>UI: Selecciona programa
    UI->>Sistema: Consultar cursos por ciclo

    par CUS02-1 Verificar prerrequisitos
        Sistema->>BD: Consultar matricula_cursos e historial academico
        BD-->>Sistema: Cursos cursados y notas
        Sistema->>BD: Consultar curso_prerrequisitos
        BD-->>Sistema: Cursos previos requeridos
        Sistema->>Sistema: Evaluar nota >= 13 y requisitos concluidos
    and CUS02-2 Validar vacantes
        Sistema->>BD: Consultar secciones_ciclo, salones y matriculas activas
        BD-->>Sistema: Capacidad y ocupacion
        Sistema->>Sistema: Descartar salones llenos
    end

    alt Cumple requisitos y hay vacantes
        Sistema->>BD: Consultar vw_horarios_disponibles y vw_programas_ciclos_cursos
        BD-->>Sistema: Cursos, ciclos y horarios disponibles
        Sistema-->>UI: Oferta disponible
        UI-->>Estudiante: Muestra ciclos y cursos
        UI-->>Estudiante: Muestra opcion de responder encuesta
    else Tiene cursos desaprobados
        Sistema-->>UI: Alerta de cursos desaprobados
        UI-->>Estudiante: Muestra alerta
    else Faltan prerrequisitos
        Sistema-->>UI: Alerta con cursos previos faltantes
        UI-->>Estudiante: Muestra alerta
    else No hay vacantes
        Sistema-->>UI: Alerta de vacantes no disponibles
        UI-->>Estudiante: Muestra alerta
    end
```

## CUS02-3 - Seleccionar cursos de interes

```mermaid
sequenceDiagram
    autonumber
    actor Estudiante
    participant UI as Interfaz SoyKio
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio

    Estudiante->>UI: Presiona "quiero responder unas preguntas"
    UI->>Sistema: Obtener cursos del siguiente ciclo
    Sistema->>BD: Consultar ciclo_cursos del ciclo siguiente
    BD-->>Sistema: Cursos disponibles
    Sistema-->>UI: Preguntas y cursos para encuesta
    UI-->>Estudiante: Muestra cursos favoritos, comentario y boton skip

    alt Responde preguntas
        Estudiante->>UI: Selecciona cursos favoritos y comenta
        UI->>Sistema: Guardar respuestas
        Sistema->>BD: Insertar encuestas_interes
        Sistema->>BD: Insertar encuesta_interes_cursos
        BD-->>Sistema: Respuesta guardada
    else Presiona skip
        Estudiante->>UI: Salta pregunta actual
        UI->>Sistema: Omitir respuesta
    end

    Sistema-->>UI: Gracias por tu tiempo
    UI-->>Estudiante: Muestra confirmacion
```

## CUS03 - Confirmar matricula

```mermaid
sequenceDiagram
    autonumber
    actor Estudiante
    participant UI as Interfaz SoyKio
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio

    Estudiante->>UI: Elige ciclo disponible
    UI->>Sistema: Confirmar matricula
    Sistema->>BD: Obtener estudiante y seccion seleccionada
    BD-->>Sistema: Datos validados
    Sistema->>BD: Insertar matricula en estado RESERVADA

    alt Reserva registrada
        BD-->>Sistema: Matricula reservada
        Sistema->>BD: Registrar evento RESERVA_REGISTRADA
        BD-->>Sistema: Historial de reserva actualizado
        Sistema-->>UI: Matricula registrada correctamente
        UI-->>Estudiante: Solicita si desea aviso

        alt Quiere aviso
            Estudiante->>UI: Solicita aviso de matricula
            UI->>Sistema: Registrar aviso
            Sistema->>BD: Actualizar quiere_aviso
            Sistema->>BD: Insertar notificaciones_estudiante
            Sistema->>BD: Registrar evento AVISO_SOLICITADO
            BD-->>Sistema: Aviso registrado
            Sistema-->>UI: Aviso creado
            UI-->>Estudiante: Confirma aviso
        else No quiere aviso
            Estudiante->>UI: Continua sin aviso
            UI-->>Estudiante: Muestra reserva generada
        end
    else Error al reservar
        BD-->>Sistema: Error de registro
        Sistema->>BD: Insertar errores_sistema
        Sistema-->>UI: Alerta de error
        UI-->>Estudiante: Muestra mensaje de reintento
    end
```

## CUS04 - Ver matricula desde administracion

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Area Administrativa
    participant UI as Dashboard administrativo
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio

    Admin->>UI: Presiona "ver matriculas"
    UI->>Sistema: Solicitar historiales
    Sistema->>BD: Consultar vw_historial_reservas
    BD-->>Sistema: Historial de reservas
    Sistema->>BD: Consultar vw_historial_matriculas
    BD-->>Sistema: Historial de matriculas concluidas
    Sistema-->>UI: Historiales consolidados
    UI-->>Admin: Renderiza reservas y matriculas
```

## CUS05 - Realizar pago

```mermaid
sequenceDiagram
    autonumber
    actor Estudiante
    participant UI as Interfaz SoyKio
    participant Sistema as Sistema SoyKio
    database BD as Base de datos SoyKio
    participant Stripe as Stripe

    Sistema->>BD: Obtener matricula reservada
    BD-->>Sistema: Matricula y monto_total
    Sistema-->>UI: Habilitar boton "pagar ahora"
    UI-->>Estudiante: Muestra accion de pago

    Estudiante->>UI: Presiona "pagar ahora"
    UI->>Sistema: Generar pago
    Sistema->>BD: Consultar datos de estudiante, matricula y monto
    BD-->>Sistema: Datos para Stripe
    Sistema->>Stripe: Enviar datos de pago
    Stripe-->>Sistema: Validacion de pago

    alt Pago validado
        Sistema->>BD: Insertar pago VALIDADO
        Sistema->>BD: Actualizar matricula a MATRICULADA
        Sistema->>BD: Registrar eventos PAGO_VALIDADO y MATRICULA_CONFIRMADA
        BD-->>Sistema: Pago y matricula confirmados
        Sistema-->>UI: Pago correcto
        UI-->>Estudiante: Renderiza confirmacion y boton aceptar
        Estudiante->>UI: Presiona aceptar
        UI->>Sistema: Regresar a inicio
    else Pago no valido
        Sistema->>BD: Insertar pago RECHAZADO
        Sistema->>BD: Registrar evento PAGO_RECHAZADO
        BD-->>Sistema: Intento registrado
        Sistema-->>UI: Pago no valido
        UI-->>Estudiante: Permite intentar de nuevo
    else Error de pasarela
        Sistema->>BD: Insertar pago ERROR
        Sistema->>BD: Insertar errores_sistema
        BD-->>Sistema: Error registrado
        Sistema-->>UI: Ha sucedido un error, intentalo de nuevo
        UI-->>Estudiante: Muestra alerta
    end
```

## Trazabilidad con la base de datos

- `CUS01`: usa `programas_tecnicos`, `ciclos_academicos`, `cursos`, `ciclo_cursos` y `vw_programas_ciclos_cursos`.
- `CUS02`: usa `matricula_cursos`, `curso_prerrequisitos`, `salones`, `secciones_ciclo`, `horarios_seccion`, `vw_cursos_aprobados_estudiante`, `vw_dependencias_cursos`, `vw_vacantes_por_seccion` y `vw_horarios_disponibles`.
- `CUS02-3`: usa `encuestas_interes` y `encuesta_interes_cursos`.
- `CUS03`: usa `estudiantes`, `matriculas`, `matricula_eventos`, `notificaciones_estudiante` y `errores_sistema`.
- `CUS04`: usa `vw_historial_reservas` y `vw_historial_matriculas`.
- `CUS05`: usa `matriculas`, `pagos`, `matricula_eventos`, `errores_sistema` y la pasarela `Stripe`.
