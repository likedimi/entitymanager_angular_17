import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * AlumnoClaseMateriaService manages all operations related to student-class-subject relationships.
 * This includes retrieving enrolled subjects, managing subject assignments, and handling class changes.
 */
@Injectable({
  providedIn: 'root'
})
export class AlumnoClaseMateriaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  /**
   * Retrieves the subjects a student is enrolled in.
   * @param data Object containing id_curso_matricula and id_alumno.
   * @returns An Observable emitting the list of enrolled subjects.
   */
  public getStudientEnrolledMaterias(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'alumno_clase_materia/getstudientenrolledmaterias',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Retrieves the subjects a student is NOT enrolled in.
   * @param data Object containing id_curso_matricula and id_alumno.
   * @returns An Observable emitting the list of non-enrolled subjects.
   */
  public getStudientNonEnrolledMaterias(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'alumno_clase_materia/getstudientnonenrolledmaterias',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Retrieves distinct configured subjects.
   * @param data Object containing the filter parameters.
   * @returns An Observable emitting the list of distinct subjects.
   */
  public getDistinctConfMaterias(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'alumno_clase_materia/getdistinctconfmaterias',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Retrieves destination classes that have an exact match of subjects.
   * @param data Object containing id_alumno_clase.
   * @returns An Observable emitting the list of matching classes.
   */
  public getDestinationExactMatchMaterias(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'alumno_clase_materia/getdestinationexactmatchmaterias',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Retrieves all active students of a specific subject.
   * @param data Object containing the subject filter parameters.
   * @returns An Observable emitting the list of active students.
   */
  public getAllActiveAlumnosOfMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'alumno_clase_materia/getallactivealumnosofmateria',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Inserts multiple student-class-subject records at once.
   * @param data Array of AlumnoClaseMateria objects to insert.
   * @returns An Observable emitting the response after insertion.
   */
  public insertMassiveAlumnoClaseMateria(data: any[]): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'alumno_clase_materia/insermassivealumnoclasemateria',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates a subject for a student.
   * @param data Object containing the subject data and activation status.
   * @returns An Observable emitting the response after the operation.
   */
  public activateOrDisactivateMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(
        this.url + 'alumno_clase_materia/activateordisactivatemateria',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }
}
