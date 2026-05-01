import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * MailService handles operations related to sending various types of emails, including account activation,
 * password recovery, legal notifications, grade reports, and mass emails.
 */
@Injectable()
export class MailService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of MailService.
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
   * Sends an account activation email to a user.
   * @param persona Object containing the user's details.
   * @returns An Observable emitting the server's response.
   */
  public sendActivationAccountMail(data: any): Observable<any> {
    this.url = this._configService.getConfigProperty('url');
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/sendactivationaccountmail`, body, { headers })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Sends a password recovery email to a user.
   * @param param Object containing the necessary data for password recovery.
   * @returns An Observable emitting the server's response.
   */
  public sendRecoverPassEmail(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/insertrecoverpassemail`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Sends a legal notification email to an insured individual.
   * @param param Object containing the necessary data for the notification.
   * @returns An Observable emitting the server's response.
   */
  public senedLegalInsuredEmail(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/senedlegalinsuredemail`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Sends a grade report email to a student.
   * @param param Object containing the necessary data for the grade report.
   * @returns An Observable emitting the server's response.
   */
  public sendStudientGradeReport(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/insertstudientgradereportmail`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends a massive email to multiple recipients.
   * @param param Object containing the necessary data for the massive email.
   * @returns An Observable emitting the server's response.
   */
  public sendMassiveEmail(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/sendmassiveemail`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Resends a legal notification email to an insured individual.
   * @param param Object containing the necessary data for the notification.
   * @returns An Observable emitting the server's response.
   */
  public reSenedLegalInsuredEmail(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/resenedlegalinsuredemail`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Sends an email advising that an insured card has been received.
   * @param param Object containing the necessary data for the notification.
   * @returns An Observable emitting the server's response.
   */
  public sendInsuredCardRecivedAdvise(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/sendinsuredcardrecivedadvise`, body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
