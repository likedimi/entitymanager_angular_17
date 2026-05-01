import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * CursoService handles all operations related to course enrollment (curso matricula).
 * This includes creating, updating, retrieving, and managing courses and their states.
 */
@Injectable()
export class CursoService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});
  private delay: number;

  /**
   * Creates an instance of CursoService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   */
  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
    this.delay = 500;
  }

  // ============================================
  //               GET Requests
  // ============================================

  /**
   * Retrieves the actual course active in the current date.
   * @returns An Observable emitting the list of active courses.
   */
  public getActualCourse(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/existsactivecourseincurrentdate`)
      .pipe(map((res) => res));
  }

  /**
   * Checks if there is any active course on the current date.
   * @returns An Observable emitting a boolean indicating if an active course exists.
   */
  public existsActiveCourseInCurrentDate(): Observable<any> {
    return this._http
      .get<any>(`${this.url}cursomatricula/existsactivecourseincurrentdate`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves course enrollment information for a specific date.
   * @param curso_matricula Object containing the course date details.
   * @returns An Observable emitting the course enrollment information.
   */
  public getCursoMatriculaOfDate(curso_matricula: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    let params = new HttpParams().set('json', JSON.stringify(curso_matricula));
    return this._http
      .get<any>(`${this.url}cursomatricula/getcursomatriculaofdate`, {
        params,
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all course enrollment records.
   * @returns An Observable emitting the list of all course enrollments.
   */
  public getAllCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/getallcursomatricula`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all course without materias.
   * @returns An Observable emitting the list of all course.
   */
  public getCoursesWithoutMaterias(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/getcourseswithoutmaterias`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all course without temas.
   * @returns An Observable emitting the list of all course.
   */
  public getCoursesWithoutTemas(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/getcourseswithouttemas`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves the current course enrollment records.
   * @returns An Observable emitting the list of current course enrollments.
   */
  public getCurrentCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/getcurrentcursomatricula`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves future course enrollment records.
   * @returns An Observable emitting the list of future course enrollments.
   */
  public getFutureCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/getfuturecursomatricula`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all active course enrollment records.
   * @returns An Observable emitting the list of all active course enrollments.
   */
  public getAllActiveCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}cursomatricula/getallactivecursomatricula`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves course enrollment information by course ID.
   * @param tarifa Object containing the course ID details.
   * @returns An Observable emitting the course enrollment information.
   */
  public getCursoMatriculaByIdCursoMatricula(tarifa: any): Observable<any[]> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    let params = new HttpParams().set('json', JSON.stringify(tarifa));
    return this._http
      .get<
        any[]
      >(`${this.url}cursomatricula/getcursomatriculabyidcursomatricula`, { params, headers })
      .pipe(map((res) => res));
  }

  /**
   * Checks if there are overlapping dates for a course enrollment.
   * @param curso_matricula Object containing the course enrollment details.
   * @returns An Observable emitting a boolean indicating if overlapping dates exist.
   */
  public existsOverlapDates(curso_matricula: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    let params = new HttpParams().set('json', JSON.stringify(curso_matricula));
    return this._http
      .get<any>(`${this.url}cursomatricula/existsoverlapdates`, {
        params,
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Inserts a new course enrollment record.
   * @param curso_matricula Object containing the course enrollment data to be inserted.
   * @returns An Observable emitting the response after insertion.
   */
  public insertCursoMatricula(curso_matricula: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post<any>(
        `${this.url}cursomatricula/insertcursomatricula`,
        curso_matricula,
        { headers }
      )
      .pipe(map((res) => res));
  }

  // ============================================
  //               PUT Requests
  // ============================================

  /**
   * Updates an existing course enrollment record.
   * @param curso_matricula Object containing the updated course enrollment data.
   * @returns An Observable emitting the response after the update.
   */
  public updateCursoMatricula(curso_matricula: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}cursomatricula/updatecursomatricula`,
        curso_matricula,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates a course enrollment record.
   * @param curso_matricula Object containing the course ID and activation status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateDisactivateCursoMatricula(
    curso_matricula: any
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}cursomatricula/activateordisactivatecursomatricula`,
        curso_matricula,
        { headers }
      )
      .pipe(map((res) => res));
  }
}
