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
import { CursoService } from 'src/app/services/api/curso.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'curso-selector',
  templateUrl: './curso-selector.component.html',
  styleUrls: ['./curso-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CursoSelectorComponent),
      multi: true
    },
    CursoService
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
export class CursoSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactivecourses'
    | 'allcourses'
    | 'getcoursesbyyear'
    | 'getcourseswithoutmaterias'
    | 'getcourseswithouttemas'
    | null = null;

  @Input() required = false;
  @Input() name = null;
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
      | 'onlyactivecourses'
      | 'allcourses'
      | 'getcoursesbyyear'
      | 'getcourseswithoutmaterias'
      | 'getcourseswithouttemas'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivecourses'
    | 'allcourses'
    | 'getcoursesbyyear'
    | 'getcourseswithoutmaterias'
    | 'getcourseswithouttemas'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set cursoASeleccionar(value: any) {
    if (value === null || value === undefined) return;
    if (this.cursos.length) {
      const id = typeof value === 'object' ? value.id_curso_matricula : value;
      const match =
        this.cursos.find((c) => c.id_curso_matricula === id) || null;
      if (match) {
        // Evitar re-emitir si ya está seleccionado el mismo curso
        if (this.cursoCtrl.value?.id_curso_matricula === id) return;
        this.cursoCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
        this.selected.emit(match.id_curso_matricula);
      } else {
        this.pendingValue = value;
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  cursoCtrl = new FormControl<any | null>(null);
  cursos: any[] = [];
  filteredCursos$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _cursoService: CursoService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.cursos = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.cursoCtrl.setValidators([Validators.required]);
    }

    this.filteredCursos$ = this.cursoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterCursos(codigo))
    );

    this.cursoCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_curso_matricula);
      } else if (typeof value === 'string' && !value.trim()) {
        this.cursoCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.cursos = [];

    switch (this.optionToExecute) {
      case 'onlyactivecourses':
        this._cursoService
          .getAllActiveCursoMatricula()
          .subscribe((res: any) => {
            this.handleCursos(res.data);
            this.loaded.emit();
          });
        break;
      case 'allcourses':
        this._cursoService.getAllCursoMatricula().subscribe((res: any) => {
          this.handleCursos(res.data);
          this.loaded.emit();
        });
        break;
      case 'getcourseswithoutmaterias':
        this._cursoService.getCoursesWithoutMaterias().subscribe((res: any) => {
          this.handleCursos(res.data);
          this.loaded.emit();
        });
        break;
      case 'getcourseswithouttemas':
        this._cursoService.getCoursesWithoutTemas().subscribe((res: any) => {
          this.handleCursos(res.data);
          this.loaded.emit();
        });
        break;
    }
  }

  private handleCursos(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_curso_matricula: 0,
        codigo: this.translate.instant('TODOS')
      };
      this.cursos = [todosOption, ...list];
    } else {
      this.cursos = list;
    }

    this.filteredCursos$ = this.cursoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterCursos(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterCursos(codigo: string): any[] {
    if (!codigo) return this.cursos;
    return this.cursos.filter((c) =>
      c.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayCurso(curso?: any): string {
    return curso ? curso.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.cursos.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.cursoCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_curso_matricula : value;
    const match = this.cursos.find((x) => x.id_curso_matricula === id) || null;
    this.cursoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_curso_matricula ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.cursoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.cursoCtrl.disable() : this.cursoCtrl.enable();
    this.cd.markForCheck();
  }
}
