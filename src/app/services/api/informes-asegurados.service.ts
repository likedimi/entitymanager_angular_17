import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * InformesAseguradosService handles all operations related to generating reports for insured persons.
 * This service provides endpoints for fetching data needed for PDF and Excel reports.
 */
@Injectable()
export class InformesAseguradosService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ============================================
  //         INFORMES DE LISTADOS
  // ============================================

  /**
   * Retrieves all insured persons list for a specific year.
   * Used for: "Listado de asegurados" report
   */
  public getListadoAsegurados(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getlistadoasegurados`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves new insured and cancellations for a specific year.
   * Used for: "Altas y bajas" report - STRATEGIC KPI
   */
  public getAltasBajas(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getaltasbajas`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves distribution by estado_civil (familiar vs individual).
   * Used for: "Distribución por tipo" report
   */
  public getDistribucionEstadoCivil(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}informesasegurados/getdistribucionestadocivil`,
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Retrieves renewal rate analysis.
   * Used for: "Tasa de renovación" report - STRATEGIC KPI
   */
  public getTasaRenovacion(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/gettasarenovacion`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //         INFORMES ECONÓMICOS
  // ============================================

  /**
   * Retrieves payment status for all insured.
   * Used for: "Estado de pagos" report
   */
  public getEstadoPagos(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getestadopagos`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves insured with overdue debt.
   * Used for: "Deuda vencida" report
   */
  public getDeudaVencida(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getdeudavencida`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves income summary and profitability.
   * Used for: "Resumen de ingresos" report - STRATEGIC KPI
   */
  public getResumenIngresos(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getresumeningresos`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves profitability by origin channel.
   * Used for: "Rentabilidad por origen" report
   */
  public getRentabilidadPorOrigen(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}informesasegurados/getrentabilidadpororigen`,
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  // ============================================
  //         INFORMES ANALÍTICOS
  // ============================================

  /**
   * Retrieves demographic distribution.
   * Used for: "Distribución demográfica" report
   */
  public getDistribucionDemografica(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        `${this.url}informesasegurados/getdistribuciondemografica`,
        body,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Retrieves age pyramid by gender.
   * Used for: "Pirámide de edad" report
   */
  public getPiramideEdad(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getpiramideedad`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves historical evolution.
   * Used for: "Evolución histórica" report
   */
  public getEvolucionHistorica(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getevolucionhistorica`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves family coverage analysis.
   * Used for: "Cobertura familiar" report
   */
  public getCoberturaFamiliar(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informesasegurados/getcoberturafamiliar`, body, {
        headers
      })
      .pipe(map((res) => res));
  }
}
