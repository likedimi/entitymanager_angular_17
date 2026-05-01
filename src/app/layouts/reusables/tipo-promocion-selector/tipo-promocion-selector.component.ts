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
  selector: 'tipo-promocion-selector',
  templateUrl: './tipo-promocion-selector.component.html',
  styleUrls: ['./tipo-promocion-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TipoPromocionSelectorComponent),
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
export class TipoPromocionSelectorComponent
  implements OnInit, ControlValueAccessor
{
  @Input() required = false;
  @Input()
  set tipoASeleccionar(value: any) {
    const normalizedValue = this.normalizeForzarCurso(value);
    if (this.tipos.length) {
      const match = this.tipos.find((t) => t.forzar_curso === normalizedValue);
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
      { forzar_curso: 0, codigo: this.translate.instant('AUTOMATICO') },
      {
        forzar_curso: 1,
        codigo: this.translate.instant('FORZAR_REPETIR_CURSO')
      },
      {
        forzar_curso: 2,
        codigo: this.translate.instant('FORZAR_SUPERAR_CURSO')
      }
    ];

    this.filteredTipos$ = this.tipoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterTipos(codigo))
    );

    this.tipoCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.tipoSeleccionado.emit(value.forzar_curso);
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
    const id = this.normalizeForzarCurso(value);
    const match = this.tipos.find((x) => x.forzar_curso === id) || null;
    this.tipoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  private normalizeForzarCurso(value: any): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private filterTipos(codigo: string): any[] {
    if (!codigo) return this.tipos;
    return this.tipos.filter((c) =>
      c.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayTipo(tipo?: any): string {
    return tipo ? tipo.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined || obj === '') {
      this.applySelection(null);
      return;
    }

    if (this.tipos.length) {
      this.applySelection(this.normalizeForzarCurso(obj));
    } else {
      this.pendingValue = this.normalizeForzarCurso(obj);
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
