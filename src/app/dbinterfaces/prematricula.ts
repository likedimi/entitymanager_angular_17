/**
 * Interfaces para el sistema de prematrícula escolar
 */

// Estados posibles de una solicitud
export type EstadoSolicitud = 'PENDIENTE' | 'RESUELTA';

// Estados posibles de un alumno en la prematrícula
export type EstadoAlumnoPrematricula =
  | 'PENDIENTE'
  | 'ASIGNADO'
  | 'LISTA_ESPERA'
  | 'MATRICULADO';

// Sexo
export type Sexo = 'M' | 'F';

/**
 * Configuración de prematrícula por curso académico
 */
export interface PrematriculaConfig {
  id_config: number;
  id_curso_matricula: number;
  codigo_curso?: string;
  fecha_ini?: Date | string;
  fecha_fin?: Date | string;
  puntos_socio: number;
  puntos_asegurado: number;
  puntos_por_hermano: number;
  factor_nota: number;
  anyos_antiguedad: number;
  asistencia: number;
  residencia_local: number;
  penalizacion_deuda: number;
}

/**
 * Datos de persona base (tutor o alumno)
 */
export interface DatosPersona {
  dni: string;
  nombre: string;
  apellido1: string;
  apellido2?: string;
  direccion: string;
  poblacion: string;
  cod_post: string;
  provincia: string;
  email?: string;
  tel: string;
  tel2?: string;
  fecha_nacimiento: Date | string;
  sexo: Sexo;
}

/**
 * Datos del tutor en la solicitud
 */
export interface DatosTutor extends DatosPersona {
  id_tutor?: number;
  es_tutor_existente?: boolean;
  foto?: string;
}

/**
 * Datos del alumno en la prematrícula
 */
export interface DatosAlumnoPrematricula extends DatosPersona {
  id_alumno?: number;
  es_alumno_existente?: boolean;
  id_nivel?: number;
  foto?: string;
  nivel_maximo_superado?: boolean;
  ultimo_nivel_cursado?: string;
}

/**
 * Solicitud principal de prematrícula
 */
export interface PrematriculaSolicitud {
  id_solicitud?: number;
  localizador?: string;
  id_curso_matricula: number;

  // Datos del tutor
  id_tutor?: number;
  tutor_dni: string;
  tutor_nombre: string;
  tutor_apellido1: string;
  tutor_apellido2?: string;
  tutor_direccion: string;
  tutor_poblacion: string;
  tutor_cod_post: string;
  tutor_provincia: string;
  tutor_email: string;
  tutor_tel: string;
  tutor_tel2?: string;
  tutor_fecha_nacimiento: Date | string;
  tutor_sexo: Sexo;

  // Estado
  estado?: EstadoSolicitud;
  observaciones_centro?: string;

  // Metadatos
  ip_solicitud?: string;
  fecha_solicitud?: Date | string;
  fecha_modificacion?: Date | string;
  fecha_validacion?: Date | string;
  observaciones_solicitante?: string;
  id_usr_trans?: number;

  // Relaciones
  alumnos?: PrematriculaAlumno[];
}

/**
 * Alumno incluido en una solicitud de prematrícula
 */
export interface PrematriculaAlumno {
  id_prematricula_alumno?: number;
  id_solicitud?: number;

  // Referencia si existe
  id_alumno?: number;

  // Datos del alumno
  alumno_dni: string;
  alumno_nombre: string;
  alumno_apellido1: string;
  alumno_apellido2?: string;
  alumno_direccion: string;
  alumno_poblacion: string;
  alumno_cod_post: string;
  alumno_provincia: string;
  alumno_email?: string;
  alumno_tel: string;
  alumno_tel2?: string;
  alumno_fecha_nacimiento: Date | string;
  alumno_sexo: Sexo;

  // Nivel
  id_nivel?: number;

  // Estado y puntuación
  estado_alumno?: EstadoAlumnoPrematricula;
  puntuacion_alumno?: number;
  orden_lista?: number;

  es_alumno_existente?: boolean;

  // Plaza asignada (automática)
  id_clase_asignada?: number;
  codigo_clase_asignada?: string;
  codigo_nivel?: string;
  horario_asignado?: string;

  // Plaza asignada manualmente (tiene prioridad sobre id_clase_asignada)
  id_clase_manual?: number;

  observaciones_centro?: string;
  fecha_alta?: Date | string;

  // Relaciones
  preferencias_horario?: PrematriculaPreferenciaHorario[];
}

/**
 * Preferencia de horario/clase seleccionada
 */
export interface PrematriculaPreferenciaHorario {
  id_preferencia?: number;
  id_prematricula_alumno?: number;
  orden_preferencia: number;
  id_clase: number;
  clase_nombre?: string;
  horario_descripcion?: string;
  modalidad?: 'ENTRE_SEMANA' | 'FIN_SEMANA';
  fecha_alta?: Date | string;
}

/**
 * Clase disponible con información de horario
 */
export interface ClaseDisponible {
  id_clase: number;
  codigo_clase: string;
  id_nivel: number;
  codigo_nivel: string;
  modalidad: 'ENTRE_SEMANA' | 'FIN_SEMANA';
  horario: string;
}

/**
 * Resultado de búsqueda de tutor
 */
export interface BusquedaTutorResult {
  encontrado: boolean;
  tutor?: DatosTutor;
  alumnos_asociados?: DatosAlumnoPrematricula[];
  solicitudes_previas?: PrematriculaSolicitud[];
}

/**
 * Resultado de búsqueda de alumno
 */
export interface BusquedaAlumnoResult {
  encontrado: boolean;
  alumno?: DatosAlumnoPrematricula;
  tutor_asociado?: DatosTutor;
}

/**
 * Datos para identificar tutor (búsqueda sin autenticación)
 */
export interface IdentificacionTutor {
  dni?: string;
  telefono?: string;
  email?: string;
  fecha_nacimiento?: Date | string;
}

/**
 * Solicitud completa para envío
 */
export interface SolicitudPrematriculaCompleta {
  id_curso_matricula: number;
  tutor: DatosTutor;
  alumnos: Array<{
    datos: DatosAlumnoPrematricula;
    preferencias_horario: PrematriculaPreferenciaHorario[];
  }>;
  aceptacion_terminos: boolean;
  aceptacion_privacidad: boolean;
}

/**
 * Respuesta del servidor al registrar solicitud
 */
export interface RegistroSolicitudResponse {
  success: boolean;
  localizador?: string;
  id_solicitud?: number;
  mensaje?: string;
  errores?: string[];
}

/**
 * Pasos del wizard de prematrícula
 */
export type PasoPrematricula =
  | 'seleccion_idioma'
  | 'inicio'
  | 'busqueda_localizador'
  | 'identificacion_tutor'
  | 'estado_solicitud'
  | 'datos_tutor'
  | 'lista_alumnos'
  | 'datos_alumno'
  | 'preferencias_horario'
  | 'resumen'
  | 'confirmacion';

/**
 * Estado del wizard
 */
export interface EstadoWizardPrematricula {
  paso_actual: PasoPrematricula;
  paso_numero: number;
  total_pasos: number;
  puede_retroceder: boolean;
  puede_avanzar: boolean;
  es_edicion: boolean;
  localizador_existente?: string;
}
