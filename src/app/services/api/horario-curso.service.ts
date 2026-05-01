import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import { ConfigService } from '../other/config.service';

@Injectable()
export class HorarioCursoService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllHorariosCurso(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'horariocurso/getallhorarioscurso')
      .pipe(map((res) => res));
  }

  public getCurrentHorariosCurso(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'horariocurso/getcurrenthorarioscurso')
      .pipe(map((res) => res));
  }

  public getFutureHorariosCurso(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'horariocurso/getfuturehorarioscurso')
      .pipe(map((res) => res));
  }

  public getMateriasWithoutAssignedTeacher(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'horariocurso/getmateriaswithoutassignedteacher')
      .pipe(map((res) => res));
  }

  public getAllActiveMateriasOfClassInDate(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'horariocurso/getallactivemateriasofclassindate',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  public getClasesWithScheduleOfCursoMatricula(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'horariocurso/getclaseswithscheduleofcursomatricula',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  public getRoomOccupationOfCourseAndClass(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'horariocurso/getroomoccupationofcourseandclass',
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  public activateDisactivateHorarioCurso(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'horariocurso/activateordisactivatehorariocurso', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public existsCECHD(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/existscechd', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCESHD(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/existsceshd', body, { headers })
      .pipe(map((res) => res));
  }

  public existsHorarioCursoDifId(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/existshorariocursodifid', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public existsSalaHorarioCursoDifId(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/existsceshd', body, { headers })
      .pipe(map((res) => res));
  }

  public existsClaseHorarioCursoDifId(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/existscechd', body, { headers })
      .pipe(map((res) => res));
  }

  public assignTeacherToSubject(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'horariocurso/assignteachertosubject', body, { headers })
      .pipe(map((res) => res));
  }

  public insertHorarioCurso(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'horariocurso/inserthorariocurso', body, { headers })
      .pipe(map((res) => res));
  }

  public updateHorarioCurso(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'horariocurso/updatehorariocurso', body, { headers })
      .pipe(map((res) => res));
  }

  public getFilteredData(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/getfiltereddata', body, { headers })
      .pipe(map((res) => res));
  }

  public getHorariosOfCourse(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/gethorariosofcourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public copyHorariosToCourse(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'horariocurso/copyhorariostocourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
