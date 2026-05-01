import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpRequest,
  HttpParams
} from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class HistoNotasService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllactiveAlumnosOfMateria(data: any): Observable<any> {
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

  public getStudientPassesOrNotCourse(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getstudientpassesornotcourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getAlumnosFinalMarks(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getalumnosfinalmarks', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getPivotedMarksOfStudient(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getpivotedmarksofstudient', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getEvalsFinalMarks(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getevalsfinalmarks', body, { headers })
      .pipe(map((res) => res));
  }

  public getMateriasFinalMarks(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getmateriasfinalmarks', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getTemasFinalMarks(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/gettemasfinalmarks', body, { headers })
      .pipe(map((res) => res));
  }

  public getExamsTemaFinalMarks(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getexamstemafinalmarks', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getPivotedCourseBalance(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getpivotedcoursebalance', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getPivotedCourseGroups(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getpivotedcoursegroups', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getPivotedCourseAverageMark(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getpivotedcourseaveragemark', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getMarksByIdclaseIdmateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getmarksbyidclaseidmateria', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getTopStudientMarks(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/gettopstudientmarks', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public activateOrDisactivateMark(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'histonotas/activateordisactivatemark', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public updateMark(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'histonotas/updatemark', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public insertMark(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'histonotas/insertmark', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public deleteMark(histo_notas: any): Observable<any> {
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    let params = new HttpParams().set('json', JSON.stringify(histo_notas));
    return this._http
      .delete<any>(this.url + 'histonotas/deletemark', { params, headers })
      .pipe(map((res) => res));
  }

  public getBalanceCursoCompleto(data: {
    id_curso_matricula: number;
    id_clase: number;
  }): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'histonotas/getbalancecursocompleto', body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
