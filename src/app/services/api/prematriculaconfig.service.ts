import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

@Injectable()
export class PrematriculaConfigService {
  public url: any = new BehaviorSubject<any>({});
  private jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(
    private _http: HttpClient,
    private _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllConfigPuntos(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'prematricula/getallconfigpuntos')
      .pipe(map((res) => res));
  }

  public getConfigPuntos(data: any): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getconfigpuntos', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  public getConfigPuntosByCurso(data: any): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getconfigpuntosbycurso', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  public getCurrentConfigPuntos(data: any): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getcurrentconfigpuntos', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  public getLastConfigPuntos(data: any): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/getlastconfigpuntos', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  public insertConfigPuntos(data: any): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/insertconfigpuntos', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  public updateConfigPuntos(data: any): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/updateconfigpuntos', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }

  /**
   * Cierra el periodo de prematrícula para un curso (fija
   * prematricula_config.fecha_fin = GETDATE()-1 si está abierto).
   * @param data { id_curso_matricula: number }
   */
  public cerrarPeriodoPrematricula(data: {
    id_curso_matricula: number;
  }): Observable<any> {
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'prematricula/cerrarperiodoprematricula', body, {
        headers: this.jsonHeaders
      })
      .pipe(map((res) => res));
  }
}
