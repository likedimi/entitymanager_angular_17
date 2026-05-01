import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AlumnoClaseService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getDependentChildrenInCourse(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'alumno_clase/getdependentchildrenincourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves the class a student is enrolled in for a specific course.
   * @param data Object containing id_curso_matricula and id_alumno.
   * @returns An Observable emitting the student's enrolled class data.
   */
  public getStudientEnrolledClass(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'alumno_clase/getstudientenrolledclass', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Forces or unforces a student to pass/repeat a course.
   * @param data Object containing id_alumno_clase, forzar_curso, and id_usr_trans.
   * @returns An Observable emitting the response after the operation.
   */
  public forceUnforceCoursePass(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'alumno_clase/forceunforcecoursepass', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the class assignment for a student.
   * @param data Object containing id_alumno_clase, id_clase, and id_usr_trans.
   * @returns An Observable emitting the response after the update.
   */
  public updateAlumnoClase(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'alumno_clase/updatealumnoclase', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates a student's class enrollment.
   * @param data Object containing id_alumno_clase, activo, and id_usr_trans.
   * @returns An Observable emitting the response after the operation.
   */
  public activateOrDisactivateAlumnoClase(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(
        this.url + 'alumno_clase/activateordisactivatealumnoclase',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }
}
