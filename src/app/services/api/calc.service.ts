import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CalcService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public getPivotedIngresosYgastos(): Observable<any> {
    return this._http
      .get<any>(this.url + 'histogasto/getpivotedingresosygastos')
      .pipe(map((res) => res));
  }

  public getPivotedDiferenciaIngGast(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histogasto/getpivoteddiferenciainggast')
      .pipe(map((res) => res));
  }

  public getIngresosAlumnos(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histocuotas/getingresosalumnos')
      .pipe(map((res) => res));
  }

  public getIngresosAlumnosPercent(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histocuotas/getingresosalumnospercent')
      .pipe(map((res) => res));
  }

  public getIngresosSocios(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histocuotas/getingresossocios')
      .pipe(map((res) => res));
  }

  public getIngresosSociosPercent(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histocuotas/getingresossociospercent')
      .pipe(map((res) => res));
  }

  public getIngresosAsegurados(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histocuotas/getingresosasegurados')
      .pipe(map((res) => res));
  }

  public getIngresosAseguradosPercent(data: any): Observable<any> {
    return this._http
      .get<any>(this.url + 'histocuotas/getingresosaseguradospercent')
      .pipe(map((res) => res));
  }
}
