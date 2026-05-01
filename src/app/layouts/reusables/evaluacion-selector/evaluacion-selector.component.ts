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
import { EvaluacionService } from 'src/app/services/api/evaluacion.service';

@Component({
  selector: 'evaluacion-selector',
  templateUrl: './evaluacion-selector.component.html',
  styleUrl: './evaluacion-selector.component.scss',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EvaluacionSelectorComponent),
      multi: true
    },
    EvaluacionService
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
export class EvaluacionSelectorComponent
  implements OnInit, ControlValueAccessor
{
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactiveevaluaciones'
    | 'allevaluaciones'
    | 'getevalsbycourse'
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
      | 'onlyactiveevaluaciones'
      | 'allevaluaciones'
      | 'getevalsbycourse'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }

  @Input()
  set evaluacionASeleccionar(value: any) {
    if (this.evaluaciones.length) {
      const match = this.evaluaciones.find((e) => e.id_evaluacion === value);
      if (match) {
        this.evaluacionCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  get optionToExecute():
    | 'onlyactiveevaluaciones'
    | 'allevaluaciones'
    | 'getevalsbycourse'
    | null {
    return this._optionToExecute!;
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  evaluacionCtrl = new FormControl<any | null>(null);
  public evaluaciones: any[] = [];
  filteredEvaluaciones$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _evaluacionService: EvaluacionService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.evaluaciones = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
    return;
  }

  ngOnInit(): void {
    if (this.required) {
      this.evaluacionCtrl.setValidators([Validators.required]);
    }

    this.filteredEvaluaciones$ = this.evaluacionCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterEvaluaciones(codigo))
    );

    this.evaluacionCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_evaluacion);
      } else if (typeof value === 'string' && !value.trim()) {
        this.evaluacionCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  onSelectEvaluacion(id_evaluacion: number) {
    this.selected.emit(id_evaluacion);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.evaluaciones = [];

    switch (this.optionToExecute) {
      case 'onlyactiveevaluaciones':
        this._evaluacionService
          .getAllActiveEvaluaciones()
          .subscribe((requestResponse: any) => {
            this.handleEvaluaciones(requestResponse?.data);
            this.loaded.emit();
          });
        break;
      case 'allevaluaciones':
        this._evaluacionService
          .getAllEvaluaciones()
          .subscribe((requestResponse: any) => {
            this.handleEvaluaciones(requestResponse?.data);
            this.loaded.emit();
          });
        break;
      case 'getevalsbycourse':
        if (this._data !== null && this._data !== undefined) {
          this._evaluacionService
            .getEvalsByCourse(this.data)
            .subscribe((requestResponse: any) => {
              this.handleEvaluaciones(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleEvaluaciones(list: any[]): void {
    // Add "todas" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todasOption = {
        id_evaluacion: 0,
        codigo: this.translate.instant('TODAS')
      };
      this.evaluaciones = [todasOption, ...list];
    } else {
      this.evaluaciones = list;
    }

    this.filteredEvaluaciones$ = this.evaluacionCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterEvaluaciones(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterEvaluaciones(codigo: string): any[] {
    if (!codigo) return this.evaluaciones;
    return this.evaluaciones.filter((e) =>
      e.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayEvaluacion(evaluacion?: any): string {
    return evaluacion ? evaluacion.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.evaluaciones.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.evaluacionCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_evaluacion : value;
    const match = this.evaluaciones.find((e) => e.id_evaluacion === id) || null;
    this.evaluacionCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.evaluacionCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.evaluacionCtrl.disable() : this.evaluacionCtrl.enable();
    this.cd.markForCheck();
  }
}
