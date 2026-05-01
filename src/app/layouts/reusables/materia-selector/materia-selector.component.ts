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
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MateriaService } from 'src/app/services/api/materia.service';

@Component({
  selector: 'materia-selector',
  templateUrl: './materia-selector.component.html',
  styleUrl: './materia-selector.component.scss',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MateriaSelectorComponent),
      multi: true
    },
    MateriaService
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
export class MateriaSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactivematerias'
    | 'allmaterias'
    | 'getmateriasbyteacherandclass'
    | 'getmateriasofclase'
    | null = null;

  @Input() required = false;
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
      | 'onlyactivematerias'
      | 'allmaterias'
      | 'getmateriasbyteacherandclass'
      | 'getmateriasofclase'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivematerias'
    | 'allmaterias'
    | 'getmateriasbyteacherandclass'
    | 'getmateriasofclase'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set materiaASeleccionar(value: any) {
    if (this.materias.length) {
      const match = this.materias.find((m) => m.id_materia === value);
      if (match) {
        this.materiaCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  materiaCtrl = new FormControl<any | null>(null);
  public materias: any[] = [];
  filteredMaterias$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _materiaService: MateriaService
  ) {}

  resetData() {
    this._data = null;
    this.materias = [];
    this.writeValue(null);
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.materiaCtrl.setValidators([Validators.required]);
    }

    this.filteredMaterias$ = this.materiaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterMaterias(codigo))
    );

    this.materiaCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_materia);
      } else if (typeof value === 'string' && !value.trim()) {
        this.materiaCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  onSelectMateria(id_materia: number) {
    this.selected.emit(id_materia);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.materias = [];

    switch (this._optionToExecute) {
      case 'onlyactivematerias':
        this._materiaService
          .getAllActiveMaterias()
          .subscribe((requestResponse: any) => {
            this.handleMaterias(requestResponse?.data);
            this.loaded.emit();
          });
        break;
      case 'allmaterias':
        this._materiaService
          .getAllMaterias()
          .subscribe((requestResponse: any) => {
            this.handleMaterias(requestResponse?.data);
            this.loaded.emit();
          });
        break;
      case 'getmateriasbyteacherandclass':
        if (this._data !== null && this._data !== undefined) {
          this._materiaService
            .getMateriasByTeacherAndClass(this.data)
            .subscribe((requestResponse: any) => {
              this.handleMaterias(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
      case 'getmateriasofclase':
        if (this._data !== null && this._data !== undefined) {
          this._materiaService
            .getMateriasOfClase(this.data)
            .subscribe((requestResponse: any) => {
              this.handleMaterias(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleMaterias(list: any[]): void {
    this.materias = list;
    this.filteredMaterias$ = this.materiaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterMaterias(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }
    this.cd.markForCheck();
  }

  private filterMaterias(codigo: string): any[] {
    if (!codigo) return this.materias;
    return this.materias.filter((m) =>
      m.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayMateria(materia?: any): string {
    return materia ? materia.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.materias.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.materiaCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }
    const id = typeof value === 'object' ? value.id_materia : value;
    const match = this.materias.find((m) => m.id_materia === id) || null;
    this.materiaCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.materiaCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.materiaCtrl.disable() : this.materiaCtrl.enable();
    this.cd.markForCheck();
  }
}
