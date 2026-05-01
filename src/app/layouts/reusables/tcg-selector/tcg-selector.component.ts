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
import { TipoConceptoGastoService } from 'src/app/services/api/tipoconceptogasto.service';

@Component({
  selector: 'tcg-selector',
  templateUrl: './tcg-selector.component.html',
  styleUrls: ['./tcg-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TcgSelectorComponent),
      multi: true
    },
    TipoConceptoGastoService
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
export class TcgSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'getalltcg'
    | 'getallactivetcg'
    | 'getalltcgingreso'
    | 'getalltcggasto'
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
      | 'getalltcg'
      | 'getallactivetcg'
      | 'getalltcgingreso'
      | 'getalltcggasto'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'getalltcg'
    | 'getallactivetcg'
    | 'getalltcgingreso'
    | 'getalltcggasto'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set tcgASeleccionar(value: any) {
    if (this.tcgs.length) {
      const match = this.tcgs.find((t) => t.id_tipo_concepto_gasto === value);
      if (match) {
        this.tcgCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  tcgCtrl = new FormControl<any | null>(null);
  tcgs: any[] = [];
  filteredTcgs$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _tcgService: TipoConceptoGastoService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.tcgs = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.tcgCtrl.setValidators([Validators.required]);
    }

    this.filteredTcgs$ = this.tcgCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.concepto)),
      map((concepto) => this.filterTcgs(concepto))
    );

    this.tcgCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.id_tipo_concepto_gasto != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_tipo_concepto_gasto);
      } else if (typeof value === 'string' && !value.trim()) {
        this.tcgCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.tcgs = [];

    switch (this.optionToExecute) {
      case 'getalltcg':
        this._tcgService.getAllTCG().subscribe((res: any) => {
          this.handleTcgs(res.data);
          this.loaded.emit();
        });
        break;
      case 'getallactivetcg':
        this._tcgService.getAllActiveTCG().subscribe((res: any) => {
          this.handleTcgs(res.data);
          this.loaded.emit();
        });
        break;
      case 'getalltcgingreso':
        if (this.data) {
          this._tcgService.getAllTCGIngreso(this.data).subscribe((res: any) => {
            const list = Array.isArray(res) ? res : res.data || [];
            this.handleTcgs(list);
            this.loaded.emit();
          });
        }
        break;
      case 'getalltcggasto':
        if (this.data) {
          this._tcgService.getAllTCGGasto(this.data).subscribe((res: any) => {
            const list = Array.isArray(res) ? res : res.data || [];
            this.handleTcgs(list);
            this.loaded.emit();
          });
        }
        break;
    }
  }

  private handleTcgs(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_tipo_concepto_gasto: 0,
        concepto: this.translate.instant('TODOS')
      };
      this.tcgs = [todosOption, ...list];
    } else {
      this.tcgs = list;
    }

    this.filteredTcgs$ = this.tcgCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.concepto)),
      map((concepto) => this.filterTcgs(concepto))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterTcgs(concepto: string): any[] {
    if (!concepto) return this.tcgs;
    return this.tcgs.filter((t) =>
      t.concepto?.toLowerCase().includes(concepto.toLowerCase())
    );
  }

  displayTcg(tcg?: any): string {
    return tcg ? tcg.concepto : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.tcgs.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.tcgCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_tipo_concepto_gasto : value;
    const match =
      this.tcgs.find((x) => x.id_tipo_concepto_gasto === id) || null;
    this.tcgCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_tipo_concepto_gasto ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.tcgCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.tcgCtrl.disable() : this.tcgCtrl.enable();
    this.cd.markForCheck();
  }
}
