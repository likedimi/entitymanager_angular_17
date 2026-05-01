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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';

import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { HistoGastoService } from 'src/app/services/api/histogasto.service';
import { FileService } from 'src/app/services/api/file.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { PermissionService } from 'src/app/services/other/permission.service';

import { TipoigSelectorComponent } from 'src/app/layouts/reusables/tipoig-selector/tipoig-selector.component';
import { TcgSelectorComponent } from 'src/app/layouts/reusables/tcg-selector/tcg-selector.component';

/**
 * Dialog component for creating or updating an income/expense record.
 * Operates in two modes:
 * - **insert**: For adding a new income/expense.
 * - **update**: For modifying an existing income/expense.
 */
@Component({
  selector: 'app-create-update-ig',
  standalone: true,
  providers: [HistoGastoService, FileService, DateFormatterPipe],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatDialogModule,
    TranslateModule,
    TipoigSelectorComponent,
    TcgSelectorComponent,
    CurrencySymbolPipe
  ],
  templateUrl: './create-update-ig.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateUpdateIgComponent implements OnInit {
  @ViewChild(TcgSelectorComponent) tcgSelectorComponent: TcgSelectorComponent;

  // Mode: 'insert' or 'update'
  public mode: 'insert' | 'update' = 'insert';

  // Form definition
  form = this.fb.group({
    tipo: [null as any, Validators.required],
    concepto: [{ value: null as any, disabled: true }, Validators.required],
    fecha: [null as any, Validators.required],
    cantidad: [null as any, [Validators.required, Validators.min(0.01)]],
    descripcion: ['']
  });

  // TCG Selector properties (only used in insert mode)
  tcgOptionToExecute: 'getalltcgingreso' | 'getalltcggasto' | null = null;
  tcgData: any = null;

  // File Upload
  fileData: any = {
    adjunto: null,
    fileName: '',
    fileTarget: null
  };
  fileToUpload: File | null = null;
  fileExtension: string = '';

  // Update Data
  histoGastoUpdate: any = {};

  // User Info
  id_usr: number = 0;

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly json = { incluir_en_histogasto: 1, incluir_en_prevision: 0 };

  // Mapeo: tipoig-selector usa id 1=Ingreso, 2=Gasto, pero el backend espera id_tipogasto 2=Ingreso, 3=Gasto
  private mapTipoIGToTipogasto(idTipoIG: number): number {
    return idTipoIG === 1 ? 2 : idTipoIG === 2 ? 3 : null;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateIgComponent>,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _histoGastoService: HistoGastoService,
    private _fileService: FileService,
    public _configService: ConfigService,
    private _indexedDBService: IndexedDBService,
    protected dateFormatterPipe: DateFormatterPipe,
    public _permissionService: PermissionService
  ) {
    if (this.data) {
      if (this.data.mode === 'update' && this.data.histoGasto) {
        this.mode = 'update';
        this.histoGastoUpdate = { ...this.data.histoGasto };
      } else {
        this.mode = 'insert';
      }
    }
  }

  ngOnInit(): void {
    this.getUsrOtherInfo();

    if (this.mode === 'update') {
      this.initUpdateMode();
    } else {
      this.initInsertMode();
    }
  }

  private initInsertMode(): void {
    // Listen to tipo changes for insert mode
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
  }

  private initUpdateMode(): void {
    const data = this.histoGastoUpdate;

    // En modo update, tipo y concepto se muestran como inputs deshabilitados
    // Solo necesitamos cargar fecha, cantidad y descripcion en el form
    this.form.patchValue({
      fecha: this.dateFormatterPipe.transform(data.fecha_single, 'todate'),
      cantidad: data.cantidad,
      descripcion: data.descripcion
    });

    // Deshabilitar tipo y concepto (no se usan en update, se muestran como inputs)
    this.form.get('tipo')!.disable();
    this.form.get('concepto')!.disable();

    this.fileData = {
      adjunto: data.adjunto,
      fileName: data.adjunto || '',
      fileTarget: null
    };

    this.cd.markForCheck();
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  // File Operations
  fileChangeEvent(event: any) {
    const file = event.target.files?.[0] as File;

    if (file) {
      if (file.size > 5242880) {
        // Max 5MB
        this.showMessage(
          'error',
          this.translate.instant('ERROR'),
          this.translate.instant('TAMANYO_ARCHIVO_SUPERIRO')
        );
        this.fileToUpload = null;
        return;
      }

      this.fileToUpload = file;
      const reader = new FileReader();
      reader.readAsDataURL(file);
      this.fileExtension = '.' + file.name.split('.').pop();

      reader.onload = (e) => {
        this.fileData.fileTarget = e.target?.result;
        // En modo insert: generar nuevo nombre
        // En modo update: mantener el nombre existente para reemplazar el archivo en el servidor
        if (this.mode === 'insert') {
          this.fileData.adjunto = Date.now() + this.fileExtension;
        } else {
          // En update, usar el nombre del archivo existente del registro original
          // Si no había adjunto previo, generar uno nuevo
          this.fileData.adjunto =
            this.histoGastoUpdate?.adjunto || Date.now() + this.fileExtension;
        }
        this.fileData.fileName = file.name;
        this.cd.markForCheck();
      };
    } else {
      this.fileToUpload = null;
    }
  }

  handleDrop(event: DragEvent, fileInput: HTMLInputElement) {
    event.preventDefault();
    event.stopPropagation();

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      fileInput.files = dataTransfer.files;
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  reseedDoc() {
    this.fileData = {
      adjunto: null,
      fileName: '',
      fileTarget: null
    };
    this.fileToUpload = null;
    this.cd.markForCheck();
  }

  uploadFile(histoGasto: any): Promise<void> {
    const file: File | null = this.fileToUpload;
    if (!file) return Promise.resolve();

    const docName = this.fileData.adjunto || file.name;

    return this._fileService.uploadFileToServer(
      this._configService.getConfigProperty('dirFilesIngresosYGastos'),
      file,
      docName
    );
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
        if (this.mode === 'insert') {
          this.insertHistoGasto();
        } else {
          this.updateHistoGasto();
        }
      }
    });
  }

  private insertHistoGasto() {
    const tipoValue = this.form.get('tipo')!.value;
    const conceptoValue = this.form.get('concepto')!.value;

    // Mapear id_tipo_ig a id_tipogasto
    const idTipogasto = tipoValue?.id_tipo_ig
      ? this.mapTipoIGToTipogasto(tipoValue.id_tipo_ig)
      : null;

    // Obtener id_tipo_concepto_gasto del objeto concepto
    const idTipoConceptoGasto = conceptoValue?.id_tipo_concepto_gasto
      ? conceptoValue.id_tipo_concepto_gasto
      : conceptoValue;

    const histoGasto = {
      id_tipogasto: idTipogasto,
      id_tipo_concepto_gasto: idTipoConceptoGasto,
      fecha: this.dateFormatterPipe.transform(
        this.form.get('fecha')!.value,
        'tostring'
      ),
      cantidad: this.form.get('cantidad')!.value,
      descripcion: this.form.get('descripcion')!.value,
      adjunto: this.fileData.adjunto,
      fileTarget: this.fileData.fileTarget,
      activo: '1',
      id_usr_trans: this.id_usr
    };

    // Upload file if exists
    if (this.fileToUpload) {
      this.uploadFile(histoGasto)
        .then(() => {
          this.saveHistoGasto(histoGasto);
        })
        .catch(() => this.handleError());
    } else {
      this.saveHistoGasto(histoGasto);
    }
  }

  private saveHistoGasto(histoGasto: any) {
    this._histoGastoService.insertHistoGasto(histoGasto).subscribe(
      (result: any) => {
        if (!result.error) {
          this.showMessage(
            'success',
            this.translate.instant('DATOS_GUARDADOS'),
            this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
          );
          this.dialogRef.close({ success: true, mode: 'insert' });
        } else {
          this.handleError();
        }
      },
      () => this.handleError()
    );
  }

  private updateHistoGasto() {
    // En modo update, tipo y concepto no cambian (vienen de histoGastoUpdate)
    const updatedData = {
      ...this.histoGastoUpdate,
      fecha_single: this.dateFormatterPipe.transform(
        this.form.get('fecha')!.value,
        'tostring'
      ),
      cantidad: this.form.get('cantidad')!.value,
      descripcion: this.form.get('descripcion')!.value,
      adjunto: this.fileData.adjunto,
      fileTarget: this.fileData.fileTarget,
      id_usr_trans: this.id_usr
    };

    // Upload file if exists
    if (this.fileToUpload) {
      this.uploadFile(updatedData)
        .then(() => {
          this.saveUpdateHistoGasto(updatedData);
        })
        .catch(() => this.handleError());
    } else {
      this.saveUpdateHistoGasto(updatedData);
    }
  }

  private saveUpdateHistoGasto(histoGasto: any) {
    this._histoGastoService.updateHistoGasto(histoGasto).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.showMessage(
            'success',
            this.translate.instant('DATOS_GUARDADOS'),
            this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
          );
          this.dialogRef.close({ success: true, mode: 'update' });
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
