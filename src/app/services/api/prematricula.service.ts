import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  PrematriculaConfig,
  PrematriculaSolicitud,
  PrematriculaAlumno,
  ClaseDisponible,
  BusquedaTutorResult,
  BusquedaAlumnoResult,
  IdentificacionTutor,
  SolicitudPrematriculaCompleta,
  RegistroSolicitudResponse
} from '../../dbinterfaces/prematricula';
import { System } from '../../dbinterfaces/system';

/**
 * Servicio para gestionar el proceso de prematrícula escolar.
 *
 * Este servicio maneja todas las operaciones relacionadas con:
 * - Configuración de prematrícula por curso
 * - Búsqueda e identificación de tutores y alumnos
 * - Registro y consulta de solicitudes
 * - Gestión de preferencias de horario
 *
 * NOTA: El período de prematrícula se obtiene de system.fecha_ini_prematricula
 * y system.fecha_fin_prematricula mediante SystemService.getSystemConf()
 */
@Injectable({
  providedIn: 'root'
})
export class PrematriculaService {
  public url: any = new BehaviorSubject<any>({});
  private jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(
    private _http: HttpClient,
    private _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // =============================================
  //           CONFIGURACIÓN DE PREMATRÍCULA
  // =============================================

  /**
   * Obtiene el próximo curso académico activo para prematrícula.
   *
   * Backend debe retornar:
   * - id_curso_matricula: number
   * - codigo_curso: string
   * - fecha_ini: string
   * - fecha_fin: string
   * - periodo_abierto: boolean
   * - fecha_ini_prematricula: string
   * - fecha_fin_prematricula: string
   */
  public getNextCourse(): Observable<{
    id_curso_matricula: number;
    codigo_curso: string;
    fecha_ini: string;
    fecha_fin: string;
    periodo_abierto: boolean;
    fecha_ini_prematricula?: string;
    fecha_fin_prematricula?: string;
  }> {
    return this._http
      .get<any>(this.url + 'prematricula/getnextcourse')
      .pipe(map((res) => res));
  }

  /**
   * Obtiene la configuración de prematrícula para un curso académico.
   *
   * @param data { id_curso_matricula: number }
   *
   * Backend debe retornar PrematriculaConfig con puntos y criterios
   */
  public getConfiguracion(data: {
    id_curso_matricula: number;
  }): Observable<PrematriculaConfig> {
    const body = JSON.stringify(data);
    return this._http
      .post<PrematriculaConfig>(
        this.url + 'prematricula/getconfiguracion',
        body,
        { headers: this.jsonHeaders }
      )
      .pipe(map((res) => res));
  }

  /**
   * Verifica si el período de prematrícula está abierto.
   * Utiliza las fechas de system.fecha_ini_prematricula y system.fecha_fin_prematricula
   *
   * Backend debe retornar:
   * - abierto: boolean
   * - fecha_inicio: string
   * - fecha_fin: string
   * - id_curso_matricula: number (curso activo para prematrícula)
   * - mensaje: string (si está cerrado, indicar motivo)
   */
  public verificarPeriodoAbierto(): Observable<{
    abierto: boolean;
    fecha_inicio?: string;
    fecha_fin?: string;
    id_curso_matricula?: number;
    mensaje?: string;
  }> {
    return this._http
      .get<any>(this.url + 'prematricula/verificarperiodoabierto')
      .pipe(map((res) => res));
  }

  // =============================================
  //        BÚSQUEDA POR LOCALIZADOR
  // =============================================

  /**
   * Busca una solicitud existente por su localizador.
   *
   * @param data { localizador: string }
   *
   * Backend debe retornar:
   * - Solicitud completa con tutor, alumnos y preferencias
   * - O error si no existe
   */
  public buscarPorLocalizador(data: {
    localizador: string;
  }): Observable<PrematriculaSolicitud> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/buscarporlocalizador', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //        IDENTIFICACIÓN DE TUTOR
  // =============================================

  /**
   * Identifica a un tutor usando datos clave (sin autenticación).
   * Se usa para tutores que ya existen en el sistema.
   *
   * @param data { telefono, email, fecha_nacimiento }
   *
   * Backend debe verificar que coincidan al menos 2 de los 3 datos.
   * Retorna:
   * - encontrado: boolean
   * - tutor: datos del tutor si existe
   * - alumnos_asociados: hijos del tutor que ya existen
   * - solicitudes_previas: solicitudes de prematrícula anteriores
   */
  public identificarTutor(
    data: IdentificacionTutor
  ): Observable<BusquedaTutorResult> {
    const body = JSON.stringify(data);
    return this._http
      .post<BusquedaTutorResult>(
        this.url + 'prematricula/identificartutor',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Obtiene la prematrícula existente de un tutor para el curso activo.
   *
   * @param data { id_tutor?: number, localizador?: string }
   *
   * Backend debe retornar:
   * - encontrado: boolean
   * - solicitud: PrematriculaSolicitud completa con alumnos y preferencias
   */
  public getPrematriculaExistente(data: {
    id_tutor?: number;
    localizador?: string;
  }): Observable<{ encontrado: boolean; solicitud?: PrematriculaSolicitud }> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getprematriculaexistente', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Busca un tutor por DNI.
   *
   * @param data { dni: string }
   *
   * Backend debe retornar:
   * - encontrado: boolean
   * - tutor: datos completos del tutor
   * - alumnos_asociados: array de alumnos vinculados
   */
  public buscarTutorPorDni(data: {
    dni: string;
  }): Observable<BusquedaTutorResult> {
    const body = JSON.stringify(data);
    return this._http
      .post<BusquedaTutorResult>(
        this.url + 'prematricula/buscartutorpordni',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Verifica si un DNI ya existe en el sistema como tutor.
   *
   * @param data { dni: string }
   *
   * Backend debe retornar:
   * - existe: boolean
   * - es_tutor: boolean
   * - id_persona: number (si existe)
   */
  public verificarDniTutor(data: {
    dni: string;
  }): Observable<{ existe: boolean; es_tutor: boolean; id_persona?: number }> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/verificardnitutor', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //        BÚSQUEDA DE ALUMNO
  // =============================================

  /**
   * Busca un alumno por DNI.
   *
   * @param data { dni: string }
   *
   * Backend debe retornar:
   * - encontrado: boolean
   * - alumno: datos completos del alumno
   * - tutor_asociado: tutor vinculado al alumno
   */
  public buscarAlumnoPorDni(data: {
    dni: string;
  }): Observable<BusquedaAlumnoResult> {
    const body = JSON.stringify(data);
    return this._http
      .post<BusquedaAlumnoResult>(
        this.url + 'prematricula/buscaralumnopordni',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Verifica si un DNI ya existe en el sistema como alumno.
   *
   * @param data { dni: string }
   *
   * Backend debe retornar:
   * - existe: boolean
   * - es_alumno: boolean
   * - id_persona: number (si existe)
   */
  public verificarDniAlumno(data: {
    dni: string;
  }): Observable<{ existe: boolean; es_alumno: boolean; id_persona?: number }> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/verificardnialumno', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //        CLASES Y HORARIOS DISPONIBLES
  // =============================================

  /**
   * Obtiene los horarios disponibles para un alumno.
   *
   * @param data {
   *   id_curso_matricula: number,
   *   id_alumno: number (0 para alumno nuevo)
   * }
   *
   * Backend retorna:
   * - horarios: Array con id_clase, modalidad (ENTRE_SEMANA/FIN_SEMANA), horario
   * - id_nivel: number
   * - nivel_nombre: string
   * - aprueba: boolean | null
   */
  public getClasesDisponibles(data: {
    id_curso_matricula: number;
    id_alumno: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getclasesdisponibles', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // calcularNivelPorEdad eliminado - el nivel ya no se calcula por edad

  /**
   * @deprecated Este método ya no se usa. El nivel se calcula en getClasesDisponibles.
   */
  public calcularNivelPorEdad(data: {
    fecha_nacimiento: Date | string;
    id_curso_matricula: number;
  }): Observable<{
    nivel_nombre: string;
    id_nivel: number;
    clases_disponibles: ClaseDisponible[];
  }> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/calcularniveloredad', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //        REGISTRO DE SOLICITUD
  // =============================================

  /**
   * Registra una nueva solicitud de prematrícula completa.
   *
   * @param data SolicitudPrematriculaCompleta con:
   * - id_curso_matricula: number
   * - tutor: DatosTutor (datos completos del tutor)
   * - alumnos: Array de { datos: DatosAlumnoPrematricula, preferencias_horario: [] }
   * - aceptacion_terminos: boolean
   * - aceptacion_privacidad: boolean
   *
   * Backend debe:
   * 1. Validar todos los datos
   * 2. Generar localizador único
   * 3. Crear/actualizar tutor si es necesario
   * 4. Crear/actualizar alumnos si es necesario
   * 5. Guardar preferencias de horario
   *
   * Retorna:
   * - success: boolean
   * - localizador: string
   * - id_solicitud: number
   * - mensaje: string
   * - errores: string[] (si hay errores)
   */
  public registrarSolicitud(
    data: SolicitudPrematriculaCompleta
  ): Observable<RegistroSolicitudResponse> {
    const body = JSON.stringify(data);
    return this._http
      .post<RegistroSolicitudResponse>(
        this.url + 'prematricula/registrarsolicitud',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Actualiza una solicitud existente (antes de ser validada).
   *
   * @param data { localizador: string, solicitud: SolicitudPrematriculaCompleta }
   *
   * Backend debe:
   * 1. Verificar que la solicitud existe y está en estado PENDIENTE
   * 2. Actualizar datos
   * 3. Registrar en historial
   */
  public actualizarSolicitud(data: {
    localizador: string;
    solicitud: SolicitudPrematriculaCompleta;
  }): Observable<RegistroSolicitudResponse> {
    const body = JSON.stringify(data);
    return this._http
      .put<RegistroSolicitudResponse>(
        this.url + 'prematricula/actualizarsolicitud',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Cancela una solicitud de prematrícula.
   *
   * @param data { localizador: string, motivo?: string }
   *
   * Backend debe:
   * 1. Verificar que la solicitud existe
   * 2. Cambiar estado a CANCELADA
   * 3. Registrar en historial
   */
  public cancelarSolicitud(data: {
    localizador: string;
    motivo?: string;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'prematricula/cancelarsolicitud', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //        CONSULTA DE SOLICITUDES
  // =============================================

  /**
   * Obtiene todas las solicitudes de un período.
   *
   * @param data { id_curso_matricula: number, estado?: EstadoSolicitud }
   *
   * Backend debe retornar array de PrematriculaSolicitud con alumnos
   */
  public getSolicitudesPorCurso(data: {
    id_curso_matricula: number;
    estado?: string;
  }): Observable<PrematriculaSolicitud[]> {
    const body = JSON.stringify(data);
    return this._http
      .post<PrematriculaSolicitud[]>(
        this.url + 'prematricula/getsolicitudesporperiodo',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Obtiene el detalle completo de una solicitud.
   *
   * @param data { id_solicitud: number }
   *
   * Backend debe retornar solicitud con:
   * - Datos del tutor
   * - Alumnos con preferencias de horario
   */
  public getSolicitudDetalle(data: {
    id_solicitud: number;
  }): Observable<PrematriculaSolicitud> {
    const body = JSON.stringify(data);
    return this._http
      .post<PrematriculaSolicitud>(
        this.url + 'prematricula/getsolicituddetalle',
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  // =============================================
  //        VALIDACIÓN (ADMIN)
  // =============================================

  /**
   * Valida una solicitud de prematrícula.
   *
   * @param data { id_solicitud: number, observaciones?: string }
   *
   * Backend debe cambiar estado a VALIDADA y registrar en historial
   */
  public validarSolicitud(data: {
    id_solicitud: number;
    observaciones?: string;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'prematricula/validarsolicitud', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Rechaza una solicitud de prematrícula.
   *
   * @param data { id_solicitud: number, motivo_rechazo: string }
   *
   * Backend debe cambiar estado a RECHAZADA y registrar en historial
   */
  public rechazarSolicitud(data: {
    id_solicitud: number;
    motivo_rechazo: string;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'prematricula/rechazarsolicitud', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //        UTILIDADES
  // =============================================

  /**
   * Genera un localizador único para pruebas/preview.
   * El backend generará el real al registrar.
   */
  public generarLocalizadorPreview(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Valida formato de DNI español.
   */
  public validarDNI(dni: string): boolean {
    const dniRegex = /^[0-9]{8}[A-Z]$/i;
    const nieRegex = /^[XYZ][0-9]{7}[A-Z]$/i;
    return dniRegex.test(dni) || nieRegex.test(dni);
  }

  /**
   * Valida formato de email.
   */
  public validarEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Revoca/elimina una solicitud de prematrícula.
   *
   * @param idSolicitud ID de la solicitud a revocar
   */
  public revocarSolicitud(idSolicitud: number): Observable<any> {
    const body = JSON.stringify({ id_solicitud: idSolicitud });
    return this._http
      .post<any>(this.url + 'prematricula/revocarsolicitud', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Valida formato de teléfono español.
   */
  public validarTelefono(telefono: string): boolean {
    const telefonoRegex = /^[6-9][0-9]{8}$/;
    return telefonoRegex.test(telefono.replace(/\s/g, ''));
  }

  /**
   * Calcula la edad a partir de fecha de nacimiento.
   */
  public calcularEdad(fechaNacimiento: Date | string): number {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  }

  // =============================================
  //        GESTIÓN DE PREMATRÍCULA (ADMIN)
  // =============================================

  /**
   * Obtiene el dashboard completo de prematrícula para un curso.
   * Incluye KPIs, clases con alumnos, lista de espera.
   *
   * @param data { id_curso_matricula: number }
   */
  public getDashboardPrematricula(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getdashboard', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Ejecuta el procedimiento de asignación automática de clases.
   *
   * @param data { id_curso_matricula: number }
   */
  public ejecutarAsignacionAutomatica(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/ejecutarasignacion', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Asigna manualmente una clase a un alumno de prematrícula.
   * Guarda en id_clase_manual para no perder la asignación automática.
   *
   * @param data { id_prematricula_alumno: number, id_clase_manual: number }
   */
  public asignarClaseManual(data: {
    id_prematricula_alumno: number;
    id_clase_manual: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'prematricula/asignarclasemanual', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Quita la asignación manual de un alumno (vuelve a la automática).
   *
   * @param data { id_prematricula_alumno: number }
   */
  public quitarClaseManual(data: {
    id_prematricula_alumno: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'prematricula/quitarclasemanual', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Obtiene el detalle completo de un alumno de prematrícula.
   * Incluye datos del alumno, tutor, hermanos, preferencias, desglose de puntos.
   *
   * @param data { id_prematricula_alumno: number, id_solicitud: number }
   */
  public getDetalleAlumnoPrematricula(data: {
    id_prematricula_alumno: number;
    id_solicitud: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getdetallealumno', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Actualiza las observaciones del centro para una solicitud.
   *
   * @param data { id_solicitud: number, observaciones_centro: string }
   */
  public actualizarObservacionesCentro(data: {
    id_solicitud: number;
    observaciones_centro: string;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'prematricula/actualizarobservacionescentro', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  // =============================================
  //           VALIDACIONES PÚBLICAS
  // =============================================

  /**
   * Verifica si un DNI ya existe en el sistema.
   * @param data { dni: string, id_persona: number }
   */
  public existsDni(data: { dni: string; id_persona: number }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/existsdni', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Verifica si un email ya existe en el sistema.
   * @param data { email: string, id_persona: number }
   */
  public existsEmail(data: {
    email: string;
    id_persona: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/existsemail', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Verifica si un alumno puede inscribirse según su edad.
   * @param data { fecha_nacimiento: string }
   */
  public allowStudientInscription(data: {
    fecha_nacimiento: string;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/allowstudientinscription', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }
}
