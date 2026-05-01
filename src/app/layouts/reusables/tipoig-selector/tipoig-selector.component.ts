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

interface TipoIG {
  id_tipo_ig: number;
  nombre: string;
}

@Component({
  selector: 'tipoig-selector',
  templateUrl: './tipoig-selector.component.html',
  styleUrls: ['./tipoig-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TipoigSelectorComponent),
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
export class TipoigSelectorComponent implements OnInit, ControlValueAccessor {
  @Input() required = false;
  @Input() showAllOption = false;
  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  tipoigCtrl = new FormControl<TipoIG | null>(null);
  filteredTipoigs$!: Observable<TipoIG[]>;
  tipoigs: TipoIG[] = [];

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) this.tipoigCtrl.setValidators([Validators.required]);

    // carga estática (equivalente a la respuesta de un servicio)
    const tipoigsList = [
      { id_tipo_ig: 1, nombre: this.translate.instant('INGRESO') },
      { id_tipo_ig: 2, nombre: this.translate.instant('GASTO') }
    ];

    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_tipo_ig: 0,
        nombre: this.translate.instant('TODOS')
      };
      this.tipoigs = [todosOption, ...tipoigsList];
    } else {
      this.tipoigs = tipoigsList;
    }

    this.filteredTipoigs$ = this.tipoigCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre || '')),
      map((nombre) => this.filterTipoigs(nombre))
    );

    this.tipoigCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.id_tipo_ig != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_tipo_ig);
      } else if (typeof value === 'string' && !value.trim()) {
        this.tipoigCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    // emite loaded como hacen los selectores con API
    this.loaded.emit();

    // si había un valor pendiente (patch antes de cargar), aplícalo
    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  resetData() {
    // por coherencia con otros selectores
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  displayTipoig(tipoig?: TipoIG): string {
    return tipoig ? tipoig.nombre : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.tipoigs.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.tipoigCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_tipo_ig : value;
    const match = this.tipoigs.find((x) => x.id_tipo_ig === id) || null;
    this.tipoigCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_tipo_ig ?? null);
  }

  private filterTipoigs(nombre: string): TipoIG[] {
    if (!nombre) return this.tipoigs;
    return this.tipoigs.filter((t) =>
      t.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.tipoigCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.tipoigCtrl.disable() : this.tipoigCtrl.enable();
    this.cd.markForCheck();
  }
}
