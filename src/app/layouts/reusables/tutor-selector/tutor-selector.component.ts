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
import { TutorService } from 'src/app/services/api/tutor.service';
import { ConfigService } from 'src/app/services/other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component allows users to select a tutor from a list obtained from an API call.
 * It features an input field with autocomplete functionality for filtering options based on user input.
 *
 * Features:
 * - Required validation.
 * - Emits selected tutor via EventEmitter.
 * - Uses a list obtained from API call.
 * - Filters options based on user input.
 *
 * The component supports Angular forms and two-way data binding.
 */
@Component({
  selector: 'tutor-selector',
  templateUrl: './tutor-selector.component.html',
  styleUrls: ['./tutor-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TutorSelectorComponent),
      multi: true
    },
    TutorService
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
export class TutorSelectorComponent implements OnInit, ControlValueAccessor {
  private _optionToExecute:
    | 'onlyactivetutors'
    | 'alltutors'
    | 'getalltutorsofcourse'
    | null = null;
  private _data: any = null;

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
    value: 'onlyactivetutors' | 'alltutors' | 'getalltutorsofcourse' | null
  ) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }
  get optionToExecute():
    | 'onlyactivetutors'
    | 'alltutors'
    | 'getalltutorsofcourse'
    | null {
    return this._optionToExecute!;
  }

  @Input()
  set tutorASeleccionar(value: any) {
    if (this.tutores.length) {
      const match = this.tutores.find((t) => t.id_tutor === value);
      if (match) {
        this.tutorCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  tutorCtrl = new FormControl<any | null>(null);
  public tutores: any[] = [];
  filteredTutores$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _tutorService: TutorService,
    private _configService: ConfigService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.tutorCtrl.setValidators([Validators.required]);
    }

    this.filteredTutores$ = this.tutorCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterTutores(nombre))
    );

    this.tutorCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.id_tutor != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.id_tutor);
      } else if (typeof value === 'string' && !value.trim()) {
        this.tutorCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.tryExecuteOption();
  }

  onSelectTutor(id_tutor: number) {
    this.selected.emit(id_tutor);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.tutores = [];

    switch (this.optionToExecute) {
      case 'onlyactivetutors':
        this._tutorService
          .getAllActiveTutors()
          .subscribe((requestResponse: any) => {
            this.handleTutores(requestResponse.data);
            this.loaded.emit();
          });
        break;
      case 'alltutors':
        this._tutorService.getAllTutors().subscribe((requestResponse: any) => {
          this.handleTutores(requestResponse.data);
          this.loaded.emit();
        });
        break;
      case 'getalltutorsofcourse':
        if (this.data && this.data.id_curso_matricula) {
          this._tutorService
            .getAllTutorsOfCourse(this.data)
            .subscribe((res: any) => {
              // Check if result is array directly or inside data property
              const list = Array.isArray(res) ? res : res.data || [];
              this.handleTutores(list);
              this.loaded.emit();
            });
        }
        break;
    }
  }

  private handleTutores(list: any[]): void {
    // Add "todos" option at the beginning if showAllOption is true
    if (this.showAllOption) {
      const todosOption = {
        id_tutor: 0,
        nombre: this.translate.instant('TODOS')
      };
      this.tutores = [todosOption, ...list];
    } else {
      this.tutores = list;
    }

    this.filteredTutores$ = this.tutorCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.nombre)),
      map((nombre) => this.filterTutores(nombre))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterTutores(nombre: string): any[] {
    if (!nombre) return this.tutores;
    return this.tutores.filter((t) =>
      t.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  displayTutor(tutor?: any): string {
    return tutor ? tutor.nombre : '';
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

    if (this.tutores.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.tutorCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_tutor : value;
    const match = this.tutores.find((x) => x.id_tutor === id) || null;
    this.tutorCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.tutorCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.tutorCtrl.disable() : this.tutorCtrl.enable();
    this.cd.markForCheck();
  }
}
