# InstitutoSoyKio API — Backend PHP 8.2

> Servidor API REST para el sistema de matriculas InstitutoSoyKio.
> Conecta con la base de datos MySQL de Hostinger.

## Requisitos

- PHP 8.2 o superior (Hostinger ya lo incluye en la mayoria de planes).
- MySQL/MariaDB (ya configurado en Hostinger).
- Opcional: Composer (para instalar `stripe/stripe-php` en el futuro).

## Credenciales

Copiar `.env.example` a `.env` y completar con los datos reales:

```
DB_HOST=tu_host_mysql
DB_PORT=3306
DB_NAME=tu_base_de_datos
DB_USER=tu_usuario
DB_PASSWORD=tu_password
```

> **IMPORTANTE:** El archivo `.env` NO debe subirse a Git. Ya esta protegido por `.htaccess`.

## Despliegue en Hostinger

1. Comprimir la carpeta `api/` (sin `vendor/` si no usas Composer) en un ZIP.
2. Subir el ZIP a Hostinger via cPanel → Administrador de Archivos, o FTP.
3. Extraer en la carpeta deseada (ej. `public_html/api/` o `public_html/` si es solo API).
4. Si subes a `public_html/api/`, las URLs seran:
   ```
   https://tudominio.com/api/vistas/programas-ciclos-cursos
   https://tudominio.com/api/matriculas
   https://tudominio.com/api/admin/reservas
   ```
5. Asegurar que el archivo `.env` este presente con las credenciales correctas.

## URLs del Frontend

Actualizar en `InstitutoSoyKio/.env`:

```
VITE_API_BASE_URL=https://tudominio.com/api
```

## Endpoints disponibles

| Metodo | Endpoint | Descripcion |
|--------|----------|-------------|
| GET | `/vistas/programas-ciclos-cursos` | Programas, ciclos y cursos |
| POST | `/estudiantes` | Registrar nuevo estudiante |
| GET | `/estudiantes/:id` | Consultar estudiante |
| GET | `/estudiantes/:id/historial` | Historial del estudiante |
| GET | `/estudiantes/:id/prerrequisitos` | Prerrequisitos del ciclo |
| GET | `/secciones/vacantes?cicloId=X` | Vacantes por ciclo |
| GET | `/ciclos/:id/cursos-encuesta` | Cursos para encuesta |
| POST | `/encuestas` | Guardar encuesta |
| POST | `/matriculas` | Crear reserva |
| PATCH | `/matriculas/:id/aviso` | Solicitar aviso |
| GET | `/matriculas/:id` | Consultar matricula |
| GET | `/pagos/datos?matriculaId=X` | Datos del pago |
| POST | `/pagos/simular-exito` | Simular pago exitoso |
| POST | `/pagos/simular-rechazo` | Simular rechazo |
| POST | `/pagos/simular-error` | Simular error de pasarela |
| GET | `/pagos/validar?session_id=X` | Validar estado de pago |
| GET | `/admin/reservas` | Historial de reservas |
| GET | `/admin/matriculas` | Matriculas concluidas |

## Seguridad

- **Prepared Statements** en PDO para evitar SQL Injection.
- **CORS** habilitado para peticiones del frontend.
- Archivo `.env` protegido por `.htaccess`.

## Simulacion de Stripe

Los endpoints `/pagos/simular-*` permiten probar todo el flujo de pago sin credenciales reales de Stripe. Insertan registros reales en las tablas `pagos`, `matricula_eventos` y actualizan `matriculas.estado`.

Para activar Stripe real en el futuro:
1. Instalar `stripe/stripe-php` via Composer.
2. Implementar `POST /pagos/checkout-session` usando la API de Stripe.
3. El frontend no necesita cambios.

---

*Backend PHP 8.2 para InstitutoSoyKio V1.*
