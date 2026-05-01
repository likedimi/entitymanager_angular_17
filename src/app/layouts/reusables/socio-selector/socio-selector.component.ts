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
import { SocioService } from 'src/app/services/api/socio.service';
import { ConfigService } from 'src/app/services/other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component allows users to select a socio from a list obtained from an API call.
 * It features an input field with autocomplete functionality for filtering options based on user input.
 *
 * Features:
 * - Required validation.
 * - Emits selected socio via EventEmitter.
 * - Uses a list obtained from API call.
 * - Filters options based on user input.
 *
 * The component supports Angular forms and two-way data binding.
 */
@Component({
  selector: 'socio-selector',
  templateUrl: './socio-selector.component.html',
  styleUrls: ['./socio-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SocioSelectorComponent),
      multi: true
    },
    SocioService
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
export class SocioSelectorComponent implements OnInit, ControlValueAccessor {
  private _optionToExecute:
    | 'onlyactivesocios'
    | 'allsocios'
    | 'sociosofyear'
    | null = null;
  private _anyo: number | null = null;

  @Input() required = false;
  @Input() showAllOption = false;

  @Input()
  set anyo(value: number | null) {
    this._anyo = value;
    if (value && this.optionToExecute === 'sociosofyear') {
      this.tryExecuteOption();
    } else if (!value && this.optionToExecute === 'sociosofyear') {
      this.socioCtrl.setValue(null);
    }
  }
  get anyo(): number | null {
    return this._anyo;
  }

  @Input()
  set optionToExecute(
    value: 'onlyactivesocios' | 'allsocios' | 'sociosofyear' | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivesocios'
    | 'allsocios'
    | 'sociosofyear'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set socioASeleccionar(value: any) {
    if (this.socios.length) {
      const match = this.socios.find((t) => t.id_socio === value);
      if (match) {
        this.socioCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  socioCtrl = new FormControl<any | null>(null);
  public socios: any[] = [];
  filteredSocios$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _socioService: SocioService,
    private _configService: ConfigService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.socioCtrl.setValidators([Validators.required]);
    }

    this.filteredSocios$ = this.socioCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterSocios(nombre))
    );

    this.socioCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.id_socio != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_socio);
      } else if (typeof value === 'string' && !value.trim()) {
        this.socioCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  onSelectSocio(id_socio: number) {
    this.selected.emit(id_socio);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    if (this.optionToExecute !== 'sociosofyear') {
      this.socioCtrl.enable();
    }

    this.socios = [];

    switch (this.optionToExecute) {
      case 'onlyactivesocios':
        this._socioService
          .getAllActiveSocios()
          .subscribe((requestResponse: any) => {
            this.handleSocios(requestResponse.data);
            this.loaded.emit();
          });
        break;
      case 'allsocios':
        this._socioService.getAllSocios().subscribe((requestResponse: any) => {
          this.handleSocios(requestResponse.data);
          this.loaded.emit();
        });
        break;
      case 'sociosofyear':
        if (this.anyo) {
          this._socioService
            .getSociosOfYear({ anyo: this.anyo })
            .subscribe((res: any) => {
              const list = Array.isArray(res) ? res : res.data || [];
              this.handleSocios(list);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleSocios(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_socio: 0,
        nombre: this.translate.instant('TODOS')
      };
      this.socios = [todosOption, ...list];
    } else {
      this.socios = list;
    }

    this.filteredSocios$ = this.socioCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterSocios(nombre))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterSocios(nombre: string): any[] {
    if (!nombre) return this.socios;
    return this.socios.filter((t) =>
      t.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  displaySocio(socio?: any): string {
    return socio ? socio.nombre : '';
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

    if (this.socios.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.socioCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_socio : value;
    const match = this.socios.find((x) => x.id_socio === id) || null;
    this.socioCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.socioCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.socioCtrl.disable() : this.socioCtrl.enable();
    this.cd.markForCheck();
  }
}
