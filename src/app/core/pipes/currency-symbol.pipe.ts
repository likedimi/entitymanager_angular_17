import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyService } from 'src/app/services/other/currency.service';

/**
 * Pipe que devuelve el simbolo de la moneda configurada en el centro.
 * Uso: {{ '' | currencySymbol }} => '€' (o '$', '£', etc.)
 *
 * Opcionalmente se puede usar con un valor numerico:
 *   {{ 100 | currencySymbol }} => '100 €'
 */
@Pipe({
  name: 'currencySymbol',
  standalone: true,
  pure: false
})
export class CurrencySymbolPipe implements PipeTransform {
  constructor(private _currencyService: CurrencyService) {}

  transform(value?: any): string {
    const symbol = this._currencyService.symbol;
    if (value === null || value === undefined || value === '') {
      return symbol;
    }
    return symbol;
  }
}
