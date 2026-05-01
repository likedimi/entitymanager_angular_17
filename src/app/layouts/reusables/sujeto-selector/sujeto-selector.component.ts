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

@Component({
  selector: 'sujeto-selector',
  templateUrl: './sujeto-selector.component.html',
  styleUrls: ['./sujeto-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SujetoSelectorComponent),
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
export class SujetoSelectorComponent implements OnInit {
  @Input() required: boolean = false; // Determines if the field is required
  @Output() sujetoSeleccionado = new EventEmitter<any>(); // Emits the selected sujeto

  sujetoCtrl = new FormControl({ id_tipo: 0, tipo: '' });
  filteredSujetos$: Observable<any[]>;

  public tipos: any[] = [
    { id_tipo: 1, tipo: this.translate.instant('SEGURO') },
    { id_tipo: 2, tipo: this.translate.instant('CONFIGURACION') },
    { id_tipo: 3, tipo: this.translate.instant('EDUCACION') },
    { id_tipo: 4, tipo: this.translate.instant('INGRESOS_GASTOS') },
    { id_tipo: 5, tipo: this.translate.instant('PERSONAS') }
  ];

  private onChange = (sujeto: any) => {};
  private onTouched = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.sujetoCtrl.setValidators([Validators.required]);
    }

    this.filteredSujetos$ = this.sujetoCtrl.valueChanges.pipe(
      startWith(''),
      map((value: any) => (typeof value === 'string' ? value : value?.tipo)),
      map((tipo) => this.filterSujetos(tipo))
    );

    this.sujetoCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.tipo !== undefined) {
        this.sujetoSeleccionado.emit(value);
      } else if (typeof value === 'string' && value.trim() === '') {
        this.sujetoCtrl.setValue(null, { emitEvent: false });
        this.sujetoSeleccionado.emit(null);
      }
    });
  }

  filterSujetos(tipo: string): any[] {
    if (!tipo) return this.tipos;
    return this.tipos.filter((sujeto) =>
      sujeto.tipo.toLowerCase().includes(tipo.toLowerCase())
    );
  }

  displaySujeto(sujeto?: any): string {
    return sujeto ? sujeto.tipo : '';
  }

  writeValue(sujeto: any): void {
    this.sujetoCtrl.setValue(sujeto, { emitEvent: false });
    this.cd.markForCheck();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
    this.cd.markForCheck();
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
    this.cd.markForCheck();
  }

  markAsTouched(): void {
    this.sujetoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.sujetoCtrl.disable();
    } else {
      this.sujetoCtrl.enable();
    }
    this.cd.markForCheck();
  }
}
