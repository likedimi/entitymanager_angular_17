import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class CuotaPersonalAlumnoService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ==================== TUTORES (ALUMNOS) ====================

  public getAllCuotasPersonalizadasTutores(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'cuotaspersonalizadas/getallcuotaspersonalizadastutores'
      )
      .pipe(map((res) => res));
  }

  public getFutureCuotasPersonalizadasTutores(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'cuotaspersonalizadas/getfuturecuotaspersonalizadastutores'
      )
      .pipe(map((res) => res));
  }

  public existsCuotaPersonalizadaAlumno(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'cuotaspersonalizadas/existscuotapersonalizadaalumno',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  // ==================== SOCIOS ====================

  public getAllCuotasPersonalizadasSocios(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'cuotaspersonalizadas/getallcuotaspersonalizadassocios'
      )
      .pipe(map((res) => res));
  }

  public getFutureCuotasPersonalizadasSocios(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'cuotaspersonalizadas/getfuturecuotaspersonalizadassocios'
      )
      .pipe(map((res) => res));
  }

  public existsCuotaPersonalizadaSocio(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'cuotaspersonalizadas/existscuotapersonalizadasocio',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  // ==================== ASEGURADOS ====================

  public getAllCuotasPersonalizadasAsegurados(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'cuotaspersonalizadas/getallcuotaspersonalizadasasegurados'
      )
      .pipe(map((res) => res));
  }

  public getFutureCuotasPersonalizadasAsegurados(): Observable<any> {
    return this._http
      .get<any>(
        this.url +
          'cuotaspersonalizadas/getfuturecuotaspersonalizadasasegurados'
      )
      .pipe(map((res) => res));
  }

  public existsCuotaPersonalizadaAsegurado(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'cuotaspersonalizadas/existscuotapersonalizadaasegurado',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  // ==================== OPERACIONES COMUNES ====================

  public insertCuotaPersonalizada(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'cuotaspersonalizadas/insertcuotapersonalizada', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateCuotaPersonalizada(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'cuotaspersonalizadas/updatecuotapersonalizada', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public activateOrDisactivateCuotaPersonalizada(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(
        this.url +
          'cuotaspersonalizadas/activateordisactivatecuotapersonalizada',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }
}
