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
export class EvaluacionService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllEvaluaciones(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'evaluacion/getallevaluaciones')
      .pipe(map((res) => res));
  }

  public getAllActiveEvaluaciones(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'evaluacion/getallactiveevaluaciones')
      .pipe(map((res) => res));
  }

  public getAllActiveEvalsAndCourse(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'evaluacion/getallactiveevalsandcourse')
      .pipe(map((res) => res));
  }

  public getActualEval(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'evaluacion/existsactiveevalincurrentdate')
      .pipe(map((res) => res));
  }

  public getCurrentEvals(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'evaluacion/getcurrentevals')
      .pipe(map((res) => res));
  }

  public getFutureEvals(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'evaluacion/getfutureevals')
      .pipe(map((res) => res));
  }

  public getEvaluacionOfDate(data: any) {
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'evaluacion/getevaluacionofdate', body, { headers })
      .pipe(map((res) => res));
  }

  public existsOverlapDates(data: any) {
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'evaluacion/existsoverlapdates', body, { headers })
      .pipe(map((res) => res));
  }

  public existsEvaluacion(data: any): Observable<any> {
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'evaluacion/existsevaluacion', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoEvaluacion(data: any): Observable<any> {
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'evaluacion/existscodigoevaluacion', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getEvalsByCourse(data: any): Observable<any> {
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'evaluacion/getevalsbycourse', body, { headers })
      .pipe(map((res) => res));
  }

  public insertEvaluacion(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}evaluacion/insertevaluacion`, body, { headers })
      .pipe(map((res) => res));
  }

  public updateEvaluacion(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}evaluacion/updateevaluacion`, body, { headers })
      .pipe(map((res) => res));
  }

  public activateDisactivateEvaluacion(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}evaluacion/activateordisactivateevaluacion`, body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
