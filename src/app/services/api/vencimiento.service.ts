import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class VencimientoService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllVencimientosAnyo(): Observable<any> {
    return this._http
      .get<any>(this.url + 'vencimientos/getallvencimientosanyo')
      .pipe(map((res) => res));
  }

  public getExpiredPaymentsDetailAlumno(): Observable<any> {
    return this._http
      .get<any>(this.url + 'vencimientos/getexpiredpaymentsdetailalumno')
      .pipe(map((res) => res));
  }

  public getTotalExpiredPaymentsAlumno(): Observable<any> {
    return this._http
      .get<any>(this.url + 'vencimientos/gettotalexpiredpaymentsalumno')
      .pipe(map((res) => res));
  }

  public getVencimientosByIdTipoPersona(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'vencimientos/getvencimientosbyidtipopersona',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  public getFutureVencimientosByIdTipoPersona(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'vencimientos/getfuturevencimientosbyidtipopersona',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  public existsVencimiento(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'vencimientos/existsvencimiento', body, { headers })
      .pipe(map((res) => res));
  }

  public insertVencimiento(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'vencimientos/insertvencimiento', body, { headers })
      .pipe(map((res) => res));
  }

  public updateVencimiento(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'vencimientos/updatevencimiento', body, { headers })
      .pipe(map((res) => res));
  }

  public deleteVencimiento(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>('delete', this.url + 'vencimientos/deletevencimientobyid', {
        headers,
        body
      })
      .pipe(map((res) => res));
  }
}
