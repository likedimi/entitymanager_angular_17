import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  Inject,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatRadioModule } from '@angular/material/radio';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';

import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { HistoPrevisionService } from 'src/app/services/api/histoprevision.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { PermissionService } from 'src/app/services/other/permission.service';

import { TipoigSelectorComponent } from 'src/app/layouts/reusables/tipoig-selector/tipoig-selector.component';
import { TcgSelectorComponent } from 'src/app/layouts/reusables/tcg-selector/tcg-selector.component';
import { PersonaSelectorComponent } from 'src/app/layouts/reusables/persona-selector/persona-selector.component';

/**
 * Dialog component for creating a new prevision record.
 */
@Component({
  selector: 'app-create-prevision',
  standalone: true,
  providers: [HistoPrevisionService, DateFormatterPipe],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule,
    MatRadioModule,
    TranslateModule,
    TipoigSelectorComponent,
    TcgSelectorComponent,
    PersonaSelectorComponent,
    CurrencySymbolPipe
  ],
  templateUrl: './create-prevision.component.html',
  styleUrls: ['./create-prevision.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreatePrevisionComponent implements OnInit {
  @ViewChild(TcgSelectorComponent) tcgSelectorComponent: TcgSelectorComponent;

  // Form definition
  form = this.fb.group({
    tipo: [null as any, Validators.required],
    concepto: [{ value: null as any, disabled: true }, Validators.required],
    tipoPersona: ['anonima'], // 'anonima' o 'registrada'
    persona: [null as any],
    nombreAnonimo: [''],
    qtt_pagar: [null as any, [Validators.required, Validators.min(0.01)]],
    anyo_fin: [null as any, Validators.required],
    descripcion: ['']
  });

  // TCG Selector properties
  tcgOptionToExecute: 'getalltcgingreso' | 'getalltcggasto' | null = null;
  tcgData: any = null;

  // Persona Selector properties
  personaOptionToExecute: 'onlyactivepersonas' | 'allpersonas' =
    'onlyactivepersonas';

  // User Info
  id_usr: number = 0;

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly json = { incluir_en_histogasto: 0, incluir_en_prevision: 1 };

  // Mapeo: tipoig-selector usa id 1=Ingreso, 2=Gasto, pero el backend espera id_tipogasto 2=Ingreso, 3=Gasto
  private mapTipoIGToTipogasto(idTipoIG: number): number {
    return idTipoIG === 1 ? 2 : idTipoIG === 2 ? 3 : null;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreatePrevisionComponent>,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _histoPrevisionService: HistoPrevisionService,
    private _indexedDBService: IndexedDBService,
    protected dateFormatterPipe: DateFormatterPipe,
    public _permissionService: PermissionService
  ) {}

  ngOnInit(): void {
    this.getUsrOtherInfo();
    this.initForm();
  }

  private initForm(): void {
    // Listen to tipo changes
    this.form
      .get('tipo')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tipo) => {
        if (tipo && tipo.id_tipo_ig) {
          // Resetear el selector TCG antes de cambiar la opción
          if (this.tcgSelectorComponent) {
            this.tcgSelectorComponent.resetData();
          }

          // Habilitar el selector de concepto
          this.form.get('concepto')!.enable();

          // Actualizar optionToExecute y data del tcg-selector
          if (tipo.id_tipo_ig === 1) {
            // Ingreso
            this.tcgOptionToExecute = 'getalltcgingreso';
            this.tcgData = this.json;
          } else if (tipo.id_tipo_ig === 2) {
            // Gasto
            this.tcgOptionToExecute = 'getalltcggasto';
            this.tcgData = this.json;
          }

          // Resetear el concepto cuando cambia el tipo
          this.form.get('concepto')!.setValue(null);
          this.cd.markForCheck();
        } else {
          // Resetear el selector TCG
          if (this.tcgSelectorComponent) {
            this.tcgSelectorComponent.resetData();
          }
          this.form.get('concepto')!.disable();
          this.tcgOptionToExecute = null;
          this.tcgData = null;
          this.form.get('concepto')!.setValue(null);
          this.cd.markForCheck();
        }
      });

    // Listen to tipoPersona changes
    this.form
      .get('tipoPersona')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tipoPersona) => {
        if (tipoPersona === 'anonima') {
          this.form.get('persona')!.clearValidators();
          this.form.get('persona')!.setValue(null);
          this.form.get('nombreAnonimo')!.setValidators([Validators.required]);
        } else {
          this.form.get('nombreAnonimo')!.clearValidators();
          this.form.get('nombreAnonimo')!.setValue('');
          this.form.get('persona')!.setValidators([Validators.required]);
        }
        this.form.get('persona')!.updateValueAndValidity();
        this.form.get('nombreAnonimo')!.updateValueAndValidity();
        this.cd.markForCheck();
      });

    // Set initial validators based on default tipoPersona
    this.form.get('nombreAnonimo')!.setValidators([Validators.required]);
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cd.markForCheck();
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.insertHistoPrevision();
      }
    });
  }

  private insertHistoPrevision() {
    const tipoValue = this.form.get('tipo')!.value;
    const conceptoValue = this.form.get('concepto')!.value;
    const tipoPersona = this.form.get('tipoPersona')!.value;
    const personaValue = this.form.get('persona')!.value;
    const nombreAnonimo = this.form.get('nombreAnonimo')!.value;

    // Mapear id_tipo_ig a id_tipogasto
    const idTipogasto = tipoValue?.id_tipo_ig
      ? this.mapTipoIGToTipogasto(tipoValue.id_tipo_ig)
      : null;

    // Obtener id_tipo_concepto_gasto del objeto concepto
    const idTipoConceptoGasto = conceptoValue?.id_tipo_concepto_gasto
      ? conceptoValue.id_tipo_concepto_gasto
      : conceptoValue;

    // Determinar id_persona y nombre según el tipo de persona
    let idPersona = null;
    let nombre = '';

    if (tipoPersona === 'anonima') {
      idPersona = null;
      nombre = nombreAnonimo;
    } else {
      idPersona = personaValue?.id_persona
        ? personaValue.id_persona
        : personaValue;
      nombre = null;
    }

    const histoPrevision = {
      id_tipogasto: idTipogasto,
      id_tipo_concepto_gasto: idTipoConceptoGasto,
      id_persona: idPersona,
      nombre: nombre,
      qtt_pagar: this.form.get('qtt_pagar')!.value,
      anyo_fin: this.form.get('anyo_fin')!.value,
      descripcion: this.form.get('descripcion')!.value,
      activo: '1',
      id_usr_trans: this.id_usr
    };

    this.saveHistoPrevision(histoPrevision);
  }

  private saveHistoPrevision(histoPrevision: any) {
    this._histoPrevisionService.insertHistoPrevision(histoPrevision).subscribe(
      (result: any) => {
        if (!result.error) {
          this.showMessage(
            'success',
            this.translate.instant('DATOS_GUARDADOS'),
            this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
          );
          this.dialogRef.close({ success: true });
        } else {
          this.handleError();
        }
      },
      () => this.handleError()
    );
  }

  // Helpers
  showMessage(type: string, title: string, message: string) {
    Swal.fire({
      icon:
        type === 'success'
          ? 'success'
          : type === 'warning'
            ? 'warning'
            : 'error',
      title: title,
      text: message,
      timer: type === 'success' ? 1200 : 3500,
      showConfirmButton: type !== 'success'
    });
  }

  handleError() {
    this.showMessage(
      'error',
      this.translate.instant('ERROR'),
      this.translate.instant('ERROR_CONTACT_ADMIN')
    );
  }
}
