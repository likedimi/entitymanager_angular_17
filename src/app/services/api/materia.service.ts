import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class MateriaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getAllActiveMaterias(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'materia/getallactivematerias')
      .pipe(map((res) => res));
  }

  public getAllMaterias(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'materia/getallmaterias')
      .pipe(map((res) => res));
  }

  public getAllMateriasAndClass(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'materia/getallmateriasandclass')
      .pipe(map((res) => res));
  }

  public getCurrentMaterias(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'materia/getcurrentmaterias')
      .pipe(map((res) => res));
  }

  public getFutureMaterias(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'materia/getfuturematerias')
      .pipe(map((res) => res));
  }

  public getAllDistinctMaterias(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'materia/getalldistinctmaterias')
      .pipe(map((res) => res));
  }

  public getAllActiveMatClassEvalCourse(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/getallactivematclassevalcourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getMateriasByTeacherAndClass(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/getmateriasbyteacherAndClass', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getClasesOfCursoMatriculaEval(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/getclasesofcursomatriculaeval', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public getMateriasOfClase(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/getmateriasofclase', body, { headers })
      .pipe(map((res) => res));
  }

  public activateDisactivateMateria(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'materia/activateordisactivatemateria', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public existsMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/existsmateria', body, { headers })
      .pipe(map((res) => res));
  }

  public existsCodigoMateria(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/existscodigomateria', body, { headers })
      .pipe(map((res) => res));
  }

  public insertMateria(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'materia/insertmateria', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public copyMateriasToCourse(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'materia/copymateriastocourse', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateMateria(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'materia/updatemateria', body, { headers: headers })
      .pipe(map((res) => res));
  }
}
