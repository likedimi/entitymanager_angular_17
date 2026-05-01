import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * HistoCuotasLineaAseguradoService manages all operations related to insured payments history.
 * This includes getting payment records, totals, and managing payment lines for insured persons.
 *
 */
@Injectable()
export class HistoCuotasLineaAseguradoService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of HistoCuotasLineaAseguradoService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   */
  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  /**
   * Gets payment history for a specific insured person.
   * @param data Object containing query parameters for filtering payments.
   * @returns An Observable emitting the payment records.
   */
  public getAseguradoPayments(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'histo_cuotas_linea_asegurado/getaseguradopayments',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the total payment summary for a specific insured person.
   * @param data Object containing the insured person ID or renewal ID.
   * @returns An Observable emitting the total payments data.
   */
  public getTotalAseguradoPayments(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'histo_cuotas_linea_asegurado/gettotalaseguradopayments',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Inserts a new payment line for an insured person.
   * @param data Object containing the payment information to be inserted.
   * @returns An Observable emitting the response after insertion.
   */
  public insertPayment(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'histo_cuotas_linea_asegurado/insertpayment',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Deletes a payment line for an insured person.
   * @param data Object containing the payment line ID to be deleted.
   * @returns An Observable emitting the response after deletion.
   */
  public deletePayment(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>(
        'delete',
        this.url + 'histo_cuotas_linea_asegurado/deletepayment',
        {
          headers,
          body
        }
      )
      .pipe(map((res) => res));
  }
}
