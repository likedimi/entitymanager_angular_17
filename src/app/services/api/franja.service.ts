import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class FranjaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllFranjas(): Observable<any> {
    return this._http
      .get<any[]>(this.url + 'franja/getallfranjas')
      .pipe(map((res) => res));
  }

  public getAllActiveFranjas(): Observable<any> {
    return this._http
      .get<any>(this.url + 'franja/getallactivefranjas')
      .pipe(map((res) => res));
  }

  public existsFranja(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'franja/existsfranja', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoFranja(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'franja/existscodigofranja', body, { headers })
      .pipe(map((res) => res));
  }

  public activateDisactivateFranja(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'franja/activateordisactivatefranja', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public activateDisactivateFranjaVeraniega(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'franja/activateordisactivatefranjaveraniega', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public updateFranja(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'franja/updatefranja', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public insertFranja(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'franja/insertfranja', body, { headers: headers })
      .pipe(map((res) => res));
  }
}
