import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class NivelService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllNiveles(): Observable<any> {
    return this._http
      .get<any[]>(this.url + 'nivel/getallniveles')
      .pipe(map((res) => res));
  }

  public getAllActiveNiveles(): Observable<any> {
    return this._http
      .get<any>(this.url + 'nivel/getallactiveniveles')
      .pipe(map((res) => res));
  }

  public activateDisactivateNivel(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'nivel/activateordisactivatenivel', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public existsNivel(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'nivel/existsnivel', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoNivel(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'nivel/existscodigonivel', body, { headers })
      .pipe(map((res) => res));
  }

  public insertNivel(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'nivel/insertnivel', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public updateNivel(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'nivel/updatenivel', body, { headers: headers })
      .pipe(map((res) => res));
  }
}
