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
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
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
import { AseguradoService } from 'src/app/services/api/asegurado.service';
import { ConfigService } from 'src/app/services/other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component allows users to select an insured person (asegurado) from a list obtained from an API call.
 * It features an input field with autocomplete functionality for filtering options based on user input.
 *
 * Features:
 * - Required validation.
 * - Emits selected asegurado via EventEmitter.
 * - Uses a list obtained from API call.
 * - Filters options based on user input.
 *
 * The component supports Angular forms and two-way data binding.
 */
@Component({
  selector: 'asegurado-selector',
  templateUrl: './asegurado-selector.component.html',
  styleUrls: ['./asegurado-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AseguradoSelectorComponent),
      multi: true
    },
    AseguradoService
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
export class AseguradoSelectorComponent implements OnInit, ControlValueAccessor {
  private _optionToExecute:
    | 'onlyactiveasegurados'
    | 'allasegurados'
    | null = null;

  @Input() required = false;
  @Input() showAllOption = false;

  @Input()
  set optionToExecute(
    value: 'onlyactiveasegurados' | 'allasegurados' | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactiveasegurados'
    | 'allasegurados'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set aseguradoASeleccionar(value: any) {
    if (this.asegurados.length) {
      const match = this.asegurados.find((t) => t.id_asegurado === value);
      if (match) {
        this.aseguradoCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  aseguradoCtrl = new FormControl<any | null>(null);
  public asegurados: any[] = [];
  filteredAsegurados$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _aseguradoService: AseguradoService,
    private _configService: ConfigService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.aseguradoCtrl.setValidators([Validators.required]);
    }

    this.filteredAsegurados$ = this.aseguradoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterAsegurados(nombre))
    );

    this.aseguradoCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.id_asegurado != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_asegurado);
      } else if (typeof value === 'string' && !value.trim()) {
        this.aseguradoCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  onSelectAsegurado(id_asegurado: number) {
    this.selected.emit(id_asegurado);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.asegurados = [];

    switch (this.optionToExecute) {
      case 'onlyactiveasegurados':
        this._aseguradoService
          .getAllActiveAsegurados()
          .subscribe((requestResponse: any) => {
            this.handleAsegurados(requestResponse.data || requestResponse);
            this.loaded.emit();
          });
        break;
      case 'allasegurados':
        this._aseguradoService.getAllAsegurados().subscribe((requestResponse: any) => {
          this.handleAsegurados(requestResponse.data || requestResponse);
          this.loaded.emit();
        });
        break;
    }
  }

  private handleAsegurados(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_asegurado: 0,
        nombre: this.translate.instant('TODOS')
      };
      this.asegurados = [todosOption, ...list];
    } else {
      this.asegurados = list;
    }

    this.filteredAsegurados$ = this.aseguradoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterAsegurados(nombre))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterAsegurados(nombre: string): any[] {
    if (!nombre) return this.asegurados;
    return this.asegurados.filter((t) =>
      t.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  displayAsegurado(asegurado?: any): string {
    return asegurado ? asegurado.nombre : '';
  }

  getImageUrl(foto: string) {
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

    if (this.asegurados.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.aseguradoCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_asegurado : value;
    const match = this.asegurados.find((x) => x.id_asegurado === id) || null;
    this.aseguradoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.aseguradoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.aseguradoCtrl.disable() : this.aseguradoCtrl.enable();
    this.cd.markForCheck();
  }
}















