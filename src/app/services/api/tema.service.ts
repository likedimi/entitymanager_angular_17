import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class TemaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllActiveTemas(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tema/getallactivetemas')
      .pipe(map((res) => res));
  }

  public getAllTemas(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tema/getalltemas')
      .pipe(map((res) => res));
  }

  public getCurrentTemas(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tema/getcurrenttemas')
      .pipe(map((res) => res));
  }

  public getFutureTemas(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tema/getfuturetemas')
      .pipe(map((res) => res));
  }

  public getPivotedTemasOfMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tema/getpivotedtemasofmateria', body, { headers })
      .pipe(map((res) => res));
  }

  public getTemasOfMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tema/gettemasofmateria', body, { headers })
      .pipe(map((res) => res));
  }

  public existsTema(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tema/existstema', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoTema(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tema/existscodigotema', body, { headers })
      .pipe(map((res) => res));
  }

  public insertTema(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tema/inserttema', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public updateTema(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tema/updatetema', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public activateDisactivateTema(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tema/activateordisactivatetema', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public getTemasOfCourse(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tema/gettemasofcourse', body, { headers })
      .pipe(map((res) => res));
  }

  public copyTemasToCourse(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'tema/copytemastocourse', body, { headers })
      .pipe(map((res) => res));
  }
}
