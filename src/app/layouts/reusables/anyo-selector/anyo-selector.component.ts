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
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { GlobalMethodsService } from 'src/app/services/api/globalmethods.service';

@Component({
  selector: 'anyo-selector',
  templateUrl: './anyo-selector.component.html',
  styleUrls: ['./anyo-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AnyoSelectorComponent),
      multi: true
    },
    GlobalMethodsService
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AnyoSelectorComponent implements OnInit, ControlValueAccessor {
  private _optionToExecute: 'getyears' | 'getyearsasegurado' | null = null;

  @Input() required = false;
  @Input() name = null;

  private _initialized = false;

  @Input()
  set optionToExecute(value: 'getyears' | 'getyearsasegurado' | null) {
    this._optionToExecute = value;
    // Solo ejecutar si ya se inicializó el componente
    if (this._initialized) {
      this.tryExecuteOption();
    }
  }
  get optionToExecute(): 'getyears' | 'getyearsasegurado' | null {
    return this._optionToExecute!;
  }

  @Input()
  set anyoASeleccionar(value: any) {
    // Guardar siempre como pendingValue para aplicar cuando los años estén cargados
    this.pendingValue = value;

    // Si ya hay años cargados, aplicar inmediatamente
    if (this.anyos.length) {
      this.applyPendingSelection();
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<any>();

  anyoCtrl = new FormControl<any | null>(null);
  anyos: any[] = [];

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _globalMethodsService: GlobalMethodsService
  ) {}

  resetData() {
    this.anyos = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.anyoCtrl.setValidators([Validators.required]);
    }

    this.anyoCtrl.valueChanges.subscribe((value) => {
      if (value && typeof value === 'object') {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value);
      } else if (value === null) {
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this._initialized = true;
    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.anyos = [];

    switch (this.optionToExecute) {
      case 'getyears':
        this._globalMethodsService.getYears().subscribe((res: any) => {
          // El servicio puede devolver el array directamente o dentro de res.data
          const data = Array.isArray(res) ? res : res.data || [];
          this.handleAnyos(data);
          this.loaded.emit();
        });
        break;
      case 'getyearsasegurado':
        this._globalMethodsService.getYearsAsegurado().subscribe((res: any) => {
          // El servicio puede devolver el array directamente o dentro de res.data
          const data = Array.isArray(res) ? res : res.data || [];
          this.handleAnyos(data);
          this.loaded.emit();
        });
        break;
    }
  }

  private handleAnyos(list: any[]): void {
    this.anyos = list;

    // Aplicar selección pendiente si existe
    this.applyPendingSelection();

    this.cd.markForCheck();
  }

  private applyPendingSelection(): void {
    if (this.pendingValue === null || this.pendingValue === undefined) return;
    if (!this.anyos.length) return;

    // Buscar el año que coincida (comparar como números para evitar problemas de tipos)
    const anyoToFind =
      typeof this.pendingValue === 'object'
        ? this.pendingValue.anyo
        : Number(this.pendingValue);

    const match = this.anyos.find((a) => Number(a.anyo) === anyoToFind);

    if (match) {
      this.anyoCtrl.setValue(match, { emitEvent: false });
      this.onChange(match);
      this.selected.emit(match);
      this.pendingValue = null;
      this.cd.markForCheck();
    }
  }

  displayAnyo(anyo?: any): string {
    return anyo ? anyo.anyo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.anyos.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.anyoCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    // Si value es un objeto con propiedad anyo, extraer el valor
    const anyoValue = typeof value === 'object' ? value.anyo : Number(value);
    const match = this.anyos.find((x) => Number(x.anyo) === anyoValue) || null;
    this.anyoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.anyoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.anyoCtrl.disable() : this.anyoCtrl.enable();
    this.cd.markForCheck();
  }
}
