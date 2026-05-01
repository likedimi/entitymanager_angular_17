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
import { SalaService } from 'src/app/services/api/sala.service';

@Component({
  selector: 'sala-selector',
  templateUrl: './sala-selector.component.html',
  styleUrls: ['./sala-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SalaSelectorComponent),
      multi: true
    },
    SalaService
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
export class SalaSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactivesalas'
    | 'allsalas'
    | 'getsalasbyedificio'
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
    value: 'onlyactivesalas' | 'allsalas' | 'getsalasbyedificio' | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivesalas'
    | 'allsalas'
    | 'getsalasbyedificio'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set salaASeleccionar(value: any) {
    if (this.salas.length) {
      this.applySelection(value);
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  salaCtrl = new FormControl<any | null>(null);
  public salas: any[] = [];
  filteredSalas$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _salaService: SalaService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.salas = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.salaCtrl.setValidators([Validators.required]);
    }

    this.filteredSalas$ = this.salaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterSalas(codigo))
    );

    this.salaCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.sala);
      } else if (typeof value === 'string' && !value.trim()) {
        this.salaCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.salas = [];

    switch (this._optionToExecute) {
      case 'onlyactivesalas':
        this._salaService.getAllActiveSalas().subscribe((res: any) => {
          this.handleSalas(res.data);
          this.loaded.emit();
        });
        break;
      case 'allsalas':
        this._salaService.getAllSalas().subscribe((res: any) => {
          this.handleSalas(res.data);
          this.loaded.emit();
        });
        break;
    }
  }

  private handleSalas(list: any[]): void {
    // Add "todas" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todasOption = {
        id_sala: 0,
        sala: 0,
        codigo: this.translate.instant('TODAS')
      };
      this.salas = [todasOption, ...list];
    } else {
      this.salas = list;
    }

    this.filteredSalas$ = this.salaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterSalas(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterSalas(codigo: string): any[] {
    if (!codigo) return this.salas;
    return this.salas.filter((s) =>
      s.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displaySala(sala?: any): string {
    return sala ? sala.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.salas.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.salaCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      this.selected.emit(null);
      return;
    }

    const id = typeof value === 'object' ? value.sala : value;
    const match = this.salas.find((x) => x.sala === id) || null;
    this.salaCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.sala ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.salaCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.salaCtrl.disable() : this.salaCtrl.enable();
    this.cd.markForCheck();
  }
}
