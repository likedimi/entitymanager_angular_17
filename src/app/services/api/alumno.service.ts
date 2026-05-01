import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersonaService } from './persona.service';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * AlumnoService manages all operations related to student (alumno) data.
 * This includes creating, updating, retrieving, and deleting student records,
 * as well as managing related functionalities such as notifications and tutor assignments.
 *
 * Inherits from: PersonaService
 */
@Injectable()
export class AlumnoService extends PersonaService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of AlumnoService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   */
  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    super(_http, _configService);
    this.url = this._configService.getConfigProperty('url');
  }

  /* */

  // ============================================
  //               GET Requests
  // ============================================

  /**
   * Retrieves a student by their ID.
   * @param alumno Object containing the student ID.
   * @returns An Observable emitting the student data.
   */
  public getAlumnoById(alumno: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(alumno);
    return this._http
      .post<any>(`${this.url}alumno/getalumnobyid`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves a student's tutor by the student ID.
   * @param alumno Object containing the student ID.
   * @returns An Observable emitting the tutor data.
   */
  public getTutorByIdAlumno(alumno: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(alumno);
    return this._http
      .post<any>(`${this.url}alumno/gettutorbyidalumno`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Checks if a student is allowed to enroll.
   * @param alumno Object containing the student data.
   * @returns An Observable emitting the result of the enrollment check.
   */
  public allowStudientInscription(alumno: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(alumno);
    return this._http
      .post<any>(`${this.url}alumno/allowstudientinscription`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all active students.
   * @returns An Observable emitting the list of active students.
   */
  public getAllActiveAlumnos(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}alumno/getallactivealumnos`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all students (active and inactive).
   * @returns An Observable emitting the list of all students.
   */
  public getAllAlumnos(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}alumno/getallalumnos`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all active students in a specific course.
   * @param alumno Object containing the course ID.
   * @returns An Observable emitting the list of active students in the course.
   */
  public getAllActiveAlumnosOfCourse(alumno: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(alumno);
    return this._http
      .post<any>(`${this.url}alumno/getallactivealumnosofcourse`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves active students who do not have an active tutor.
   * @returns An Observable emitting the list of active students without an active tutor.
   */
  public getActiveStudientsWithoutActiveTutor(): Observable<any> {
    return this._http
      .get<any>(`${this.url}alumno/getactivestudientswithoutactivetutor`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves active students who are not assigned to any subject.
   * @returns An Observable emitting the list of active students without any subject.
   */
  public getActiveAlumnosWithoutAnySubject(): Observable<any> {
    return this._http
      .get<any>(`${this.url}alumno/getactivealumnoswithanysubject`)
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Adds a new student record.
   * @param alumno Object containing the student data to be added.
   * @returns An Observable emitting the response after insertion.
   */
  public addAlumno(alumno: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(alumno);
    return this._http
      .post<any>(`${this.url}alumno/insertaralumno`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //              PUT Requests
  // ============================================

  /**
   * Updates an existing student record.
   * @param alumno Object containing the updated student data.
   * @returns An Observable emitting the response after the update.
   */
  public updateAlumno(alumno: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(alumno);
    return this._http
      .put<any>(`${this.url}alumno/updatealumno`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates a student record.
   * @param alumno Object containing the student ID and activation status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateDisactivateAlumno(alumno: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(alumno);
    return this._http
      .put<any>(`${this.url}alumno/activateordisactivatealumno`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates push notifications for a student.
   * @param alumno Object containing the student ID and notification status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateOrDisactivatePushNotif(alumno: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(alumno);
    return this._http
      .put<any>(`${this.url}alumno/activateordisactivatepushnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates email notifications for a student.
   * @param alumno Object containing the student ID and notification status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateOrDisactivateEmailNotif(alumno: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(alumno);
    return this._http
      .put<any>(`${this.url}alumno/activateordisactivateemailnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Locks or unlocks access for a student.
   * @param alumno Object containing the student ID and access status.
   * @returns An Observable emitting the response after the operation.
   */
  public lockUnlockAccess(alumno: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(alumno);
    return this._http
      .put<any>(`${this.url}alumno/lockunlockaccess`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Assigns a tutor to a student.
   * @param param Object containing the student ID and tutor ID.
   * @returns An Observable emitting the response after the operation.
   */
  public assignTutorToStudient(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}alumno/assigntutortostudient`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //     Methods using Super (PersonaService)
  // ============================================

  /**
   * Adds a student as a person record in the system.
   * @param alumno Object containing the student data.
   * @returns An Observable emitting the response after the operation.
   */
  public addAlumnoAsPersona(alumno: any): Observable<any> {
    return super.addPersona(alumno);
  }

  /**
   * Checks if a DNI (National Identity Document) exists for any person in the system.
   * @param alumno Object containing the DNI to be checked.
   * @returns An Observable emitting a boolean indicating whether the DNI exists.
   */
  public existsDNI(alumno: any): Observable<boolean> {
    return super.existsDni(alumno);
  }

  /**
   * Checks if an email exists for any person in the system.
   * @param alumno Object containing the email to be checked.
   * @returns An Observable emitting a boolean indicating whether the email exists.
   */
  public existsEmail(alumno: any): Observable<boolean> {
    return super.existsEmail(alumno);
  }

  /**
   * Retrieves all active students UNION with prematricula students (not yet registered).
   * @param data Object containing id_curso_matricula.
   * @returns An Observable emitting the list of students.
   */
  public getAlumnosPrematricula(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}alumno/getalumnosprematricula`, body, { headers })
      .pipe(map((res) => res));
  }
}
