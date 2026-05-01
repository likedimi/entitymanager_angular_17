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
import { parsePhoneNumberFromString } from 'libphonenumber-js';

import {
  COUNTRIES,
  COUNTRIES_BY_ISO2,
  COUNTRIES_BY_DIAL_DESC,
  Country
} from './countries.data';

@Component({
  selector: 'app-phone-input',
  standalone: true,
  templateUrl: './phone-input.component.html',
  styleUrl: './phone-input.component.scss',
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
      useExisting: forwardRef(() => PhoneInputComponent),
      multi: true
    }
  ]
})
export class PhoneInputComponent implements OnInit, ControlValueAccessor {
  /** Etiqueta del campo (soporta clave i18n ya resuelta o texto plano) */
  @Input() label = '';
  /** Placeholder del input numerico */
  @Input() placeholder = '';
  /** ISO2 del pais por defecto cuando el valor viene vacio o no se puede detectar */
  @Input() defaultCountry = 'es';
  /** Appearance de mat-form-field */
  @Input() appearance: 'fill' | 'outline' = 'outline';
  /** Clase adicional para el contenedor */
  @Input() containerClass = '';
  /** Indica si el campo es obligatorio. Anade un asterisco al label. */
  @Input() required = false;

  @ViewChild(MatMenuTrigger) menuTrigger?: MatMenuTrigger;
  @ViewChild('searchInput') searchInputRef?: ElementRef<HTMLInputElement>;

  countries: Country[] = COUNTRIES;
  filteredCountries: Country[] = COUNTRIES;
  selectedCountry: Country = COUNTRIES_BY_ISO2['es'];
  localNumber = '';
  searchTerm = '';
  disabled = false;

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.selectedCountry =
      COUNTRIES_BY_ISO2[(this.defaultCountry || 'es').toLowerCase()] ||
      COUNTRIES_BY_ISO2['es'];
  }

  // =========================
  //    ControlValueAccessor
  // =========================
  writeValue(value: string | null | undefined): void {
    const defaultC =
      COUNTRIES_BY_ISO2[(this.defaultCountry || 'es').toLowerCase()] ||
      COUNTRIES_BY_ISO2['es'];

    if (value === null || value === undefined || value === '') {
      this.selectedCountry = defaultC;
      this.localNumber = '';
      this.cd.markForCheck();
      return;
    }

    const raw = String(value).trim();
    // Limpiar cualquier cosa que no sea digito (espacios, +, -, (), 00 inicial...)
    let digits = raw.replace(/\D/g, '');
    // Quitar 00 inicial si lo hubiera
    if (digits.startsWith('00')) {
      digits = digits.substring(2);
    }

    if (!digits) {
      this.selectedCountry = defaultC;
      this.localNumber = '';
      this.cd.markForCheck();
      return;
    }

    // 1) Intentar parsear con libphonenumber-js como numero E.164
    try {
      const parsed = parsePhoneNumberFromString('+' + digits);
      if (parsed && parsed.country && parsed.isValid()) {
        const c = COUNTRIES_BY_ISO2[parsed.country.toLowerCase()];
        if (c) {
          this.selectedCountry = c;
          this.localNumber = parsed.nationalNumber.toString();
          this.cd.markForCheck();
          return;
        }
      }
    } catch {
      // sigue al fallback
    }

    // 2) Fallback: match por prefijo mas largo (solo si el numero parece tener prefijo)
    //    Evitamos false positives si el numero es corto (< dialCode + 4 digitos nacionales)
    const byPrefix = COUNTRIES_BY_DIAL_DESC.find(
      (c) =>
        digits.startsWith(c.dialCode) && digits.length - c.dialCode.length >= 5
    );
    if (byPrefix) {
      this.selectedCountry = byPrefix;
      this.localNumber = digits.substring(byPrefix.dialCode.length);
      this.cd.markForCheck();
      return;
    }

    // 3) Asumir numero nacional del pais por defecto
    this.selectedCountry = defaultC;
    this.localNumber = digits;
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
  onNumberInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Permite al usuario escribir espacios/guiones pero internamente guarda solo digitos
    const digits = input.value.replace(/\D/g, '');
    this.localNumber = digits;
    // Refleja en el DOM para mantener el cursor coherente
    if (input.value !== digits) {
      input.value = digits;
    }
    this.emitValue();
  }

  onBlur(): void {
    this.onTouched();
  }

  selectCountry(c: Country): void {
    this.selectedCountry = c;
    this.searchTerm = '';
    this.filteredCountries = this.countries;
    this.menuTrigger?.closeMenu();
    this.emitValue();
    this.cd.markForCheck();
  }

  filterCountries(term: string): void {
    const q = (term || '').toLowerCase().trim();
    if (!q) {
      this.filteredCountries = this.countries;
      return;
    }
    this.filteredCountries = this.countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso2.includes(q) ||
        c.dialCode.includes(q) ||
        ('+' + c.dialCode).includes(q)
    );
  }

  onMenuOpened(): void {
    this.filteredCountries = this.countries;
    this.searchTerm = '';
    setTimeout(() => this.searchInputRef?.nativeElement.focus(), 0);
  }

  /** Evita que el click en el buscador cierre el menu */
  stop(event: Event): void {
    event.stopPropagation();
  }

  // =========================
  //        Emisor
  // =========================
  private emitValue(): void {
    const digits = (this.localNumber || '').replace(/\D/g, '');
    if (!digits) {
      this.onChange('');
      return;
    }
    // Formato final: dialCode + digits. Sin +, sin 00, sin espacios.
    this.onChange(this.selectedCountry.dialCode + digits);
  }

  /** TrackBy para la lista de paises */
  trackByIso(_: number, c: Country): string {
    return c.iso2;
  }

  /** Expone el iso2 actual para el SVG */
  get currentIso2(): string {
    return this.selectedCountry?.iso2 || 'ww';
  }

  /** Expone el dialCode actual */
  get currentDial(): string {
    return this.selectedCountry?.dialCode || '';
  }
}
