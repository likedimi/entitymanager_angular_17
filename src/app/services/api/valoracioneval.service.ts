import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

@Injectable()
export class ValoracionEvalService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  /**
   * Retrieves all students for a specific evaluation, class and subject.
   * @param data Object containing id_curso_matricula, id_evaluacion, id_clase, id_materia
   * @returns An Observable emitting the list of students with their grades.
   */
  public getStudentsOfValoracionEval(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}valoracioneval/getstudientsofvaloracioneval`,
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Inserts a new grade record for a student.
   * @param data Object containing id_evaluacion, id_materia, id_alumno, actitud, observaciones
   * @returns An Observable emitting the response after insertion.
   */
  public insertValoracionEval(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}valoracioneval/insertvaloracion`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates an existing grade record for a student.
   * @param data Object containing id_valoracion_eval, actitud, observaciones
   * @returns An Observable emitting the response after update.
   */
  public updateValoracionEval(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}valoracioneval/updatevaloracion`, body, { headers })
      .pipe(map((res) => res));
  }
}
