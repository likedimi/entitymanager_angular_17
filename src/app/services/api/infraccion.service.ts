import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class InfraccionService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getInfringement(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'infraccion/getinfringement', body, { headers })
      .pipe(map((res) => res));
  }

  public getInfringementsOfStudient(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'infraccion/getinfringementsofstudient', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  public updateInfringement(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'infraccion/updateinfringement', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertInfringement(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'infraccion/insertinfringement', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertOrUpdateInfringement(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'infraccion/insertorupdateinfringement', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }
}
