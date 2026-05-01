import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class HistoGastoService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getFilteredHistogasto(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/getfilteredhistogasto', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getFilteredDebts(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/getfiltereddebts', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getBalance(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .get<any>(this.url + 'histogasto/getbalance', {
        headers
      })
      .pipe(map((res) => res));
  }

  public getTotalIngresosOfCurrentYear(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/gettotalingresosofcurrentyear', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getGastosByYear(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/getgastosbyyear', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getTotalGastosOfCurrentYear(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/gettotalgastosofcurrentyear', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getIngresosByYear(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/getingresosbyyear', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public insertHistoGasto(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histogasto/inserthistogasto', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateHistoGasto(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'histogasto/updatehistogasto', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public deleteIngresoGastoLine(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>('delete', this.url + 'histogasto/deleteingresogastoline', {
        headers,
        body
      })
      .pipe(map((res) => res));
  }

  public activateDisactivateHistoGasto(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'histogasto/activateordisactivatehistogasto', body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
