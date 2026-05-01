import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * OrigenSeguroService provides services related to the management of insurance origin entities.
 * This service handles operations like retrieving all origins, checking for existing origins by various criteria,
 * and managing the insertion and updating of insurance origin data.
 */
@Injectable()
export class OrigenSeguroService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of OrigenSeguroService.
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
  //               GET Requests
  // ============================================

  /**
   * Retrieves a list of all insurance origins.
   * @returns An Observable emitting an array of insurance origins.
   */
  public getAllOrigenSeguro(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}origenseguro/getallorigenseguro`)
      .pipe(map((res) => res));
  }

  /**
   * Checks if a specific insurance origin exists based on the given data.
   * @param origen_seguro Object containing the insurance origin details to check.
   * @returns An Observable emitting a response indicating whether the origin exists.
   */
  public existsOrigenSeguro(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}origenseguro/existsorigenseguro`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Checks if an insurance origin exists based on its code.
   * @param origen_seguro Object containing the insurance origin code to check.
   * @returns An Observable emitting a response indicating whether the origin code exists.
   */
  public existsCodigoOrigenSeguro(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}origenseguro/existscodigoorigenseguro`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Inserts a new insurance origin into the database.
   * @param origen_seguro Object containing the insurance origin data to insert.
   * @returns An Observable emitting the server's response.
   */
  public insertOrigenSeguro(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}origenseguro/insertorigenseguro`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //               PUT Requests
  // ============================================

  /**
   * Updates an existing insurance origin in the database.
   * @param origen_seguro Object containing the updated insurance origin data.
   * @returns An Observable emitting the server's response.
   */
  public updateOrigenSeguro(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}origenseguro/updateorigenseguro`, body, { headers })
      .pipe(map((res) => res));
  }
}
