import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * InformesSociosService handles all operations related to generating reports for members (socios).
 * This service provides endpoints for fetching data needed for PDF and Excel reports.
 */
@Injectable()
export class InformesSociosService {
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
   * Retrieves all members list for a specific year.
   * Used for: "Listado de socios" report
   * @param data Object containing anyo
   * @returns Observable with member data (num_socio, dni, nombre, tel, email, fecha_alta, activo)
   */
  public getListadoSocios(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getlistadosocios`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves members ranked by seniority.
   * Used for: "Socios por antigüedad" report
   * @param data Object containing anyo
   * @returns Observable with member data sorted by fecha_alta
   */
  public getSociosAntiguedad(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getsociosantiguedad`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves new members and cancellations for a specific year.
   * Used for: "Altas y bajas" report
   * @param data Object containing anyo
   * @returns Observable with altas and bajas data
   */
  public getAltasBajas(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getaltasbajas`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves members who are also tutors of students.
   * Used for: "Socios-Tutores" report
   * @param data Object containing anyo
   * @returns Observable with member-tutor data including children info
   */
  public getSociosTutores(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getsociostutores`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //         INFORMES ECONÓMICOS
  // ============================================

  /**
   * Retrieves payment status for all members.
   * Used for: "Estado de pagos de socios" report
   * @param data Object containing anyo
   * @returns Observable with payment data (cuota, pagado, pendiente)
   */
  public getEstadoPagosSocios(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getestadopagossocios`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves members with overdue debt.
   * Used for: "Deuda vencida de socios" report
   * @param data Object containing anyo
   * @returns Observable with delinquent members list
   */
  public getDeudaVencidaSocios(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getdeudavencidasocios`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves payment history for a specific member.
   * Used for: "Historial de pagos de socio" report
   * @param data Object containing anyo and id_socio
   * @returns Observable with payment movements
   */
  public getHistorialPagosSocio(data: {
    anyo: number;
    id_socio: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/gethistorialpagossocio`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves income summary from member fees.
   * Used for: "Resumen de ingresos de socios" report
   * @param data Object containing anyo
   * @returns Observable with income summary (total, cobrado, pendiente)
   */
  public getResumenIngresosSocios(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getresumeningresossocios`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //         INFORMES ANALÍTICOS
  // ============================================

  /**
   * Retrieves demographic distribution of members.
   * Used for: "Distribución demográfica" report
   * @param data Object containing anyo
   * @returns Observable with distribution by gender, age, location
   */
  public getDistribucionDemografica(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getdistribuciondemografica`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves geographic distribution of members.
   * Used for: "Distribución geográfica" report
   * @param data Object containing anyo
   * @returns Observable with distribution by postal code and city
   */
  public getDistribucionGeografica(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getdistribuciongeografica`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves age pyramid of members.
   * Used for: "Pirámide de edad" report
   * @param data Object containing anyo
   * @returns Observable with age ranges distribution
   */
  public getPiramideEdad(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getpiramideedad`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves retention rate of members.
   * Used for: "Tasa de retención" report
   * @param data Object containing anyo
   * @returns Observable with retention statistics
   */
  public getTasaRetencion(data: { anyo: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/gettasaretencion`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //         INFORMES INDIVIDUALES
  // ============================================

  /**
   * Retrieves complete member profile.
   * Used for: "Ficha del socio" report
   * @param data Object containing id_socio
   * @returns Observable with complete member data and history
   */
  public getFichaSocio(data: { id_socio: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getfichasocio`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves member certificate data.
   * Used for: "Certificado de socio" report
   * @param data Object containing id_socio
   * @returns Observable with certificate data
   */
  public getCertificadoSocio(data: { id_socio: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getcertificadosocio`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves account statement for a member.
   * Used for: "Extracto de cuenta" report
   * @param data Object containing id_socio and anyo
   * @returns Observable with account movements
   */
  public getExtractoCuenta(data: {
    id_socio: number;
    anyo: number;
  }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getextractocuenta`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves member card data.
   * Used for: "Carnet de socio" report
   * @param data Object containing id_socio
   * @returns Observable with card data (photo, name, number)
   */
  public getCarnetSocio(data: { id_socio: number }): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}informessocios/getcarnetsocio`, body, { headers })
      .pipe(map((res) => res));
  }
}
