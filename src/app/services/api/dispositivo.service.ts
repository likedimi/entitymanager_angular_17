import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * DispositivoService handles operations related to devices, specifically
 * managing push notification data and registering notification tokens.
 */
@Injectable()
export class DispositivoService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of DispositivoService.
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
   * Retrieves push notification data for a specific student by ID.
   * @param persona Object containing the student's ID.
   * @returns An Observable emitting the push notification data.
   */
  public getPushNotificationDataByIdalumno(persona: any) {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    let params = new HttpParams().set('json', JSON.stringify(persona));
    return this._http
      .get<any>(`${this.url}dispositivo/getpushnotificationdatabyidalumno`, {
        params,
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Registers a push notification token for a specific student.
   * @param persona Object containing the student's ID and token information.
   * @returns An Observable emitting the server's response after registration.
   */
  public registerTokenNotificationPush(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'dispositivo/registertokennotificationpush', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }
}
