import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class HistoCuotasLineaSocioService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getSocioPayments(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histo_cuotas_linea_socio/getsociopayments', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getTotalSocioPayments(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'histo_cuotas_linea_socio/gettotalsociopayments',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  public updatePayment(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'histo_cuotas_linea_socio/updatepayment', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateMassivePayment(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(
        this.url + 'histo_cuotas_linea_socio/updatemassivepayment',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  public deletePayment(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>(
        'delete',
        this.url + 'histo_cuotas_linea_socio/deletepayment',
        {
          headers,
          body
        }
      )
      .pipe(map((res) => res));
  }
}
