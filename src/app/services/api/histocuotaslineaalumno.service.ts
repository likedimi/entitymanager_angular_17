import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class HistoCuotasLineaAlumnoService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getTutorPayments(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'histo_cuotas_linea_alumno/gettutorpayments',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  public getTotalTutorPayments(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'histo_cuotas_linea_alumno/gettotaltutorpayments',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  public insertPayment(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histo_cuotas_linea_alumno/insertpayment', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public deletePayment(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>(
        'delete',
        this.url + 'histo_cuotas_linea_alumno/deletepayment',
        {
          headers,
          body
        }
      )
      .pipe(map((res) => res));
  }
}
