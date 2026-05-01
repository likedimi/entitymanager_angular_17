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

interface Day {
  id_dia_semana: number;
  name: string;
}

@Component({
  selector: 'dia-selector',
  templateUrl: './day-selector.component.html',
  styleUrls: ['./day-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DaySelectorComponent),
      multi: true
    }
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
export class DaySelectorComponent implements OnInit, ControlValueAccessor {
  @Input() required = false;
  @Input() showAllOption = false;
  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  dayCtrl = new FormControl<Day | null>(null);
  filteredDays$!: Observable<Day[]>;
  days: Day[] = [];

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) this.dayCtrl.setValidators([Validators.required]);

    // carga estática (equivalente a la respuesta de un servicio)
    const daysList = [
      { id_dia_semana: 1, name: this.translate.instant('LUNES') },
      { id_dia_semana: 2, name: this.translate.instant('MARTES') },
      { id_dia_semana: 3, name: this.translate.instant('MIERCOLES') },
      { id_dia_semana: 4, name: this.translate.instant('JUEVES') },
      { id_dia_semana: 5, name: this.translate.instant('VIERNES') },
      { id_dia_semana: 6, name: this.translate.instant('SABADO') },
      { id_dia_semana: 7, name: this.translate.instant('DOMINGO') }
    ];

    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_dia_semana: 0,
        name: this.translate.instant('TODOS')
      };
      this.days = [todosOption, ...daysList];
    } else {
      this.days = daysList;
    }

    this.filteredDays$ = this.dayCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.name || '')),
      map((name) => this.filterDays(name))
    );

    this.dayCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.id_dia_semana != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_dia_semana);
      } else if (typeof value === 'string' && !value.trim()) {
        this.dayCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    // emite loaded como hacen los selectores con API
    this.loaded.emit();

    // si había un valor pendiente (patch antes de cargar), aplícalo
    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  resetData() {
    // por coherencia con otros selectores
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  displayDay(day?: Day): string {
    return day ? day.name : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.days.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.dayCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_dia_semana : value;
    const match = this.days.find((x) => x.id_dia_semana === id) || null;
    this.dayCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.id_dia_semana ?? null);
  }

  private filterDays(name: string): Day[] {
    if (!name) return this.days;
    return this.days.filter((d) =>
      d.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.dayCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.dayCtrl.disable() : this.dayCtrl.enable();
    this.cd.markForCheck();
  }
}
