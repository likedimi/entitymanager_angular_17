import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class MonitorizacionService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getSeguroData(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'monitorizacion/getsegurodata', body, { headers })
      .pipe(map((res) => res));
  }

  public getConfData(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'monitorizacion/getconfdata', body, { headers })
      .pipe(map((res) => res));
  }

  public getEducacionData(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'monitorizacion/geteducaciondata', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getIngresosYGastosData(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'monitorizacion/getingresosygastosdata', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getPersonasData(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'monitorizacion/getpersonasdata', body, { headers })
      .pipe(map((res) => res));
  }
}
