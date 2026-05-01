import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ConfigService } from '../other/config.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * DashboardService manages all operations related to the main dashboard.
 * This includes retrieving KPIs, balance information, recent activity, and alerts.
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    public _http: HttpClient,
    public _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  /**
   * Gets KPIs: total alumnos, socios, asegurados activos
   */
  public getKpis(): Observable<any> {
    return this._http
      .get<any>(this.url + 'dashboard/getkpis')
      .pipe(map((res) => res));
  }

  /**
   * Gets detailed balance info for the current year
   */
  public getBalanceDetail(): Observable<any> {
    return this._http
      .get<any>(this.url + 'dashboard/getbalancedetail')
      .pipe(map((res) => res));
  }

  /**
   * Gets recent activity from monitorizacion
   */
  public getRecentActivity(): Observable<any> {
    return this._http
      .get<any>(this.url + 'dashboard/getrecentactivity')
      .pipe(map((res) => res));
  }

  /**
   * Gets monthly balance data for charts
   */
  public getBalanceMonthly(): Observable<any> {
    return this._http
      .get<any>(this.url + 'dashboard/getbalancemonthly')
      .pipe(map((res) => res));
  }

  /**
   * Gets detailed vencimientos (payment expirations)
   */
  public getVencimientosDetail(): Observable<any> {
    return this._http
      .get<any>(this.url + 'dashboard/getvencimientosdetail')
      .pipe(map((res) => res));
  }

  /**
   * Gets detailed expired insurance cards
   */
  public getSegurosCaducados(): Observable<any> {
    return this._http
      .get<any>(this.url + 'dashboard/getseguroscaducados')
      .pipe(map((res) => res));
  }
}
