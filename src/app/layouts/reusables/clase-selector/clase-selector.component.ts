import {
  Component,
  OnInit,
  Input,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  forwardRef,
  Output,
  EventEmitter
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
import { ClaseService } from 'src/app/services/api/clase.service';

@Component({
  selector: 'clase-selector',
  templateUrl: './clase-selector.component.html',
  styleUrls: ['./clase-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ClaseSelectorComponent),
      multi: true
    },
    ClaseService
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
export class ClaseSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactiveclases'
    | 'allclases'
    | 'getclasesbyteacher'
    | 'getclasesofevalmateria'
    | 'getclasesofcourse'
    | 'getclasesbynivelandcourse'
    | null = null;

  @Input() required = false;
  @Input() showAllOption = false;
  @Input()
  set data(value: any) {
    this._data = value;
    this.tryExecuteOption();
  }
  get data(): any {
    return this._data;
  }
  @Input()
  set optionToExecute(
    value:
      | 'onlyactiveclases'
      | 'allclases'
      | 'getclasesbyteacher'
      | 'getclasesofevalmateria'
      | 'getclasesofcourse'
      | 'getclasesbynivelandcourse'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  @Input()
  set claseASeleccionar(value: any) {
    const id = typeof value === 'object' ? +value.id_clase : +value;
    if (this.clases.length) {
      const match = this.clases.find((c) => +c.id_clase === id);
      if (match) {
        this.claseCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
        this.selected.emit(match.id_clase);
      }
    } else {
      this.pendingValue = id; // guarda el id ya normalizado
    }
  }
  get optionToExecute():
    | 'onlyactiveclases'
    | 'allclases'
    | 'getclasesbyteacher'
    | 'getclasesofevalmateria'
    | 'getclasesofcourse'
    | 'getclasesbynivelandcourse'
    | null {
    return this._optionToExecute!;
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  claseCtrl = new FormControl<any | null>(null);
  public clases: any[] = [];
  filteredClases$!: Observable<any[]>;

  // Para ControlValueAccessor
  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _claseService: ClaseService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.clases = [];
    this.writeValue(null);
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    // validación
    if (this.required) {
      this.claseCtrl.setValidators([Validators.required]);
    }

    // filtro del autocomplete
    this.filteredClases$ = this.claseCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterClases(codigo))
    );

    // emitir cambios y notificar al form padre
    this.claseCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_clase);
      } else if (typeof value === 'string' && !value.trim()) {
        this.claseCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  onSelectClase(id_clase: number) {
    this.selected.emit(id_clase);
  }

  /** Decide qué endpoint usar */
  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.clases = [];

    switch (this.optionToExecute) {
      case 'onlyactiveclases':
        this._claseService
          .getAllActiveClases()
          .subscribe((requestResponse: any) => {
            this.handleClases(requestResponse.data);
            this.loaded.emit();
          });
        break;
      case 'allclases':
        this._claseService.getAllClases().subscribe((requestResponse: any) => {
          this.handleClases(requestResponse?.data);
          this.loaded.emit();
        });
        break;
      case 'getclasesbyteacher':
        if (this._data !== null && this._data !== undefined) {
          this._claseService
            .getClasesByTeacher(this.data)
            .subscribe((requestResponse: any) => {
              this.handleClases(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
      case 'getclasesofevalmateria':
        if (this._data !== null && this._data !== undefined) {
          this._claseService
            .getClasesOfEvalMateria(this.data)
            .subscribe((requestResponse: any) => {
              this.handleClases(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
      case 'getclasesofcourse':
        if (this._data !== null && this._data !== undefined) {
          this._claseService
            .getClasesOfCourse({ id_curso_matricula: this.data })
            .subscribe((requestResponse: any) => {
              this.handleClases(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
      case 'getclasesbynivelandcourse':
        if (this._data !== null && this._data !== undefined) {
          this._claseService
            .getClasesByNivelAndCourse(this.data)
            .subscribe((requestResponse: any) => {
              this.handleClases(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleClases(list: any[]): void {
    // Add "todas" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todasOption = {
        id_clase: 0,
        codigo: this.translate.instant('TODAS')
      };
      this.clases = [todasOption, ...list];
    } else {
      this.clases = list;
    }
    this.filteredClases$ = this.claseCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterClases(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterClases(codigo: string): any[] {
    if (!codigo) return this.clases;
    return this.clases.filter((c) =>
      c.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayClase(clase?: any): string {
    return clase ? clase.codigo : '';
  }

  // === ControlValueAccessor ===

  writeValue(obj: any): void {
    // ⚠️ Si es null, hay que aplicar ya la limpieza sin importar si hay clases cargadas
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    // Si ya hay clases cargadas, podemos aplicar la selección directamente
    if (this.clases.length) {
      this.applySelection(obj);
    } else {
      // Si no, lo guardamos para después
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.claseCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      this.selected.emit(null);
      return;
    }
    const id = typeof value === 'object' ? +value.id_clase : +value;
    const match = this.clases.find((x) => +x.id_clase === id) || null;
    this.claseCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_clase ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.claseCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.claseCtrl.disable() : this.claseCtrl.enable();
    this.cd.markForCheck();
  }
}
