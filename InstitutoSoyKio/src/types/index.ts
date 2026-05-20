// Tipos globales derivados del schema SQL de InstitutoSoyKio
// Estos tipos reflejan las entidades de la base de datos `soykio`

// ─── Actores ───────────────────────────────────────────────────────

export interface Estudiante {
  estudiante_id: number;
  dni: string;
  nombres: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
  fecha_registro: string; // ISO 8601
}

export interface Administrativo {
  administrativo_id: number;
  dni: string;
  nombres: string;
  apellidos: string;
  correo: string;
  activo: boolean;
}

// ─── Catalogo Academico ──────────────────────────────────────────

export interface ProgramaTecnico {
  programa_id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export interface CicloAcademico {
  ciclo_id: number;
  programa_id: number;
  numero_ciclo: number;
  nombre: string;
  activo: boolean;
}

export interface Curso {
  curso_id: number;
  codigo: string;
  nombre: string;
  activo: boolean;
}

export interface CicloCurso {
  ciclo_curso_id: number;
  ciclo_id: number;
  curso_id: number;
  orden_en_ciclo: number;
}

export interface CursoPrerrequisito {
  curso_id: number;
  curso_prerrequisito_id: number;
}

// ─── Oferta Academica (Secciones) ─────────────────────────────────

export interface PeriodoAcademico {
  periodo_id: number;
  codigo: string;
  nombre: string;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
}

export interface Salon {
  salon_id: number;
  codigo: string;
  nombre: string;
  capacidad_maxima: number;
  activo: boolean;
}

export interface SeccionCiclo {
  seccion_id: number;
  ciclo_id: number;
  periodo_id: number;
  salon_id: number;
  codigo: string;
  monto_matricula: number;
  estado: 'ABIERTA' | 'CERRADA';
  fecha_creacion: string;
}

export interface HorarioSeccion {
  horario_id: number;
  seccion_id: number;
  dia_semana: 'LUNES' | 'MARTES' | 'MIERCOLES' | 'JUEVES' | 'VIERNES' | 'SABADO' | 'DOMINGO';
  hora_inicio: string;
  hora_fin: string;
}

// ─── Matriculas ────────────────────────────────────────────────────

export type EstadoMatricula = 'RESERVADA' | 'MATRICULADA' | 'ANULADA';
export type OrigenRegistro = 'CUS03' | 'CUS05';

export interface Matricula {
  matricula_id: number;
  estudiante_id: number;
  seccion_id: number;
  estado: EstadoMatricula;
  origen_registro: OrigenRegistro;
  quiere_aviso: boolean;
  monto_total: number;
  fecha_reserva: string;
  fecha_matricula: string | null;
  fecha_actualizacion: string;
}

export type EstadoCursoMatricula = 'EN_CURSO' | 'APROBADO' | 'DESAPROBADO' | 'RETIRADO';

export interface MatriculaCurso {
  matricula_curso_id: number;
  matricula_id: number;
  ciclo_curso_id: number;
  estado_curso: EstadoCursoMatricula;
  nota_final: number | null;
  fecha_cierre: string | null;
}

export type TipoEventoMatricula =
  | 'RESERVA_REGISTRADA'
  | 'MATRICULA_CONFIRMADA'
  | 'PAGO_VALIDADO'
  | 'PAGO_RECHAZADO'
  | 'AVISO_SOLICITADO'
  | 'AVISO_ENVIADO'
  | 'ERROR_REGISTRADO';

export interface MatriculaEvento {
  matricula_evento_id: number;
  matricula_id: number;
  tipo_evento: TipoEventoMatricula;
  detalle: string | null;
  fecha_evento: string;
}

// ─── Pagos ─────────────────────────────────────────────────────────

export type EstadoPago = 'PENDIENTE' | 'VALIDADO' | 'RECHAZADO' | 'ERROR';
export type PasarelaPago = 'STRIPE';

export interface Pago {
  pago_id: number;
  matricula_id: number;
  pasarela: PasarelaPago;
  stripe_payment_intent_id: string | null;
  stripe_checkout_session_id: string | null;
  monto: number;
  moneda: string;
  estado: EstadoPago;
  mensaje_pasarela: string | null;
  fecha_creacion: string;
  fecha_validacion: string | null;
}

// ─── Notificaciones ──────────────────────────────────────────────

export type CanalNotificacion = 'EMAIL' | 'SMS' | 'SISTEMA';
export type EstadoNotificacion = 'PENDIENTE' | 'ENVIADA' | 'FALLIDA';

export interface NotificacionEstudiante {
  notificacion_id: number;
  estudiante_id: number;
  matricula_id: number;
  canal: CanalNotificacion;
  asunto: string;
  mensaje: string;
  estado: EstadoNotificacion;
  fecha_creacion: string;
  fecha_envio: string | null;
}

// ─── Encuestas ───────────────────────────────────────────────────

export interface EncuestaInteres {
  encuesta_id: number;
  estudiante_id: number;
  ciclo_id: number;
  comentario_general: string | null;
  fecha_respuesta: string;
}

export interface EncuestaInteresCurso {
  encuesta_id: number;
  ciclo_curso_id: number;
}

// ─── Errores ─────────────────────────────────────────────────────

export interface ErrorSistema {
  error_id: number;
  ticket_codigo: string;
  caso_uso_codigo: string;
  matricula_id: number | null;
  mensaje_usuario: string;
  detalle_tecnico: string | null;
  fecha_registro: string;
}

// ─── Vistas (para referencia en frontend) ─────────────────────────

export interface ProgramaCicloCursoView {
  programa_id: number;
  programa_codigo: string;
  programa_nombre: string;
  ciclo_id: number;
  ciclo_numero: number;
  ciclo_nombre: string;
  curso_id: number;
  curso_codigo: string;
  curso_nombre: string;
}

export interface VacantesPorSeccionView {
  seccion_id: number;
  seccion_codigo: string;
  salon_id: number;
  salon_nombre: string;
  capacidad_maxima: number;
  matriculados: number;
  vacantes_disponibles: number;
}

export interface HorariosDisponiblesView {
  seccion_id: number;
  seccion_codigo: string;
  ciclo_nombre: string;
  curso_nombre: string;
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
  salon_nombre: string;
  vacantes_disponibles: number;
  monto_matricula: number;
}

// ─── DTOs de entrada/salida del frontend ─────────────────────────

export interface CrearMatriculaDTO {
  estudiante_id: number;
  seccion_id: number;
  monto_total: number;
}

export interface CrearPagoDTO {
  matricula_id: number;
  monto: number;
  moneda?: string;
}

export interface CrearEncuestaDTO {
  estudiante_id: number;
  ciclo_id: number;
  comentario_general?: string;
  cursos_favoritos: number[]; // ciclo_curso_id
}

// ─── Respuestas genericas de la API ────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}
