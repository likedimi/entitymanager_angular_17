import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class GlobalMethodsService {
  public url: any = new BehaviorSubject<any>({});
  private delay: number;

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getInconsistences(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'globalmethods/getinconsistencies')
      .pipe(map((res) => res));
  }

  public getYears(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'globalmethods/getyears')
      .pipe(map((res) => res));
  }

  public getYearsAsegurado(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'globalmethods/getyearsasegurado')
      .pipe(map((res) => res));
  }

  public getWeekendsOfMonth(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'globalmethods/getweekendsofmonth', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Gets a new unique id_agrupacion_mensaje for grouping notifications across channels.
   * This ID should be obtained before sending notifications via WhatsApp, Push, and Email
   * to ensure all messages for the same event are grouped together.
   */
  public getNewIdAgrupacionMensaje(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .post<any>(
        this.url + 'globalmethods/getnewidagrupacionmensaje',
        {},
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }
}
