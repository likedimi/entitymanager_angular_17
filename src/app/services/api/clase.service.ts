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
export class ClaseService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllActiveClases(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'clase/getallactiveclases')
      .pipe(map((res) => res));
  }

  public getAllClases(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'clase/getallclases')
      .pipe(map((res) => res));
  }

  public getClasesByTeacher(data: any): Observable<any[]> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/getclasesbyteacher', body, { headers })
      .pipe(map((res) => res));
  }

  public getClasesOfEvalMateria(data: any): Observable<any[]> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/getclasesofevalmateria', body, { headers })
      .pipe(map((res) => res));
  }

  public getClasesOfCourse(data: any): Observable<any[]> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/getclasesofcourse', body, { headers })
      .pipe(map((res) => res));
  }

  public getAllActiveClasesExceptThisOne(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/getallactiveclasesexceptthisone', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public activateDisactivateClase(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'clase/activateordisactivateclase', body, { headers })
      .pipe(map((res) => res));
  }

  public existsClase(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/existsclase', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoClase(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/existscodigoclase', body, { headers })
      .pipe(map((res) => res));
  }

  public insertClase(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'clase/insertclase', body, { headers })
      .pipe(map((res) => res));
  }

  public updateClase(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'clase/updateclase', body, { headers })
      .pipe(map((res) => res));
  }

  public getClasesByNivelAndCourse(data: any): Observable<any[]> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'clase/getclasesbynivelandcourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
