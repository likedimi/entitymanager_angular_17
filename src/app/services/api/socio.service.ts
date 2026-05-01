import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersonaService } from './persona.service';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * SocioService provides services related to the management of socios (members) in the system.
 * This service handles operations like retrieving, inserting, updating, and activating/deactivating
 * member data. It extends the PersonaService, inheriting its functionalities for managing persona-level data.
 *
 * Inherits from: PersonaService
 */
@Injectable()
export class SocioService extends PersonaService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of SocioService.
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
   * Retrieves a list of all active socios.
   * @returns An Observable emitting an array of active socios.
   */
  public getAllActiveSocios(): Observable<any> {
    return this._http
      .get<any>(`${this.url}socio/getallactivesocios`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves a list of all socios.
   * @returns An Observable emitting an array of all socios.
   */
  public getAllSocios(): Observable<any> {
    return this._http
      .get<any[]>(`${this.url}socio/getallsocios`)
      .pipe(map((res) => res));
  }

  /**
   * Retrieves socios associated with a specific year.
   * @param param Object containing the year.
   * @returns An Observable emitting the list of socios for the year.
   */
  public getSociosOfYear(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}socio/getsociosofyear`, data, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves a socio by their ID.
   * @param socio Object containing the socio ID to retrieve.
   * @returns An Observable emitting the retrieved socio.
   */
  public getSocioById(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}socio/getsociobyid`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Checks if a socio with a specific code exists.
   * @param socio Object containing the socio data to check.
   * @returns An Observable emitting a response indicating whether the code exists.
   */
  public existsCode(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}socio/existscode`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //               PUT Requests
  // ============================================

  /**
   * Activates or deactivates a socio.
   * @param socio Object containing the socio data to activate/deactivate.
   * @returns An Observable emitting the server's response.
   */
  public activateDisactivateSocio(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}socio/activateordisactivatesocio`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates push notifications for a socio.
   * @param socio Object containing the socio data for push notifications.
   * @returns An Observable emitting the server's response.
   */
  public activateDisactivatePushNotif(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}socio/activateordisactivatepushnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates email notifications for a socio.
   * @param socio Object containing the socio data for email notifications.
   * @returns An Observable emitting the server's response.
   */
  public activateDisactivateEmailNotif(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}socio/activateordisactivateemailnotif`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Locks or unlocks access for a socio.
   * @param socio Object containing the socio data for access control.
   * @returns An Observable emitting the server's response.
   */
  public lockUnlockAccess(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}socio/lockunlockaccess`, data, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates an existing socio's data in the database.
   * @param socio Object containing the updated socio data.
   * @returns An Observable emitting the server's response.
   */
  public updateSocio(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}socio/updatesocio`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Adds a new socio as a persona.
   * @param socio Object containing the socio data to add.
   * @returns An Observable emitting the server's response.
   */
  public addSocioAsPersona(data: any): Observable<any> {
    return super.addPersona(data);
  }

  // ============================================
  //     Methods inherited from PersonaService
  // ============================================

  /**
   * Checks if a socio with a specific DNI exists.
   * Inherited from PersonaService.
   * @param socio Object containing the DNI to check.
   * @returns An Observable emitting a response indicating whether the DNI exists.
   */
  public existsDNI(data: any): Observable<any> {
    return super.existsDni(data);
  }

  /**
   * Checks if a socio with a specific email exists.
   * Inherited from PersonaService.
   * @param socio Object containing the email to check.
   * @returns An Observable emitting a response indicating whether the email exists.
   */
  public existsEmail(data: any): Observable<any> {
    return super.existsEmail(data);
  }
}
