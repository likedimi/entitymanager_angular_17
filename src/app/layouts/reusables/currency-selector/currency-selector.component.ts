import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  Input,
  OnInit,
  ViewChild,
  ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';

import {
  CURRENCIES,
  CURRENCIES_BY_CODE,
  Currency
} from './currencies.data';

@Component({
  selector: 'app-currency-selector',
  standalone: true,
  templateUrl: './currency-selector.component.html',
  styleUrl: './currency-selector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CurrencySelectorComponent),
      multi: true
    }
  ]
})
export class CurrencySelectorComponent implements OnInit, ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = '';
  @Input() defaultCurrency = 'EUR';
  @Input() appearance: 'fill' | 'outline' = 'outline';
  @Input() containerClass = '';
  @Input() required = false;

  @ViewChild(MatMenuTrigger) menuTrigger?: MatMenuTrigger;
  @ViewChild('searchInput') searchInputRef?: ElementRef<HTMLInputElement>;

  currencies: Currency[] = CURRENCIES;
  filteredCurrencies: Currency[] = CURRENCIES;
  selectedCurrency: Currency = CURRENCIES_BY_CODE['EUR'];
  searchTerm = '';
  disabled = false;

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.selectedCurrency =
      CURRENCIES_BY_CODE[(this.defaultCurrency || 'EUR').toUpperCase()] ||
      CURRENCIES_BY_CODE['EUR'];
  }

  // =========================
  //    ControlValueAccessor
  // =========================
  writeValue(value: string | null | undefined): void {
    const defaultC =
      CURRENCIES_BY_CODE[(this.defaultCurrency || 'EUR').toUpperCase()] ||
      CURRENCIES_BY_CODE['EUR'];

    if (value === null || value === undefined || value === '') {
      this.selectedCurrency = defaultC;
      this.cd.markForCheck();
      return;
    }

    const code = String(value).trim().toUpperCase();
    const found = CURRENCIES_BY_CODE[code];
    this.selectedCurrency = found || defaultC;
    this.cd.markForCheck();
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cd.markForCheck();
  }

  // =========================
  //       UI handlers
  // =========================
  selectCurrency(c: Currency): void {
    this.selectedCurrency = c;
    this.searchTerm = '';
    this.filteredCurrencies = this.currencies;
    this.menuTrigger?.closeMenu();
    this.emitValue();
    this.cd.markForCheck();
  }

  filterCurrencies(term: string): void {
    const q = (term || '').toLowerCase().trim();
    if (!q) {
      this.filteredCurrencies = this.currencies;
      return;
    }
    this.filteredCurrencies = this.currencies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }

  onMenuOpened(): void {
    this.filteredCurrencies = this.currencies;
    this.searchTerm = '';
    setTimeout(() => this.searchInputRef?.nativeElement.focus(), 0);
  }

  onBlur(): void {
    this.onTouched();
  }

  stop(event: Event): void {
    event.stopPropagation();
  }

  // =========================
  //        Emisor
  // =========================
  private emitValue(): void {
    this.onChange(this.selectedCurrency.code);
  }

  trackByCode(_: number, c: Currency): string {
    return c.code;
  }

  get currentSymbol(): string {
    return this.selectedCurrency?.symbol || '€';
  }

  get currentCode(): string {
    return this.selectedCurrency?.code || 'EUR';
  }

  get currentName(): string {
    return this.selectedCurrency?.name || 'Euro';
  }
}
