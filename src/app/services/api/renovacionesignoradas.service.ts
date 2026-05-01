import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class RenovacionesIgnoradasService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public insertRenovacionIgnorada(renovacion: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(renovacion);
    return this._http
      .post<any>(
        this.url + 'renovacionesignoradas/insertrenovacionignorada',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  public getRenovacionesArchivadas(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'renovacionesignoradas/getrenovacionesarchivadas',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  public disarchiveRenovacion(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    let params = new HttpParams().set('json', JSON.stringify(data));
    return this._http
      .delete<any>(this.url + 'renovacionesignoradas/disarchiverenovacion', {
        params,
        headers
      })
      .pipe(map((res) => res));
  }
}
