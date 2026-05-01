import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class TipoPersonaService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getPersonaRolById(persona: any): Observable<any[]> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(persona);
    return this._http
      .post<
        any[]
      >(`${this.url}tipopersona/getusermemberstype`, body, { headers })
      .pipe(map((res) => res));
  }
}
