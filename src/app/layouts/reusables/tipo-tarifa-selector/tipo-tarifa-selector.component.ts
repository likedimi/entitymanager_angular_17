import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  forwardRef
} from '@angular/core';
import {
  FormControl,
  NG_VALUE_ACCESSOR,
  ControlValueAccessor,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'tipo-tarifa-selector',
  templateUrl: './tipo-tarifa-selector.component.html',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TipoTarifaSelectorComponent),
      multi: true
    }
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TipoTarifaSelectorComponent
  implements OnInit, ControlValueAccessor
{
  @Input() required = false;
  @Input()
  set tipoASeleccionar(value: any) {
    const normalizedValue = this.normalizeValue(value);
    if (this.tipos.length) {
      const match = this.tipos.find(
        (t) => t.id_tipo_tarifa === normalizedValue
      );
      if (match || normalizedValue === null) {
        this.applySelection(normalizedValue);
      }
    } else {
      this.pendingValue = normalizedValue;
    }
  }

  @Output() tipoSeleccionado = new EventEmitter<number>();
  @Output() loaded = new EventEmitter<void>();

  tipoCtrl = new FormControl<any | null>(null);
  tipos: any[] = [];
  filteredTipos$!: Observable<any[]>;
  private pendingValue: number | null = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.tipoCtrl.setValidators([Validators.required]);
    }

    this.tipos = [
      { id_tipo_tarifa: 1, tipo_tarifa: this.translate.instant('TARIFA_FIJA') },
      {
        id_tipo_tarifa: 2,
        tipo_tarifa: this.translate.instant('TARIFA_DINAMICA')
      }
    ];

    this.filteredTipos$ = this.tipoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.tipo_tarifa)),
      map((tipo_tarifa) => this.filterTipos(tipo_tarifa))
    );

    this.tipoCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.tipo_tarifa != null) {
        this.onChange(value);
        this.onTouched();
        this.tipoSeleccionado.emit(value.id_tipo_tarifa);
      } else if (typeof value === 'string' && !value.trim()) {
        this.tipoCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
      }
    });

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.loaded.emit();
  }

  private applySelection(value: number | null) {
    if (value == null) {
      this.tipoCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }
    const id = this.normalizeValue(value);
    const match = this.tipos.find((x) => x.id_tipo_tarifa === id) || null;
    this.tipoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  private normalizeValue(value: any): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private filterTipos(name: string): any[] {
    if (!name) return this.tipos;
    return this.tipos.filter((c) =>
      c.tipo_tarifa.toLowerCase().includes(name.toLowerCase())
    );
  }

  displayTipo(tipo?: any): string {
    return tipo ? tipo.tipo_tarifa : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined || obj === '') {
      this.applySelection(null);
      return;
    }

    if (this.tipos.length) {
      this.applySelection(this.normalizeValue(obj));
    } else {
      this.pendingValue = this.normalizeValue(obj);
    }

    this.cd.markForCheck();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.tipoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.tipoCtrl.disable() : this.tipoCtrl.enable();
    this.cd.markForCheck();
  }
}
