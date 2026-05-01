import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class HistoPrevisionService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getPrevisiones(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histoprevision/getprevisiones', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getPrevisionById(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histoprevision/getprevisionbyid', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public insertHistoPrevision(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histoprevision/inserthistoprevision', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateHistoPrevision(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'histoprevision/updatehistoprevision', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public deleteHistoPrevision(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>(
        'delete',
        this.url + 'histoprevision/deletehistoprevision',
        {
          headers,
          body
        }
      )
      .pipe(map((res) => res));
  }
}
