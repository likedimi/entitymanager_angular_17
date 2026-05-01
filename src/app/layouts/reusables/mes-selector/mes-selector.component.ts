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
import { AbonoProfesorService } from 'src/app/services/api/abonosprofesor.service';

@Component({
  selector: 'mes-selector',
  templateUrl: './mes-selector.component.html',
  styleUrls: ['./mes-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MesSelectorComponent),
      multi: true
    },
    AbonoProfesorService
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
export class MesSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute: 'allMonths' | 'nonUsedMonths' = 'allMonths';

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
  set optionToExecute(value: 'allMonths' | 'nonUsedMonths') {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute(): 'allMonths' | 'nonUsedMonths' {
    return this._optionToExecute;
  }

  @Input()
  set mesASeleccionar(value: any) {
    if (this.meses.length) {
      const match = this.meses.find((m) => m.mes === value);
      if (match) {
        this.mesCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  mesCtrl = new FormControl<any | null>(null);
  public meses: any[] = [];
  filteredMeses$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _abonoProfesorService: AbonoProfesorService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.mesCtrl.setValidators([Validators.required]);
    }

    this.filteredMeses$ = this.mesCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.mes_string)),
      map((mes_string) => this.filterMeses(mes_string))
    );

    this.mesCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.mes_string != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.mes);
      } else if (typeof value === 'string' && !value.trim()) {
        this.mesCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    this.meses = [];

    switch (this.optionToExecute) {
      case 'allMonths':
        this.meses = [
          { mes: 1, mes_string: this.translate.instant('ENERO') },
          { mes: 2, mes_string: this.translate.instant('FEBRERO') },
          { mes: 3, mes_string: this.translate.instant('MARZO') },
          { mes: 4, mes_string: this.translate.instant('ABRIL') },
          { mes: 5, mes_string: this.translate.instant('MAYO') },
          { mes: 6, mes_string: this.translate.instant('JUNIO') },
          { mes: 7, mes_string: this.translate.instant('JULIO') },
          { mes: 8, mes_string: this.translate.instant('AGOSTO') },
          { mes: 9, mes_string: this.translate.instant('SEPTIEMBRE') },
          { mes: 10, mes_string: this.translate.instant('OCTUBRE') },
          { mes: 11, mes_string: this.translate.instant('NOVIEMBRE') },
          { mes: 12, mes_string: this.translate.instant('DICIEMBRE') }
        ];
        this.handleMeses(this.meses);
        this.loaded.emit();
        break;

      case 'nonUsedMonths':
        if (this._data !== null && this._data !== undefined) {
          const jsonData = {
            id_curso_matricula: this.data.curso.id_curso_matricula,
            id_profesor: this.data.profesor.id_profesor
          };

          this._abonoProfesorService
            .getNonRepeatedPaymentMonths(jsonData)
            .subscribe((requestResponse) => {
              this.handleMeses(requestResponse?.data);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleMeses(list: any[]): void {
    this.meses = list;

    this.filteredMeses$ = this.mesCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.mes_string)),
      map((mes_string) => this.filterMeses(mes_string))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterMeses(mes_string: string): any[] {
    if (!mes_string) return this.meses;
    return this.meses.filter((m) =>
      m.mes_string.toLowerCase().includes(mes_string.toLowerCase())
    );
  }

  displayMes(mes?: any): string {
    return mes ? mes.mes_string : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.meses.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.mesCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.mes : value;
    const match = this.meses.find((x) => x.mes === id) || null;
    this.mesCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.mesCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.mesCtrl.disable() : this.mesCtrl.enable();
    this.cd.markForCheck();
  }
}
