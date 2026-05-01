import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * MatriculaService manages all operations related to student enrollment.
 * This includes retrieving enrollment data, class occupation, and formalizing enrollments.
 */
@Injectable({
  providedIn: 'root'
})
export class MatriculaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  /**
   * Retrieves complete data for enrollment form.
   * Includes student info, prematricula, previous course, and debts.
   * @param data Object containing id_curso_matricula and id_alumno.
   * @returns An Observable emitting the complete enrollment data.
   */
  public getDatosMatricula(data: {
    id_curso_matricula: number;
    id_alumno: number;
  }): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'matricula/getdatosmatricula', body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves class occupation data.
   * @param data Object containing id_curso_matricula and id_clase.
   * @returns An Observable emitting the class occupation data.
   */
  public getOcupacionClase(data: {
    id_curso_matricula: number;
    id_clase: number;
  }): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'matricula/getocupacionclase', body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Formalizes student enrollment.
   * Inserts into alumno_clase and alumno_clase_materia.
   * If es_cambio_clase is true, deletes existing records first.
   * @param data Object containing enrollment data.
   * @returns An Observable emitting the response after enrollment.
   */
  public formalizarMatricula(data: {
    id_curso_matricula: number;
    id_alumno: number;
    id_clase: number;
    id_alumno_clase?: number | null;
    es_cambio_clase: boolean;
    confirma_prematricula: boolean;
    id_prematricula_alumno?: number | null;
    id_usr_trans: number;
  }): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'matricula/formalizarmatricula', body, { headers })
      .pipe(map((res) => res));
  }
}
