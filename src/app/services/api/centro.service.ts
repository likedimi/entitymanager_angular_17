import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class CentroService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getCentroData(): Observable<any[]> {
    return this._http.get<any[]>(this.url + 'centro/getcentrodata');
  }

  public insertOrUpdateCentro(centro: any): Observable<any> {
    return this._http.post<any>(
      `${this.url}centro/insertorupdatecentro`,
      JSON.stringify(centro),
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    );
  }
}
