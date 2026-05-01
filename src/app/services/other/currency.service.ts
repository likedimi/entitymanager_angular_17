import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  CURRENCIES_BY_CODE,
  Currency
} from 'src/app/layouts/reusables/currency-selector/currencies.data';
import * as localforage from 'localforage';

/**
 * Servicio global que expone el simbolo de moneda configurado en el centro.
 * Se inicializa desde IndexedDB al arrancar la app y se actualiza
 * cuando el admin cambia la divisa en confcentro.
 */
@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private divisa$: BehaviorSubject<string> = new BehaviorSubject<string>('EUR');
  private symbol$: BehaviorSubject<string> = new BehaviorSubject<string>('€');

  constructor() {
    this.loadFromStorage();
  }

  private async loadFromStorage(): Promise<void> {
    const code: string | null = await localforage.getItem('divisa');
    if (code) {
      this.setDivisa(code);
    }
  }

  /**
   * Establece la divisa actual y persiste en IndexedDB.
   * @param code Codigo ISO 4217 (EUR, USD, ...)
   */
  public setDivisa(code: string): void {
    const upper = (code || 'EUR').toUpperCase();
    const currency: Currency | undefined = CURRENCIES_BY_CODE[upper];
    this.divisa$.next(upper);
    this.symbol$.next(currency?.symbol || '€');
    localforage.setItem('divisa', upper);
  }

  /**
   * Devuelve el codigo ISO de la divisa actual como observable.
   */
  public getDivisa(): Observable<string> {
    return this.divisa$.asObservable();
  }

  /**
   * Devuelve el simbolo de la divisa actual como observable.
   */
  public getSymbol(): Observable<string> {
    return this.symbol$.asObservable();
  }

  /**
   * Devuelve el simbolo actual de forma sincrona (snapshot).
   */
  public get symbol(): string {
    return this.symbol$.getValue();
  }

  /**
   * Devuelve el codigo ISO actual de forma sincrona (snapshot).
   */
  public get divisa(): string {
    return this.divisa$.getValue();
  }
}
