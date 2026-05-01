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
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'porcentaje-cobertura-selector',
  templateUrl: './porcentaje-cobertura-selector.component.html',
  styleUrls: ['./porcentaje-cobertura-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PorcentajeCoberturaSelectorComponent),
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
export class PorcentajeCoberturaSelectorComponent
  implements OnInit, ControlValueAccessor
{
  @Input() required = false;
  @Input()
  set porcentajeASeleccionar(value: any) {
    if (this.porcentajes.length) {
      const match = this.porcentajes.find((t) => t.id_cobertura === value);
      if (match) {
        this.porcentajeCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() porcentajeSeleccionado = new EventEmitter<number>();
  @Output() loaded = new EventEmitter<void>();

  porcentajeCtrl = new FormControl<any | null>(null);
  porcentajes: any[] = [];
  filteredPorcentajes$!: Observable<any[]>;
  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    if (this.required) {
      this.porcentajeCtrl.setValidators([Validators.required]);
    }

    this.porcentajes = Array.from({ length: 21 }, (_, i) => {
      const value = i * 5;
      return { id_cobertura: value, codigo: value.toString() };
    });

    this.filteredPorcentajes$ = this.porcentajeCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterPorcentajes(codigo))
    );

    this.porcentajeCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.porcentajeSeleccionado.emit(value.id_cobertura);
      } else if (typeof value === 'string' && !value.trim()) {
        this.porcentajeCtrl.setValue(null, { emitEvent: false });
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

  private applySelection(value: any) {
    if (value == null) {
      this.porcentajeCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }
    const id = typeof value === 'object' ? value.id_cobertura : value;
    const match = this.porcentajes.find((x) => x.id_cobertura === id) || null;
    this.porcentajeCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  private filterPorcentajes(codigo: string): any[] {
    if (!codigo) return this.porcentajes;
    return this.porcentajes.filter((c) =>
      c.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayPorcentaje(porcentaje?: any): string {
    return porcentaje ? porcentaje.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.porcentajes.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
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
    this.porcentajeCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.porcentajeCtrl.disable() : this.porcentajeCtrl.enable();
    this.cd.markForCheck();
  }
}
