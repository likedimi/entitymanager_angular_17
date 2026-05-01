import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class AsistenciaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getPendingAttendanceToReport(): Observable<any> {
    return this._http
      .get<any>(this.url + 'asistencia/getpendingattendancetoreport')
      .pipe(map((res) => res));
  }

  public getArchivedAttendances(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'asistencia/getarchivedattendances', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getAlumnosByIdClaseIdMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'asistencia/getalumnosbyidclaseidmateria', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getHistoAsistencia(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'asistencia/gethistoasistencia', body, { headers })
      .pipe(map((res) => res));
  }

  public getHistoAsistenciaDetail(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'asistencia/gethistoasistenciadetail', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public existsAsistencia(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'asistencia/existsasistencia', body, { headers })
      .pipe(map((res) => res));
  }

  public insertAsistencia(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'asistencia/insertasistencia', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertIgnoredAttendance(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'asistencia/insertignoredattendance', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertOrUpdateAsistencia(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'asistencia/insertorupdateasistencia', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public updateAsistencia(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'asistencia/updateasistencia', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public disarchiveAttendance(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    let params = new HttpParams().set('json', JSON.stringify(data));
    return this._http
      .delete<any>(this.url + 'asistencia/disarchiveattendance', {
        params,
        headers
      })
      .pipe(map((res) => res));
  }
}
