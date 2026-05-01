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
import { OrigenSeguroService } from 'src/app/services/api/origenseguro.service';

@Component({
  selector: 'entidad-origen-selector',
  templateUrl: './entidad-origen-selector.component.html',
  styleUrls: ['./entidad-origen-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EntidadOrigenSelectorComponent),
      multi: true
    },
    OrigenSeguroService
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
export class EntidadOrigenSelectorComponent
  implements OnInit, ControlValueAccessor
{
  private _data: any = null;
  private _optionToExecute: 'allorigenseguro' | null = null;
  private pendingValue: any = null;

  @Input() required: boolean = false;
  @Input()
  set data(value: any) {
    this._data = value;
    this.tryExecuteOption();
  }
  get data(): any {
    return this._data;
  }

  @Input()
  set optionToExecute(value: 'allorigenseguro' | null) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute(): 'allorigenseguro' | null {
    return this._optionToExecute;
  }

  @Input()
  set entidadASeleccionar(value: any) {
    if (this.entidades.length) {
      const match = this.entidades.find((e) => e.id_origen_seguro === value);
      if (match) {
        this.entidadCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  entidadCtrl = new FormControl<any | null>(null);
  entidades: any[] = [];
  filteredEntidades$!: Observable<any[]>;

  private onChange: (entidad: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _origenSeguroService: OrigenSeguroService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.entidadCtrl.setValidators([Validators.required]);
    }

    this.filteredEntidades$ = this.entidadCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterEntidades(codigo))
    );

    this.entidadCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_origen_seguro);
      } else if (typeof value === 'string' && !value.trim()) {
        this.entidadCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.entidades = [];

    switch (this.optionToExecute) {
      case 'allorigenseguro':
        this._origenSeguroService
          .getAllOrigenSeguro()
          .subscribe((requestResponse: any) => {
            this.handleEntidades(requestResponse?.data);
            this.loaded.emit();
          });
        break;
    }
  }

  private handleEntidades(list: any[]): void {
    this.entidades = list;
    this.filteredEntidades$ = this.entidadCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterEntidades(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }
    this.cd.markForCheck();
  }

  private filterEntidades(codigo: string): any[] {
    if (!codigo) return this.entidades;
    return this.entidades.filter((e) =>
      e.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayEntidad(entidad?: any): string {
    return entidad ? entidad.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.entidades.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.entidadCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }
    const id = typeof value === 'object' ? value.id_origen_seguro : value;
    const match = this.entidades.find((x) => x.id_origen_seguro === id) || null;
    this.entidadCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.entidadCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.entidadCtrl.disable() : this.entidadCtrl.enable();
    this.cd.markForCheck();
  }
}
