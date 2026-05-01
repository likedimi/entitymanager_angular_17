import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersonaService } from './persona.service';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class TarifaService {
  public url: any = new BehaviorSubject<any>({});
  private delay: number;

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
    this.delay = 500;
  }

  public getAllTarifasAlumno(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tarifa/getalltarifasalumno')
      .pipe(map((res) => res));
  }

  public getFutureTarifasAlumno(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tarifa/getfuturetarifasalumno')
      .pipe(map((res) => res));
  }

  public getAllTarifasAsegurado(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tarifa/getalltarifasasegurado')
      .pipe(map((res) => res));
  }

  public getFutureTarifasAsegurado(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tarifa/getfuturetarifasasegurado')
      .pipe(map((res) => res));
  }

  public getAllTarifasSocio(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tarifa/getalltarifassocio')
      .pipe(map((res) => res));
  }

  public getFutureTarifasSocio(): Observable<any[]> {
    return this._http
      .get<any[]>(this.url + 'tarifa/getfuturetarifassocio')
      .pipe(map((res) => res));
  }

  public getAllNonConfiguredTarifas(): Observable<any> {
    return this._http
      .get<any>(this.url + 'tarifa/getallnonconfiguredtarifas')
      .pipe(map((res) => res));
  }

  public getTarifaAlumno(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tarifa/gettarifaalumno', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public getTarifaSocio(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/gettarifasocio', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public getTarifaAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/gettarifaasegurado', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public getTarifaByIdTarifa(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/gettarifbyidtarifa', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public getEdadAseguradoByDate(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/getedadaseguradobydate', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public getTarifaRenovacionAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/gettarifarenovacionasegurado', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertTarifaAlumno(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/inserttarifaalumno', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertTarifaSocio(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/inserttarifasocio', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public insertTarifaAsegurado(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(this.url + 'tarifa/inserttarifaasegurado', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public updateTarifa(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tarifa/updatetarifa', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public activateOrDisactivateTarifa(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tarifa/activateordisactivatetarifa', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }

  public activateOrDisactivateTarifaIndividual(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(this.url + 'tarifa/activateordisactivatetarifaindividual', body, {
        headers: headers
      })
      .pipe(map((res) => res));
  }
}
