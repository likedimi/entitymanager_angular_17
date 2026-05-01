import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, map, Observable, of } from 'rxjs';
import { PersonaService } from './persona.service';
import { ConfigService } from '../other/config.service';

@Injectable()
export class ProfesorService extends PersonaService {
  public url: any = new BehaviorSubject<any>({});
  private delay: number;

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    super(_http, _configService);
    this.url = this._configService.getConfigProperty('url');
  }

  public addProfesorAsPersona(profesor: any) {
    return super.addPersona(profesor);
  }

  public getAllActiveTeachers(): Observable<any> {
    return this._http
      .get<any>(this.url + 'profesor/getallactiveteachers')
      .pipe(map((res) => res));
  }

  public getAllProfesores(): Observable<any> {
    return this._http
      .get<any[]>(this.url + 'profesor/getallteachers')
      .pipe(map((res) => res));
  }

  public getProfesorById(data: any): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'profesor/getteacherbyid', body, { headers })
      .pipe(map((res) => res));
  }

  public getTeachersOfCourse(data: any): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'profesor/getteachersofcourse', body, { headers })
      .pipe(map((res) => res));
  }

  public activateDisactivateProfesor(data: any) {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'profesor/activateordisactivateteacher', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public activateDisactivatePushNotif(data: any) {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'profesor/activateordisactivatepushnotif', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public activateDisactivateEmailNotif(data: any) {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'profesor/activateordisactivateemailnotif', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public lockUnlockAccess(data: any) {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'profesor/lockunlockaccess', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public updateProfesor(data: any) {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'profesor/updateprofesor', body, { headers: headers })
      .pipe(map((res) => res));
  }

  public existsDNI(data: any) {
    return super.existsDni(data);
  }

  public existsEmail(data: any) {
    return super.existsEmail(data);
  }
}
