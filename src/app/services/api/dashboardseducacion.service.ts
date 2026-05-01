import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { Observable } from 'rxjs';

@Injectable()
export class DashboardsEducacionService {
  private url: string;

  constructor(
    private _http: HttpClient,
    private _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getDashboardData(id_curso_matricula: number): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify({ id_curso_matricula });
    return this._http
      .post<any>(
        `${this.url}dashboardseducacion/getdashboardeducaciondata`,
        body,
        { headers }
      )
      .pipe(map((res: any) => res.data));
  }
}
