import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * RenovacionService manages all operations related to insured person renewals.
 * This includes retrieving renewal information, managing family members,
 * and handling renewal processes for insured persons.
 *
 */
@Injectable()
export class RenovacionService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of RenovacionService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   */
  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  // ============================================
  //               GET Requests
  // ============================================

  /**
   * Gets detailed advice about insured persons with expiring dates.
   * @returns An Observable emitting the expiration dates details.
   */
  public getAseguradoExpireDatesAdviseDetail(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'renovacionasegurado/getaseguradoexpiredatesadvisedetail'
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the total count of pending renewals for management.
   * @returns An Observable emitting the total count.
   */
  public getTotalPendingAseguradoManagementRenovation(): Observable<any> {
    return this._http
      .get<any>(
        this.url +
          'renovacionasegurado/gettotalpendingaseguradomanagementrenovation'
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the list of pending renewals for management.
   * @returns An Observable emitting the pending renewals list.
   */
  public getPendingAseguradoManagementRenovation(): Observable<any> {
    return this._http
      .get<any>(
        this.url + 'renovacionasegurado/getpendingaseguradomanagementrenovation'
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the top/latest renewals for a specific insured person.
   * @param data Object containing the insured person identification.
   * @returns An Observable emitting the renewals list.
   */
  public getTopRenovaciones(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'renovacionasegurado/gettoprenovaciones', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Gets family information for a specific insured person renewal.
   * @param data Object containing the insured person or renewal ID.
   * @returns An Observable emitting the family members list.
   */
  public getFamilyInfo(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'renovacionasegurado/getaseguradosfamilybyidasegurado',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the last/most recent renewal information for an insured person.
   * @param data Object containing the insured person ID.
   * @returns An Observable emitting the last renewal information.
   */
  public getLastInfoAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'renovacionasegurado/getlastrenovacioninfobyidasegurado',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets renewal information by renewal ID.
   * @param data Object containing the renewal ID.
   * @returns An Observable emitting the renewal information.
   */
  public getInfoAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url +
          'renovacionasegurado/getrenovacioninfobyidrenovacionasegurado',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the renewal ID by insured person ID.
   * @param data Object containing the insured person ID.
   * @returns An Observable emitting the renewal ID.
   */
  public getIdRenovacionAseguradoByIdAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(
        this.url + 'renovacionasegurado/getidrenovacionaseguradobyidasegurado',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Gets the status/state of an insured person.
   * @param data Object containing the insured person ID and year.
   * @returns An Observable emitting the insured person status.
   */
  public getEstadoAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'renovacionasegurado/getestadoasegurado', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //              POST Requests
  // ============================================

  /**
   * Processes the renewal for an insured person and their family.
   * @param data Array containing the insured person and family members data.
   * @returns An Observable emitting the response after renewal.
   */
  public renovar(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'renovacionasegurado/renovar', body, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Adds a family member to a renewal.
   * @param data Object containing the family member information.
   * @returns An Observable emitting the response after insertion.
   */
  public addFamilyMember(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .post<any>(this.url + 'renovacionasegurado/addfamilymember', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  // ============================================
  //              PUT Requests
  // ============================================

  /**
   * Updates a renewal record.
   * @param data Object containing the updated renewal information.
   * @returns An Observable emitting the response after update.
   */
  public updateRenovacionAsegurado(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(
        this.url + 'renovacionasegurado/updaterenovacionasegurado',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  /**
   * Updates the document name/filename for a renewal.
   * @param data Object containing the renewal ID and new document name.
   * @returns An Observable emitting the response after update.
   */
  public updateDocName(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'renovacionasegurado/updatedocname', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates a family member record.
   * @param data Object containing the updated family member information.
   * @returns An Observable emitting the response after update.
   */
  public updateFamilyMember(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(this.url + 'renovacionasegurado/updatefamilymember', body, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Saves the legal agreement terms filename for a renewal.
   * @param data Object containing the renewal ID and filename.
   * @returns An Observable emitting the response after save.
   */
  public saveAgreementThermsFilename(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .put<any>(
        this.url + 'renovacionasegurado/saveagreementthermsfilename',
        body,
        {
          headers
        }
      )
      .pipe(map((res) => res));
  }

  // ============================================
  //            DELETE Requests
  // ============================================

  /**
   * Deletes a family member from a renewal.
   * @param data Object containing the family member ID to be deleted.
   * @returns An Observable emitting the response after deletion.
   */
  public deleteFamilyMember(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http
      .request<any>(
        'delete',
        this.url + 'renovacionasegurado/deletefamilymember',
        {
          headers,
          body
        }
      )
      .pipe(map((res) => res));
  }
}
