import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersonaService } from './persona.service';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * UserService provides methods to manage user accounts and their associated
 * data, such as user permissions, login credentials, and other user-related
 * operations. This service extends PersonaService and inherits methods for
 * handling basic persona data.
 *
 * Inherits from: PersonaService
 *
 */
@Injectable()
export class UserService extends PersonaService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of UserService.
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
   * Retrieves all users from the system.
   * @returns An Observable emitting an array of users.
   */
  public getAllUsers(): Observable<any> {
    return this._http
      .get<any[]>(`${this.url}usr/getallusr`)
      .pipe(map((res) => res));
  }

  /**
   * Checks if a given username and password combination exists.
   * @param persona Object containing the username and password.
   * @returns An Observable emitting a boolean indicating if the username and password exist.
   */
  public existsUsrPass(persona: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    let params = new HttpParams().set('json', JSON.stringify(persona));
    return this._http
      .get<any>(`${this.url}usr/existsusrpass`, { params, headers })
      .pipe(map((res) => res));
  }

  /**
   * Checks if a DNI (Documento Nacional de Identidad) exists in the system.
   * @param user Object containing the DNI to check.
   * @returns An Observable emitting a boolean indicating if the DNI exists.
   */
  public existsDNI(user: any): Observable<any> {
    return super.existsDni(user);
  }

  /**
   * Checks if an email exists in the system.
   * @param user Object containing the email to check.
   * @returns An Observable emitting a boolean indicating if the email exists.
   */
  public existsEmail(user: any): Observable<any> {
    return super.existsEmail(user);
  }

  // ============================================
  //               PUT Requests
  // ============================================

  /**
   * Locks or unlocks access for a user.
   * @param usr Object containing user data to update.
   * @returns An Observable emitting the server's response.
   */
  public lockUnlockAccess(usr: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}usr/lockunlockaccess`, usr, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the password of a user.
   * @param usr Object containing the user data and new password.
   * @returns An Observable emitting the server's response.
   */
  public updateUsrPass(usr: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}usr/updateusrpass`, usr, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates user data in the system.
   * @param usr Object containing the user data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateUsrData(usr: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}usr/updateusrdata`, usr, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Adds or removes permissions for a user.
   * @param usr Object containing user data and permissions to update.
   * @returns An Observable emitting the server's response.
   */
  public addOrRemoveUsrPermissions(usr: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}usr/addorremoveusrpermissions`, usr, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //               POST Requests
  // ============================================

  /**
   * Adds a user as a persona in the system.
   * @param user Object containing the user data to add.
   * @returns An Observable emitting the server's response.
   */
  public addUserAsPersona(data: any): Observable<any> {
    return super.addPersona(data);
  }

  /**
   * Deactivates a user as administrator (sets is_admin = 0).
   * @param data Object containing { id_persona: number }
   * @returns An Observable emitting the server's response.
   */
  public deactivateAdmin(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}usr/deactivateadmin`, data, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Activates a user as administrator (sets is_admin = 1).
   * @param data Object containing { id_persona: number }
   * @returns An Observable emitting the server's response.
   */
  public activateAdmin(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}usr/activateadmin`, data, { headers })
      .pipe(map((res) => res));
  }
}
