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
import { ProfesorService } from 'src/app/services/api/profesor.service';
import { ConfigService } from 'src/app/services/other/config.service';

@Component({
  selector: 'profesor-selector',
  templateUrl: './profesor-selector-component.html',
  styleUrls: ['./profesor-selector-component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ProfesorSelectorComponent),
      multi: true
    },
    ProfesorService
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
export class ProfesorSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute: 'allprofesores' | 'onlyactiveprofesores' | null = null;

  @Input() required = false;
  @Input() name: string | null = null;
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
  set optionToExecute(value: 'allprofesores' | 'onlyactiveprofesores' | null) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute(): 'allprofesores' | 'onlyactiveprofesores' | null {
    return this._optionToExecute!;
  }

  @Input()
  set profesorASeleccionar(value: any) {
    if (this.profesores.length) {
      const match = this.profesores.find((p) => p.id_profesor === value);
      if (match) {
        this.profesorCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  profesorCtrl = new FormControl<any | null>(null);
  public profesores: any[] = [];
  filteredProfesores$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _profesorService: ProfesorService,
    private _configService: ConfigService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.profesorCtrl.setValidators([Validators.required]);
    }

    this.filteredProfesores$ = this.profesorCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterProfesores(nombre))
    );

    this.profesorCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.nombre != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_profesor);
      } else if (typeof value === 'string' && !value.trim()) {
        this.profesorCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.profesores = [];

    switch (this._optionToExecute) {
      case 'onlyactiveprofesores':
        this._profesorService
          .getAllActiveTeachers()
          .subscribe((requestResponse: any) => {
            this.handleProfesores(requestResponse?.data);
            this.loaded.emit();
          });
        break;
      case 'allprofesores':
        this._profesorService
          .getAllProfesores()
          .subscribe((requestResponse: any) => {
            this.handleProfesores(requestResponse?.data);
            this.loaded.emit();
          });
        break;
    }
  }

  private handleProfesores(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_profesor: 0,
        nombre: this.translate.instant('TODOS')
      };
      this.profesores = [todosOption, ...list];
    } else {
      this.profesores = list;
    }

    this.filteredProfesores$ = this.profesorCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterProfesores(nombre))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterProfesores(nombre: string): any[] {
    if (!nombre) return this.profesores;
    return this.profesores.filter((p) =>
      p.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  displayProfesor(profesor?: any): string {
    return profesor ? profesor.nombre : '';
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

    if (this.profesores.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.profesorCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_profesor : value;
    const match = this.profesores.find((x) => x.id_profesor === id) || null;
    this.profesorCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_profesor ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  resetData() {
    this._data = null;
    this.profesores = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  markAsTouched(): void {
    this.profesorCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.profesorCtrl.disable() : this.profesorCtrl.enable();
    this.cd.markForCheck();
  }
}
