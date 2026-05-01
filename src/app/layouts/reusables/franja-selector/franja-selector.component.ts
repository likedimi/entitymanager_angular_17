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
import { FranjaService } from 'src/app/services/api/franja.service';

@Component({
  selector: 'franja-selector',
  templateUrl: './franja-selector.component.html',
  styleUrls: ['./franja-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FranjaSelectorComponent),
      multi: true
    },
    FranjaService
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
export class FranjaSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute:
    | 'onlyactivefranjas'
    | 'allfranjas'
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
      | 'onlyactivefranjas'
      | 'allfranjas'
      | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivefranjas'
    | 'allfranjas'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set franjaASeleccionar(value: any) {
    if (this.franjas.length) {
      const match = this.franjas.find((t) => t.id_franja === value);
      if (match) {
        this.franjaCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  franjaCtrl = new FormControl<any | null>(null);
  franjas: any[] = [];
  filteredFranjas$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _franjaService: FranjaService,
    private translate: TranslateService
  ) {}

  resetData() {
    this._data = null;
    this.franjas = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.franjaCtrl.setValidators([Validators.required]);
    }

    this.filteredFranjas$ = this.franjaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.desde)),
      map((desde) => this.filterFranjas(desde))
    );

    this.franjaCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.desde != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_franja);
      } else if (typeof value === 'string' && !value.trim()) {
        this.franjaCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.franjas = [];

    switch (this.optionToExecute) {
      case 'onlyactivefranjas':
        this._franjaService
          .getAllActiveFranjas()
          .subscribe((res: any) => {
            this.handleFranjas(res.data);
            this.loaded.emit();
          });
        break;
      case 'allfranjas':
        this._franjaService.getAllFranjas().subscribe((res: any) => {
          this.handleFranjas(res.data);
          this.loaded.emit();
        });
        break;
    }
  }

  private handleFranjas(list: any[]): void {
    // Add "todas" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todasOption = {
        id_franja: 0,
        desde: this.translate.instant('TODAS'),
        hasta: ''
      };
      this.franjas = [todasOption, ...list];
    } else {
      this.franjas = list;
    }

    this.filteredFranjas$ = this.franjaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.desde)),
      map((desde) => this.filterFranjas(desde))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterFranjas(desde: string): any[] {
    if (!desde) return this.franjas;
    return this.franjas.filter((f) =>
      (f.desde + ' - ' + f.hasta).toLowerCase().includes(desde.toLowerCase())
    );
  }

  displayFranja(franja?: any): string {
    return franja ? `${franja.desde} - ${franja.hasta}` : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.franjas.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.franjaCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_franja : value;
    const match = this.franjas.find((x) => x.id_franja === id) || null;
    this.franjaCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_franja ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.franjaCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.franjaCtrl.disable() : this.franjaCtrl.enable();
    this.cd.markForCheck();
  }
}
