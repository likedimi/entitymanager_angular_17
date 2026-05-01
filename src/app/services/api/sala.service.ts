import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class SalaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllSalas(): Observable<any> {
    return this._http
      .get<any[]>(this.url + 'sala/getallsalas')
      .pipe(map((res) => res));
  }

  public getAllActiveSalas(): Observable<any> {
    return this._http
      .get<any>(this.url + 'sala/getallactivesalas')
      .pipe(map((res) => res));
  }

  public activateDisactivateSala(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'sala/activateordisactivatesala', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public existsSala(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'sala/existssala', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoSala(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'sala/existscodigosala', body, { headers })
      .pipe(map((res) => res));
  }

  public insertSala(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'sala/insertsala', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public updateSala(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'sala/updatesala', body, { headers: headers })
      .pipe(map((res) => res));
  }
}
