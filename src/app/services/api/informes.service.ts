import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * InformesService handles all operations related to generating reports.
 * This service provides endpoints for fetching data needed for PDF and Excel reports
 * across different modules: Education, Members, Insured, and Accounting.
 */
@Injectable()
export class InformesService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ============================================
  //         INFORMES DE EDUCACIÓN
  // ============================================

  /**
   * Retrieves enrolled students list for a specific course.
   * Used for: "Lista de estudiantes" report
   * @param data Object containing id_curso_matricula
   * @returns Observable with student data (dni, codigo, nombre, clase, horario, contacto_tutor)
   */
  public getListaEstudiantesMatriculados(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getlistaestudiantesmatriculados`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves payment/debt status by tutor for a specific course.
   * Used for: "Estado de pagos/deudas" report
   * @param data Object containing id_curso_matricula
   * @returns Observable with tutor payment data (tutor, pagado, pendiente, vencido)
   */
  public getEstadoPagosTutores(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getestadopagostutores`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves attendance report for a specific course.
   * Used for: "Asistencia" report
   * @param data Object containing id_curso_matricula and optional date range
   * @returns Observable with attendance data (ausencias, retrasos, justificadas)
   */
  public getInformeAsistencia(data: {
    id_curso_matricula: number;
    fecha_inicio?: string;
    fecha_fin?: string;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getinformeasistencia`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves grades report for all students in a course.
   * Used for: "Calificaciones" report
   * @param data Object containing id_curso_matricula
   * @returns Observable with grades data by subject
   */
  public getInformeCalificaciones(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getinformecalificaciones`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves individual student report card.
   * Used for: "Boletín individual" report
   * @param data Object containing id_alumno and id_curso_matricula
   * @returns Observable with student's final grades
   */
  public getBoletinIndividual(data: {
    id_alumno: number;
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getboletinindividual`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves class roster with photos.
   * Used for: "Listado de clase" report
   * @param data Object containing id_clase
   * @returns Observable with class students data including photo
   */
  public getListadoClase(data: { id_clase: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getlistadoclase`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all classes with occupancy data for a course.
   * Used for: "Listado de clases" report with occupancy chart
   * @param data Object containing id_curso_matricula
   * @returns Observable with classes data (codigo, nivel, horario, capacidad, matriculados, ocupacion)
   */
  public getListadoClases(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getlistadoclases`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves detailed class list with students grouped by class.
   * Used for: "Listado de Clases Detallado" report with students per class
   * @param data Object containing id_curso_matricula
   * @returns Observable with classes with students, summary by level, gender distribution
   */
  public getListadoClasesDetallado(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getlistadoclasesdetallado`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves payment status report for tutors.
   * Used for: "Estado de Pagos" report with tutor payment details
   * @param data Object containing id_curso_matricula
   * @returns Observable with tutors, children, payment status, summary and charts
   */
  public getEstadoPagos(data: { id_curso_matricula: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getestadopagos`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves payment history for a specific tutor.
   * Used for: "Historial de Pagos" report with detailed payment records
   * @param data Object containing id_curso_matricula and id_tutor
   * @returns Observable with tutor info, payment history, children, summary
   */
  public getHistorialPagos(data: {
    id_curso_matricula: number;
    id_tutor: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/gethistorialpagos`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves tutors with pending debt.
   * Used for: "Deuda Vencida" report - tutors with unpaid amounts
   * @param data Object containing id_curso_matricula
   * @returns Observable with tutors with debt, children, summary, distribution
   */
  public getDeudaVencida(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getdeudavencida`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves attendance statistics.
   * Used for: "Asistencia" report - attendance by class, student, period
   * @param data Object containing id_curso_matricula, optionally id_clase and id_evaluacion
   * @returns Observable with summary, by class, top absences, by month, by day of week
   */
  public getAsistencia(data: {
    id_curso_matricula: number;
    id_clase?: number;
    id_evaluacion?: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getasistencia`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves advanced attendance statistics.
   * Used for: "Estadísticas de Asistencia" report - by subject, evaluation, level, alerts
   * @param data Object containing id_curso_matricula
   * @returns Observable with summary, by subject, by evaluation, by level, critical students, alerts
   */
  public getEstadisticasAsistencia(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getestadisticasasistencia`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves comprehensive grade statistics.
   * Used for: "Calificaciones" report - academic performance analytics
   * @param data Object containing id_curso_matricula, optionally id_evaluacion
   * @returns Observable with summary, by evaluation, by subject, by class, top students, alerts
   */
  public getCalificaciones(data: {
    id_curso_matricula: number;
    id_evaluacion?: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getcalificaciones`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves enrollment summary by class.
   * Used for: "Resumen de matrículas" report
   * @param data Object containing id_curso_matricula
   * @returns Observable with enrollment vs capacity data per class
   */
  public getResumenMatriculas(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getresumenmatriculas`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves payment history for a specific tutor.
   * Used for: "Historial de pagos" report
   * @param data Object containing id_tutor and id_curso_matricula
   * @returns Observable with payment movements
   */
  public getHistorialPagosTutor(data: {
    id_tutor: number;
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/gethistorialpagotutor`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves students with overdue debt.
   * Used for: "Alumnos con deuda vencida" report
   * @param data Object containing id_curso_matricula
   * @returns Observable with delinquent students list
   */
  public getAlumnosDeudaVencida(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getalumnosdeudavencida`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves enrollment certificate data for a student.
   * Used for: "Certificado de matrícula" report
   * @param data Object containing id_alumno and id_curso_matricula
   * @returns Observable with enrollment certificate data
   */
  public getCertificadoMatricula(data: {
    id_alumno: number;
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/getcertificadomatricula`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends report cards (boletines) to all students of a course/class via email and WhatsApp.
   * The PDFs are generated in the backend and queued for sending.
   * @param data Object containing id_curso_matricula and optionally id_clase (0 = all classes)
   * @returns Observable with queue status (total_alumnos, emails_en_cola, whatsapp_en_cola)
   */
  public enviarBoletinesMasivo(data: {
    id_curso_matricula: number;
    id_clase?: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/enviarboletinesmasivo`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends report card (boletin) to a single student's tutor via email and WhatsApp.
   * The PDF is generated in the backend and queued for sending.
   * @param data Object containing id_curso_matricula and id_alumno
   * @returns Observable with queue status
   */
  public enviarBoletinIndividual(data: {
    id_curso_matricula: number;
    id_alumno: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informes/enviarboletinindividual`, body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
