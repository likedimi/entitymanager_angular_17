import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class TipoConceptoGastoService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllTCGIngreso(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tcg/getalltcgingreso', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getAllTCGGasto(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tcg/getalltcggasto', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getAllTCG(): Observable<any> {
    return this._http
      .get<any>(this.url + 'tcg/getalltcg')
      .pipe(map((res) => res));
  }

  public getAllActiveTCG(): Observable<any> {
    return this._http
      .get<any>(this.url + 'tcg/getallactivetcg')
      .pipe(map((res) => res));
  }

  public existsTCG(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tcg/existstcg', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoTCG(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tcg/existscodigotcg', body, { headers })
      .pipe(map((res) => res));
  }

  public insertTCG(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tcg/inserttcg', body, { headers })
      .pipe(map((res) => res));
  }

  public updateTCG(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tcg/updatetcg', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public activateDisactivateTCG(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tcg/activateordisactivatetcg', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }
}
