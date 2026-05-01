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
import { ConfigService } from 'src/app/services/other/config.service';
import { PersonaService } from 'src/app/services/api/persona.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component allows users to select a person from a list obtained from an API call.
 * It features an input field with autocomplete functionality for filtering options based on user input.
 *
 * Features:
 * - Required validation.
 * - Emits selected person via EventEmitter.
 * - Uses a list obtained from API call.
 * - Filters options based on user input.
 *
 * The component supports Angular forms and two-way data binding.
 */
@Component({
  selector: 'persona-selector',
  templateUrl: './persona-selector.component.html',
  styleUrls: ['./persona-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PersonaSelectorComponent),
      multi: true
    },
    PersonaService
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
export class PersonaSelectorComponent implements OnInit, ControlValueAccessor {
  private _optionToExecute: 'onlyactivepersonas' | 'allpersonas' | null = null;

  @Input() required = false;

  @Input()
  set optionToExecute(value: 'onlyactivepersonas' | 'allpersonas' | null) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }

  @Input()
  set personaASeleccionar(value: any) {
    if (this.personas.length) {
      const match = this.personas.find((p) => p.id_persona === value);
      if (match) {
        this.personaCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  get optionToExecute(): 'onlyactivepersonas' | 'allpersonas' | null {
    return this._optionToExecute!;
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  personaCtrl = new FormControl<any | null>(null);
  public personas: any[] = [];
  filteredPersonas$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _personaService: PersonaService,
    private _configService: ConfigService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.personaCtrl.setValidators([Validators.required]);
    }

    this.filteredPersonas$ = this.personaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterPersonas(nombre))
    );

    this.personaCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.id_persona != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_persona);
      } else if (typeof value === 'string' && !value.trim()) {
        this.personaCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
      }
    });

    this.tryExecuteOption();
  }

  onSelectPersona(id_persona: number) {
    this.selected.emit(id_persona);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.personas = [];

    switch (this.optionToExecute) {
      case 'onlyactivepersonas':
        this._personaService
          .getAllActivePersonas()
          .subscribe((responseRequest: any) => {
            this.handlePersonas(responseRequest?.data);
            this.loaded.emit();
          });
        break;
      case 'allpersonas':
        this._personaService
          .getAllPersonas()
          .subscribe((responseRequest: any) => {
            this.handlePersonas(responseRequest?.data);
            this.loaded.emit();
          });
        break;
    }
  }

  private handlePersonas(list: any[]): void {
    this.personas = list;
    this.filteredPersonas$ = this.personaCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterPersonas(nombre))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterPersonas(nombre: string): any[] {
    if (!nombre) return this.personas;
    return this.personas.filter((p) =>
      p.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  displayPersonas(persona?: any): string {
    return persona ? persona.nombre : '';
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

    if (this.personas.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.personaCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_persona : value;
    const match = this.personas.find((p) => p.id_persona === id) || null;
    this.personaCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.personaCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.personaCtrl.disable() : this.personaCtrl.enable();
    this.cd.markForCheck();
  }
}
