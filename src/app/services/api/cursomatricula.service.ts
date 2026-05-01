import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class CursoMatriculaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getActualCourse(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'cursomatricula/existsactivecourseincurrentdate')
      .pipe(map((res) => res));
  }

  public existsActiveCourseInCurrentDate(): Observable<any> {
    return this._http
      .get<any>(this.url + 'cursomatricula/existsactivecourseincurrentdate')
      .pipe(map((res) => res));
  }

  public getCursoMatriculaOfDate(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'cursomatricula/getcursomatriculaofdate', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getAllCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'cursomatricula/getallcursomatricula')
      .pipe(map((res) => res));
  }

  public getCurrentCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'cursomatricula/getcurrentcursomatricula')
      .pipe(map((res) => res));
  }

  public getFutureCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'cursomatricula/getfuturecursomatricula')
      .pipe(map((res) => res));
  }

  public getAllActiveCursoMatricula(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'cursomatricula/getallactivecursomatricula')
      .pipe(map((res) => res));
  }

  public getCursoMatriculaByIdCursoMatricula(data: any): Observable<any[]> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<
        any[]
      >(this.url + 'cursomatricula/getcursomatriculabyidcursomatricula', body, { headers })
      .pipe(map((res) => res));
  }

  public existsOverlapDates(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'cursomatricula/existsoverlapdates', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public activateDisactivateCursoMatricula(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(
        `${this.url}cursomatricula/activateordisactivatecursomatricula`,
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  public insertCursoMatricula(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}cursomatricula/insertcursomatricula`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateCursoMatricula(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}cursomatricula/updatecursomatricula`, body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
