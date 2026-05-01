import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * PersonaService provides services related to the management of personas in the system.
 * This service handles various operations like retrieving personas by different criteria, checking
 * the existence of personas by DNI or email, and managing the insertion and updating of persona data.
 *
 * The following services extend PersonaService:
 * - AlumnoService
 * - TutorService
 * - ProfesorService
 * - SocioService
 * - AseguradoService
 * - UserService
 */
@Injectable()
export class PersonaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ========== GET requests con body ==========
  public getPersonaById(persona: any): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(persona);
    return this._http
      .post<any>(`${this.url}persona/getpersonabyid`, body, { headers })
      .pipe(map((res) => res));
  }

  public getPersonasByIdtipopersona(persona: any): Observable<any[]> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(persona);
    return this._http
      .post<
        any[]
      >(`${this.url}persona/getpersonasbyidtipopersona`, body, { headers })
      .pipe(map((res) => res));
  }

  public existsDni(persona: any): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(persona);
    return this._http
      .post<any>(`${this.url}persona/existsdni`, body, { headers })
      .pipe(map((res) => res));
  }

  public existsEmail(persona: any): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(persona);
    return this._http
      .post<any>(`${this.url}persona/existsemail`, body, { headers })
      .pipe(map((res) => res));
  }

  public getAllActivePersonas(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}persona/getallactivepersonas`)
      .pipe(map((res) => res));
  }

  public getAllPersonas(): Observable<any[]> {
    return this._http
      .get<any[]>(`${this.url}persona/getallpersonas`)
      .pipe(map((res) => res));
  }

  // ========== POST ==========
  public addPersona(persona: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(persona);
    return this._http
      .post<any>(`${this.url}persona/insertpersona`, body, { headers })
      .pipe(map((res) => res));
  }

  public insertNewPersonaRol(persona: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(persona);
    return this._http
      .post<any>(`${this.url}persona/insertnewpersonarol`, body, { headers })
      .pipe(map((res) => res));
  }

  // ========== PUT ==========
  public updatePersona(persona: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(persona);
    return this._http
      .put<any>(`${this.url}persona/updatepersona`, body, { headers })
      .pipe(map((res) => res));
  }

  public updateLang(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(`${this.url}persona/updatelang`, body, { headers })
      .pipe(map((res) => res));
  }

  public updateUserStyles(styles: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(styles);
    return this._http
      .put<any>(`${this.url}persona/updateuserstyles`, body, { headers })
      .pipe(map((res) => res));
  }
}
