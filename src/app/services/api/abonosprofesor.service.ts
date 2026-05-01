import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * AbonoProfesorService handles operations related to teacher payments, such as retrieving, inserting, updating, and deleting payment records.
 * The service interacts with the backend API to perform these operations.
 */
@Injectable()
export class AbonoProfesorService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ======================== GET Requests ========================

  /**
   * Retrieves the list of payments for a specific teacher.
   * @param abono_profesor The object containing the teacher's payment information.
   * @returns An observable that emits the list of teacher payments.
   */
  public getTeacherPayments(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}abonoprofesor/getteacherpayments`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Retrieves the months with non-repeated payments for a specific teacher.
   * @param abono_profesor The object containing the teacher's payment information.
   * @returns An observable that emits the months with non-repeated payments.
   */
  public getNonRepeatedPaymentMonths(data: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(data);
    return this._http
      .post<any>(`${this.url}abonoprofesor/getnonrepeatedpaymentmonths`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ======================== PUT Requests ========================

  /**
   * Updates an existing teacher payment record.
   * @param abono_profesor The object containing the updated payment information.
   * @returns An observable that emits the result of the update operation.
   */
  public updatePayment(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(`${this.url}abonoprofesor/updatepayment`, body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates a teacher's payment.
   * @param abono_profesor The object containing the payment information to be activated or deactivated.
   * @returns An observable that emits the result of the activation or deactivation operation.
   */
  public activateOrDisactivateAbono(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put(`${this.url}abonoprofesor/activateordisactivateabono`, body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ======================== POST Requests ========================

  /**
   * Inserts a new payment record for a teacher.
   * @param abono_profesor The object containing the payment information to be inserted.
   * @returns An observable that emits the result of the insert operation.
   */
  public insertPayment(data: any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post(`${this.url}abonoprofesor/insertpayment`, body, { headers })
      .pipe(map((res) => res));
  }

  // ======================== DELETE Requests ========================

  /**
   * Deletes a teacher's payment record.
   * @param abono_profesor The object containing the payment information to be deleted.
   * @returns An observable that emits the result of the delete operation.
   */
  public deletePayment(abono_profesor: any): Observable<any> {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    let params = new HttpParams().set('json', JSON.stringify(abono_profesor));
    return this._http
      .delete<any>(`${this.url}abonoprofesor/deletepayment`, {
        params,
        headers
      })
      .pipe(map((res) => res));
  }
}
