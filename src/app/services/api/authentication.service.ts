import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * AuthenticationService handles all authentication-related operations,
 * such as user login, token management, and token validation.
 */
@Injectable()
export class AuthenticationService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of AuthenticationService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   */
  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ============================================
  //      Token Management Methods (localStorage)
  // ============================================

  /**
   * Checks if a user is logged in by verifying the presence of a token.
   * @returns A boolean indicating whether a user is logged in.
   */
  public userLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  /**
   * Removes the authentication token from localStorage.
   * @returns void
   */
  public removeToken(): void {
    return localStorage.removeItem('token');
  }

  /**
   * Retrieves the authentication token from localStorage.
   * @returns The stored token as a string.
   */
  public getToken(): string | null {
    return localStorage.getItem('token');
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Authenticates a user based on provided credentials.
   * @param persona Object containing the user's credentials.
   * @returns An Observable emitting the authentication response.
   */
  public authenticate(persona: any): Observable<any> {
    this.url = this._configService.getConfigProperty('url'); // Necessary to ensure correct URL before making request
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post(this.url + 'authentication/authenticate', persona, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //              GET Requests
  // ============================================
  public verify2faCode(code: string, userId: number): Observable<any> {
    this.url = this._configService.getConfigProperty('url');
    const body = JSON.stringify({ code, id_persona: userId });
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post(this.url + 'authentication/verify-2fa', body, { headers })
      .pipe(map((res) => res));
  }

  public setup2fa(userId: number): Observable<any> {
    this.url = this._configService.getConfigProperty('url');
    const body = JSON.stringify({ id_persona: userId });
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post(this.url + 'authentication/setup-2fa', body, { headers })
      .pipe(map((res) => res));
  }

  public activate2fa(
    userId: number,
    code: string,
    secret: string
  ): Observable<any> {
    this.url = this._configService.getConfigProperty('url');
    const body = JSON.stringify({ id_persona: userId, code, secret });
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post(this.url + 'authentication/activate-2fa', body, { headers })
      .pipe(map((res) => res));
  }
}
