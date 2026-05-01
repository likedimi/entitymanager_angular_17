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
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { ConfigService } from 'src/app/services/other/config.service';

@Component({
  selector: 'alumno-selector',
  templateUrl: './alumno-selector.component.html',
  styleUrls: ['./alumno-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AlumnoSelectorComponent),
      multi: true
    },
    AlumnoService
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
export class AlumnoSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactivealumnos'
    | 'allalumnos'
    | 'getalumnosbyclase'
    | 'getalumnosbycourse'
    | 'getalumnosprematricula'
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
      | 'onlyactivealumnos'
      | 'allalumnos'
      | 'getalumnosbyclase'
      | 'getalumnosbycourse'
      | 'getalumnosprematricula'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivealumnos'
    | 'allalumnos'
    | 'getalumnosbyclase'
    | 'getalumnosbycourse'
    | 'getalumnosprematricula'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set alumnoASeleccionar(value: any) {
    if (this.alumnos.length) {
      const match = this.alumnos.find((t) => t.id_tutor === value);
      if (match) {
        this.alumnoCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number | null>();
  // Output adicional para componentes que necesitan info completa (ej: gestionmatricula)
  @Output() selectedFull = new EventEmitter<{
    id_alumno: number | null;
    id_prematricula_alumno: number | null;
    es_alumno_existente: number;
  } | null>();

  alumnoCtrl = new FormControl<any | null>(null);
  alumnos: any[] = [];
  filteredAlumnos$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _alumnoService: AlumnoService,
    private _configService: ConfigService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.alumnos = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.alumnoCtrl.setValidators([Validators.required]);
    }

    this.filteredAlumnos$ = this.alumnoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterAlumnos(nombre))
    );

    this.alumnoCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.nombre != null) {
        this.onChange(value);
        this.onTouched();
        // Emitir solo id_alumno para compatibilidad con otros componentes
        this.selected.emit(value.id_alumno || null);
        // Emitir objeto completo para componentes que lo necesiten (ej: gestionmatricula)
        this.selectedFull.emit({
          id_alumno: value.id_alumno || null,
          id_prematricula_alumno: value.id_prematricula_alumno || null,
          es_alumno_existente:
            value.es_alumno_existente ?? (value.id_alumno ? 1 : 0)
        });
      } else if (typeof value === 'string' && !value.trim()) {
        this.alumnoCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
        this.selectedFull.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.alumnos = [];

    switch (this._optionToExecute) {
      case 'onlyactivealumnos':
        this._alumnoService.getAllActiveAlumnos().subscribe((res: any) => {
          this.handleAlumnos(res?.data || res || []);
          this.loaded.emit();
        });
        break;
      case 'allalumnos':
        this._alumnoService.getAllAlumnos().subscribe((res: any) => {
          this.handleAlumnos(res?.data || res || []);
          this.loaded.emit();
        });
        break;
      case 'getalumnosbycourse':
        if (this._data !== null && this._data !== undefined) {
          this._alumnoService
            .getAllActiveAlumnosOfCourse({ id_curso_matricula: this._data })
            .subscribe((res: any) => {
              this.handleAlumnos(res?.data || res || []);
              this.loaded.emit();
            });
        }
        break;
      case 'getalumnosprematricula':
        if (this._data !== null && this._data !== undefined) {
          this._alumnoService
            .getAlumnosPrematricula({ id_curso_matricula: this._data })
            .subscribe((res: any) => {
              const alumnos = (res?.data || res || []).map((a: any) => ({
                ...a,
                nombre:
                  a.nombre_completo ||
                  `${a.nombre} ${a.apellido1} ${a.apellido2 || ''}`.trim()
              }));
              this.handleAlumnos(alumnos);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleAlumnos(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_alumno: 0,
        nombre: this.translate.instant('TODOS')
      };
      this.alumnos = [todosOption, ...list];
    } else {
      this.alumnos = list;
    }

    this.filteredAlumnos$ = this.alumnoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterAlumnos(nombre))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterAlumnos(nombre: string): any[] {
    if (!nombre) return this.alumnos;
    return this.alumnos.filter((a) =>
      a.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  displayAlumno(alumno?: any): string {
    return alumno ? alumno.nombre : '';
  }

  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
    this.cd.markForCheck();
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.alumnos.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.alumnoCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      this.selected.emit(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_alumno : value;
    const match = this.alumnos.find((x) => x.id_alumno === id) || null;
    this.alumnoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_alumno ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.alumnoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.alumnoCtrl.disable() : this.alumnoCtrl.enable();
    this.cd.markForCheck();
  }
}
