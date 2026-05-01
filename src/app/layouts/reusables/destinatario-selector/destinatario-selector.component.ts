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
  selector: 'destinatario-selector',
  templateUrl: './destinatario-selector.component.html',
  styleUrls: ['./destinatario-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DestinatarioSelectorComponent),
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
export class DestinatarioSelectorComponent implements OnInit {
  @Input() required: boolean = false;
  @Output() destinatarioSeleccionado = new EventEmitter<any>();

  destinatarioCtrl = new FormControl({ id_tipo: 0, tipo: '' });
  filteredDestinatarios$: Observable<any[]>;

  public tipos: any[] = [
    { id_tipo: 1, tipo: this.translate.instant('ALUMNOS') },
    { id_tipo: 2, tipo: this.translate.instant('TUTORES') },
    { id_tipo: 7, tipo: this.translate.instant('TUTORES_CON_DEUDAS') },
    { id_tipo: 8, tipo: this.translate.instant('TUTORES_SIN_DEUDAS') },
    { id_tipo: 3, tipo: this.translate.instant('PROFESORES') },
    { id_tipo: 4, tipo: this.translate.instant('SOCIOS') },
    { id_tipo: 9, tipo: this.translate.instant('SOCIOS_CON_DEUDAS') },
    { id_tipo: 10, tipo: this.translate.instant('SOCIOS_SIN_DEUDAS') },
    { id_tipo: 5, tipo: this.translate.instant('ASEGURADOS') },
    { id_tipo: 6, tipo: this.translate.instant('USUARIOS') }
  ];

  private onChange = (destinatario: any) => {};
  private onTouched = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.destinatarioCtrl.setValidators([Validators.required]);
    }

    this.filteredDestinatarios$ = this.destinatarioCtrl.valueChanges.pipe(
      startWith(''),
      map((value: any) => (typeof value === 'string' ? value : value?.tipo)),
      map((tipo) => this.filterDestinatarios(tipo))
    );

    this.destinatarioCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.tipo !== undefined) {
        this.destinatarioSeleccionado.emit(value);
        this.onChange(value);
      } else if (typeof value === 'string' && value.trim() === '') {
        this.destinatarioCtrl.setValue(null, { emitEvent: false });
        this.destinatarioSeleccionado.emit(null);
        this.onChange(null);
      }
    });
  }

  filterDestinatarios(tipo: string): any[] {
    if (!tipo) return this.tipos;
    return this.tipos.filter((destinatario) =>
      destinatario.tipo.toLowerCase().includes(tipo.toLowerCase())
    );
  }

  displayDestinatario(destinatario?: any): string {
    return destinatario ? destinatario.tipo : '';
  }

  writeValue(destinatario: any): void {
    this.destinatarioCtrl.setValue(destinatario, { emitEvent: false });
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
    this.destinatarioCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.destinatarioCtrl.disable();
    } else {
      this.destinatarioCtrl.enable();
    }
    this.cd.markForCheck();
  }
}
