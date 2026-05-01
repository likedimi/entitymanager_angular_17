import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable, forkJoin } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ComunicadoService {
  public url: any = new BehaviorSubject<any>({});
  private jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public insertComunicado(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}comunicado/insertcomunicado`, body, { headers })
      .pipe(map((res) => res));
  }

  // =============================================
  //    COMUNICADO 1: Confirmación de Prematrícula
  // =============================================

  /**
   * Sends pre-enrollment confirmation via WhatsApp
   */
  public sendPreEnrollmentConfirmationWhatsApp(data: {
    id_solicitud: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}whatsapp/insertpreenrollmentconfirmationwhatsapp`,
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Sends pre-enrollment confirmation via Push notification
   */
  public sendPreEnrollmentConfirmationPush(data: {
    id_solicitud: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}pushnotif/insertpreenrollmentconfirmationpush`,
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Sends pre-enrollment confirmation via Email
   */
  public sendPreEnrollmentConfirmationEmail(data: {
    id_solicitud: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/insertpreenrollmentconfirmationmail`, body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends pre-enrollment confirmation via all channels (WhatsApp, Push, Email)
   */
  public sendPreEnrollmentConfirmationAllChannels(data: {
    id_solicitud: number;
    id_agrupacion_mensaje: number;
  }): Observable<any[]> {
    return forkJoin([
      this.sendPreEnrollmentConfirmationWhatsApp(data),
      this.sendPreEnrollmentConfirmationPush(data),
      this.sendPreEnrollmentConfirmationEmail(data)
    ]);
  }

  // =============================================
  //    COMUNICADO 2: Notificación de Plaza Asignada
  // =============================================

  /**
   * Sends plaza assignment notification via WhatsApp
   */
  public sendPlazaAssignmentWhatsApp(data: {
    id_curso_matricula: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}whatsapp/insertplazaassignmentwhatsapp`, body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends plaza assignment notification via Push notification
   */
  public sendPlazaAssignmentPush(data: {
    id_curso_matricula: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}pushnotif/insertplazaassignmentpush`, body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends plaza assignment notification via Email
   */
  public sendPlazaAssignmentEmail(data: {
    id_curso_matricula: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/insertplazaassignmentmail`, body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends plaza assignment notification via all channels (WhatsApp, Push, Email)
   */
  public sendPlazaAssignmentAllChannels(data: {
    id_curso_matricula: number;
    id_agrupacion_mensaje: number;
  }): Observable<any[]> {
    return forkJoin([
      this.sendPlazaAssignmentWhatsApp(data),
      this.sendPlazaAssignmentPush(data),
      this.sendPlazaAssignmentEmail(data)
    ]);
  }

  // =============================================
  //    COMUNICADO 3: Confirmación de Matrícula
  // =============================================

  /**
   * Sends enrollment confirmation via WhatsApp
   */
  public sendEnrollmentConfirmationWhatsApp(data: {
    id_alumno_clase: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}whatsapp/insertenrollmentconfirmationwhatsapp`,
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Sends enrollment confirmation via Push notification
   */
  public sendEnrollmentConfirmationPush(data: {
    id_alumno_clase: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}pushnotif/insertenrollmentconfirmationpush`,
        body,
        {
          headers: this.jsonHeaders
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Sends enrollment confirmation via Email
   */
  public sendEnrollmentConfirmationEmail(data: {
    id_alumno_clase: number;
    id_agrupacion_mensaje: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}mail/insertenrollmentconfirmationmail`, body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Sends enrollment confirmation via all channels (WhatsApp, Push, Email)
   */
  public sendEnrollmentConfirmationAllChannels(data: {
    id_alumno_clase: number;
    id_agrupacion_mensaje: number;
  }): Observable<any[]> {
    return forkJoin([
      this.sendEnrollmentConfirmationWhatsApp(data),
      this.sendEnrollmentConfirmationPush(data),
      this.sendEnrollmentConfirmationEmail(data)
    ]);
  }
}
