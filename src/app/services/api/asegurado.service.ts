import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersonaService } from './persona.service';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * AseguradoService manages all operations related to insured persons (asegurados) data.
 * This includes creating, updating, retrieving, and managing related functionalities
 * such as notifications and access control.
 *
 * Inherits from: PersonaService
 *
 */
@Injectable()
export class AseguradoService extends PersonaService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of AseguradoService.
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

  // ============================================
  //               GET Requests
  // ============================================

  /**
   * Checks if a code exists for a given person.
   * @param persona Object containing the person data.
   * @returns An Observable emitting whether the code exists.
   */
  public existsCode(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}asegurado/existscode`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves an insured person by their ID.
   * @param asegurado Object containing the insured person ID.
   * @returns An Observable emitting the insured person data.
   */
  public getAseguradoById(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}asegurado/getaseguradobyid`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves a list of insured persons who need expiration date reminders.
   * @returns An Observable emitting the list of insured persons with expiration dates.
   */
  public getAseguradoExpireDatesAdvise(): Observable<any> {
    return this._http
      .get<any>(`${this.url}asegurado/getaseguradoexpiredatesadvise`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all insured persons.
   * @returns An Observable emitting the list of all insured persons.
   */
  public getAllAsegurados(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}asegurado/getallasegurados`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all active insured persons.
   * @returns An Observable emitting the list of active insured persons.
   */
  public getAllActiveAsegurados(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}asegurado/getallactiveasegurados`)
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Inserts a new insured person record.
   * @param asegurado Object containing the insured person data to be inserted.
   * @returns An Observable emitting the response after insertion.
   */
  public insertAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}asegurado/insertasegurado`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Inserts multiple insured person records.
   * @param asegurados Array containing the insured persons data to be inserted.
   * @returns An Observable emitting the response after insertion.
   */
  public insertMultiAsegurado(data: any[]): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}asegurado/insertmultiasegurado`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //              PUT Requests
  // ============================================

  /**
   * Updates an existing insured person record.
   * @param asegurado Object containing the updated insured person data.
   * @returns An Observable emitting the response after the update.
   */
  public updateAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}asegurado/updateasegurado`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates multiple insured person records.
   * @param asegurados Array containing the updated insured persons data.
   * @returns An Observable emitting the response after the update.
   */
  public updateMultiAsegurado(data: any[]): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}asegurado/updatemultiasegurado`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates an insured person record.
   * @param asegurado Object containing the insured person ID and activation status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateDisactivateAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}asegurado/activateordisactivateasegurado`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates push notifications for an insured person.
   * @param asegurado Object containing the insured person ID and notification status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateDisactivatePushNotif(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}asegurado/activateordisactivatepushnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates email notifications for an insured person.
   * @param asegurado Object containing the insured person ID and notification status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateDisactivateEmailNotif(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}asegurado/activateordisactivateemailnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Locks or unlocks access for an insured person.
   * @param asegurado Object containing the insured person ID and access status.
   * @returns An Observable emitting the response after the operation.
   */
  public lockUnlockAccess(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}asegurado/lockunlockaccess`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //     Methods using Super (PersonaService)
  // ============================================

  /**
   * Adds an insured person as a person record in the system.
   * @param asegurado Object containing the insured person data.
   * @returns An Observable emitting the response after the operation.
   */
  public addAseguradoAsPersona(data: any): Observable<any> {
    return super.addPersona(data);
  }

  /**
   * Checks if a DNI (National Identity Document) exists for any person in the system.
   * @param asegurado Object containing the DNI to be checked.
   * @returns An Observable emitting a boolean indicating whether the DNI exists.
   */
  public existsDni(data: any): Observable<boolean> {
    return super.existsDni(data);
  }

  /**
   * Checks if an email exists for any person in the system.
   * @param asegurado Object containing the email to be checked.
   * @returns An Observable emitting a boolean indicating whether the email exists.
   */
  public existsEmail(data: any): Observable<boolean> {
    return super.existsEmail(data);
  }

  /**
   * Retrieves a person by their ID from the parent service.
   * @param persona Object containing the person ID.
   * @returns An Observable emitting the person data.
   */
  public getPersonaByIdd(data: any): Observable<any> {
    return super.getPersonaById(data);
  }
}
