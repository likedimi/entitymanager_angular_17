import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardsAseguradosService {
  private url: string;

  constructor(
    private _http: HttpClient,
    private _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getDashboardAseguradosData(anyo: number): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify({ anyo });
    return this._http
      .post<any>(
        `${this.url}dashboardsasegurados/getdashboardaseguradosdata`,
        body,
        {
          headers
        }
      )
      .pipe(map((res: any) => res.data));
  }
}
