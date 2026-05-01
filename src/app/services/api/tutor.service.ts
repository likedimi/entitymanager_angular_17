import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersonaService } from './persona.service';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * TutorService provides services related to the management of tutors in the system.
 * This service handles operations like retrieving, inserting, updating, and activating/deactivating
 * tutor data. It extends the PersonaService, inheriting its functionalities for managing persona-level data.
 *
 * Inherits from: PersonaService
 */
@Injectable()
export class TutorService extends PersonaService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Delay for service operations, used if needed for specific tasks.
   */
  private delay: number;

  /**
   * Creates an instance of TutorService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   */
  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    super(_http, _configService);
    this.url = this._configService.getConfigProperty('url');
    this.delay = 1500;
  }

  // ============================================
  //               GET Requests
  // ============================================

  /**
   * Retrieves a list of all tutors.
   * @returns An Observable emitting an array of all tutors.
   */
  public getAllTutors(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}tutor/getalltutors`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves a list of all active tutors.
   * @returns An Observable emitting an array of active tutors.
   */
  public getAllActiveTutors(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}tutor/getallactivetutors`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all active tutors associated with a specific course.
   * @param curso_matricula Object containing the course data.
   * @returns An Observable emitting an array of active tutors for the course.
   */
  public getAllactiveTutorsOfGivenCourse(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}tutor/getallactivetutorsofgivencourse`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all tutors associated with a specific course.
   * @param param Object containing the course data.
   * @returns An Observable emitting an array of tutors for the course.
   */
  public getAllTutorsOfCourse(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}tutor/getalltutorsofcourse`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves a tutor by their ID.
   * @param tutor Object containing the tutor ID.
   * @returns An Observable emitting the retrieved tutor.
   */
  public getTutorById(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}tutor/gettutorbyid`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves the dependent children of a specific tutor.
   * @param param Object containing the tutor data.
   * @returns An Observable emitting an array of dependent children.
   */
  public getDependentChildren(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}tutor/getdependentchildren`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //               PUT Requests
  // ============================================

  /**
   * Activates or deactivates a tutor.
   * @param tutor Object containing the tutor data to activate/deactivate.
   * @returns An Observable emitting the server's response.
   */
  public activateDisactivateTutor(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}tutor/activateordisactivatetutor`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates push notifications for a tutor.
   * @param tutor Object containing the tutor data for push notifications.
   * @returns An Observable emitting the server's response.
   */
  public activateDisactivatePushNotif(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}tutor/activateordisactivatepushnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates email notifications for a tutor.
   * @param tutor Object containing the tutor data for email notifications.
   * @returns An Observable emitting the server's response.
   */
  public activateDisactivateEmailNotif(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}tutor/activateordisactivateemailnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Locks or unlocks access for a tutor.
   * @param tutor Object containing the tutor data for access control.
   * @returns An Observable emitting the server's response.
   */
  public lockUnlockAccess(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}tutor/lockunlockaccess`, data, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates an existing tutor's data in the database.
   * @param tutor Object containing the updated tutor data.
   * @returns An Observable emitting the server's response.
   */
  public updateTutor(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}tutor/updatetutor`, data, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Adds a new tutor as a persona.
   * @param tutor Object containing the tutor data to add.
   * @returns An Observable emitting the server's response.
   */
  public addTutorAsPersona(data: any): Observable<any> {
    return super.addPersona(data);
  }

  /**
   * Adds a new tutor.
   * @param tutor Object containing the tutor data to add.
   * @returns An Observable emitting the server's response.
   */
  public addTutor(data: any): Observable<any> {
    const body = JSON.stringify(data);
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post<any>(`${this.url}tutor/insertartutor`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //     Methods inherited from PersonaService
  // ============================================

  /**
   * Checks if a tutor with a specific DNI exists.
   * Inherited from PersonaService.
   * @param tutor Object containing the DNI to check.
   * @returns An Observable emitting a response indicating whether the DNI exists.
   */
  public existsDNI(data: any): Observable<any> {
    return super.existsDni(data);
  }

  /**
   * Checks if a tutor with a specific email exists.
   * Inherited from PersonaService.
   * @param tutor Object containing the email to check.
   * @returns An Observable emitting a response indicating whether the email exists.
   */
  public existsEmail(data: any): Observable<any> {
    return super.existsEmail(data);
  }
}
