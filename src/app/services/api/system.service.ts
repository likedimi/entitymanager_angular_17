import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { System } from '../../dbinterfaces/system';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * SystemService provides methods to manage system configuration settings.
 * This service handles operations like retrieving system configuration,
 * and activating/deactivating various system features.
 */
@Injectable()
export class SystemService {
  /**
   * Base URL for the API endpoints.
   */
  public url: any = new BehaviorSubject<any>({});

  /**
   * Creates an instance of SystemService.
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
   * Retrieves the system configuration.
   * @returns An Observable emitting an array of system configurations.
   */
  public getSystemConf(): Observable<System[]> {
    return this._http
      .get<System[]>(`${this.url}system/getsystemcongf`)
      .pipe(map((res) => res));
  }

  // ============================================
  //               PUT Requests
  // ============================================

  /**
   * Activates or deactivates the rating period.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateRatingPeriode(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivateratingperiode`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates the visual rating period.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateVisualRatingPeriode(
    sistema: System
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivatevisualratingperiode`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates external insurance.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateExternalInsurance(
    sistema: System
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivateexternalinsurance`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates the MatrDue setting.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateMatrDue(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/activateordisactivatematrdue`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates the legal email sending setting.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateLegalEmailSend(sistema: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivatelegalemailsend`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates student PayPal payments.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateStudientPayPalPayments(
    sistema: System
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivatestudientpaypalpayments`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates notifications.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateNotif(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/activateordisactivatenotif`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates partner PayPal payments.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivatePartnerPayPalPayments(
    sistema: System
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivatepartnerpaypalpayments`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates insured PayPal payments.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivateInsuredPayPalPayments(
    sistema: System
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivateinsuredpaypalpayments`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Activates or deactivates the inscription of students in the same year.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public activateOrDisactivaInscrStudientSameYear(
    sistema: System
  ): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(
        `${this.url}system/activateordisactivainscrstudientsameyear`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Updates the PayPal client ID.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updatePayPalClientId(sistema: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updatepaypalclientid`, sistema, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the rating period.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateRatingPeriode(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updateratingperiode`, sistema, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the visual rating period.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateVisualRatingPeriode(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updatevisualratingperiode`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the renovation days.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateRenovationDays(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updaterenovationdays`, sistema, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the student inscription years.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateStudientInscrYears(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updatestudientinscryears`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the renovation days advise.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateRenovationDaysAdvise(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updaterenovationdaysadvise`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the legal information of the insured.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateLegalAsegurado(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json;' });
    return this._http
      .put<any>(`${this.url}system/updatelegalasegurado`, sistema, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the insured model.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateInsuredModel(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json;' });
    return this._http
      .put<any>(`${this.url}system/updateinsuredmodel`, sistema, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the tariff type.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateTarifaType(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json;' });
    return this._http
      .put<any>(`${this.url}system/updatetarifatype`, sistema, { headers })
      .pipe(map((res) => res));
  }

  /**
   * Updates the external insurance preferences.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateExternalInsurancePreferences(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json;' });
    return this._http
      .put<any>(
        `${this.url}system/updateexternalinsurancepreferences`,
        sistema,
        { headers }
      )
      .pipe(map((res) => res));
  }

  /**
   * Updates the own insurance preferences.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateOwnInsurancePreferences(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json;' });
    return this._http
      .put<any>(`${this.url}system/updateowninsurancepreferences`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the days to disable partners.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateDaysDisablePartners(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updatedaysdisablepartners`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the days to disable insureds.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateDaysDisableInsureds(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updatedaysdisableinsureds`, sistema, {
        headers
      })
      .pipe(map((res) => res));
  }

  /**
   * Updates the two factor authentication setting.
   * @param sistema Object containing the system data to update.
   * @returns An Observable emitting the server's response.
   */
  public updateTwoFactorAuth(sistema: System): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this._http
      .put<any>(`${this.url}system/updatetwofactorauth`, sistema, { headers })
      .pipe(map((res) => res));
  }
}
