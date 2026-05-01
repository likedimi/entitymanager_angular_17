import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardNotificacionesService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getDashboardData(
    fechaDesde?: string,
    fechaHasta?: string
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify({
      fecha_desde: fechaDesde,
      fecha_hasta: fechaHasta
    });
    return this._http
      .post<any>(`${this.url}dashboardnotificaciones/getdashboarddata`, body, {
        headers
      })
      .pipe(map((res) => res?.data));
  }

  public getDetalleComunicado(
    canal: string,
    idCabecera: number
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify({
      canal: canal,
      id_cabecera: idCabecera
    });
    return this._http
      .post<any>(
        `${this.url}dashboardnotificaciones/getdetallecomunicado`,
        body,
        { headers }
      )
      .pipe(map((res) => res?.data));
  }
}
