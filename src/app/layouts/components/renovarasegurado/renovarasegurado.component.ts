import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';
import { saveAs } from 'file-saver';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';

// Services
import { RenovacionService } from 'src/app/services/api/renovacion.service';
import { HistoCuotasLineaAseguradoService } from 'src/app/services/api/histocuotaslineaasegurado.service';
import { AseguradoService } from 'src/app/services/api/asegurado.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { FileService } from 'src/app/services/api/file.service';
import { SystemService } from 'src/app/services/api/system.service';
import { PrintService } from 'src/app/services/other/print.service';
import { PermissionService } from 'src/app/services/other/permission.service';

// Components
import { AseguradoSelectorComponent } from '../../reusables/asegurado-selector/asegurado-selector.component';
import { ImageDialogComponent } from '../../dialogs/image/image.component';

@Component({
  selector: 'app-renovarasegurado',
  standalone: true,
  providers: [
    RenovacionService,
    HistoCuotasLineaAseguradoService,
    AseguradoService,
    CentroService,
    FileService,
    SystemService,
    PrintService,
    DateFormatterPipe
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatCardModule,
    MatSlideToggleModule,
    MatRadioModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    AseguradoSelectorComponent,
    CurrencySymbolPipe
  ],
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './renovarasegurado.component.html',
  styleUrls: ['./renovarasegurado.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RenovarAseguradoComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [];
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  // Data Sources
  dataSourceRenovaciones: MatTableDataSource<any> = new MatTableDataSource();
  dataSourceFamiliares: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild('paginatorRenovaciones') paginatorRenovaciones: MatPaginator;
  @ViewChild('sortRenovaciones') sortRenovaciones: MatSort;
  @ViewChild('paginatorFamiliares') paginatorFamiliares: MatPaginator;
  @ViewChild('sortFamiliares') sortFamiliares: MatSort;

  // Filter Controls
  aseguradoCtrl = new UntypedFormControl();

  // Models & Data
  responsable: any = {};
  responsableUpdate: any = {};
  top_renovaciones_asegurado: any[] = [];
  familiares: any[] = [];
  total_pagos: any;
  centro: any;
  sistema: any = {};

  // Family Member Forms
  addFamilyMember: any = {
    id_renovacion_asegurado: 0,
    dni: '',
    fecha_nacimiento: '',
    nombre: '',
    apellidos: '',
    sexo: '',
    id_parent: 1
  };
  updateFamilyMember: any = {};

  // Payment Form
  param_insert: any = {
    cantidad: null,
    observaciones: ''
  };

  // File Upload
  paramUploadDoc: any = {
    adjunto: null,
    id_renovacion_asegurado: 0,
    fileName: ''
  };
  paramUpdateDoc: any = {
    adjunto: null,
    id_renovacion_asegurado: 0,
    fileName: ''
  };
  fileToUpload: File | null = null;
  fileExtension: string;

  // UI State
  showNoDataAlert: boolean = false;
  top_id_renovacion_asegurado: number = 0;
  selectedIndex: number = -1;

  // Renovación Dialog State
  renovacionTipo: string = 'anual';
  fechaExpedCustom: Date | null = null;
  fechaExpireCustom: Date | null = null;

  // User Info & Permissions
  id_usr: number;
  is_usr: boolean;
  is_insured: boolean;
  is_admin: boolean;
  ar: boolean;
  aw: boolean;
  au: boolean;
  ad: boolean;
  txtDir: string = 'ltr';

  // Parent Relationship Options
  parentOptions = [
    { value: 1, key: 'ABUELO_A' },
    { value: 2, key: 'ESPOSA' },
    { value: 3, key: 'HERMANO_A' },
    { value: 4, key: 'HIJO_A' },
    { value: 5, key: 'MADRE' },
    { value: 6, key: 'MARIDO' },
    { value: 7, key: 'NIETO_A' },
    { value: 8, key: 'PADRE' },
    { value: 9, key: 'TIO_A' }
  ];

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private dialog: MatDialog,
    private _renovacionService: RenovacionService,
    private _histoCuotasService: HistoCuotasLineaAseguradoService,
    private _aseguradoService: AseguradoService,
    private _centroService: CentroService,
    private _indexedDBService: IndexedDBService,
    public _configService: ConfigService,
    private _fileService: FileService,
    private _systemService: SystemService,
    private _printService: PrintService,
    protected dateFormatterPipe: DateFormatterPipe,
    public _permissionService: PermissionService
  ) {
    this.crumbs = [
      this.translate.instant('ASEGURADOS'),
      this.translate.instant('RENOVAR_CARNE')
    ];
  }

  ngOnInit(): void {
    this.getUsrOtherInfo();
    this.getUsrPrivileges();
    this.getCentroData();
    this.getSystemConf();

    // Listen to Asegurado changes
    this.aseguradoCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((asegurado) => {
        if (asegurado && asegurado.id_asegurado) {
          this.responsable.id_asegurado = asegurado.id_asegurado;
          this.refreshData();
        } else {
          this.responsable = {};
          this.top_renovaciones_asegurado = [];
          this.familiares = [];
          this.total_pagos = null;
          this.dataSourceRenovaciones.data = [];
          this.dataSourceFamiliares.data = [];
        }
        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
    this._indexedDBService.getUsrIsUsr().subscribe((value) => {
      this.is_usr = value;
      // If not user, load own data
      if (!this.is_usr) {
        this.responsable.id_asegurado = this.id_usr;
        this.refreshData();
      }
      this.cd.markForCheck();
    });
    this._indexedDBService
      .getUsrIsInsured()
      .subscribe((value) => (this.is_insured = value));
    this._indexedDBService
      .getUsrIsAdmin()
      .subscribe((value) => (this.is_admin = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getAR().subscribe((value) => (this.ar = value));
    this._indexedDBService.getAW().subscribe((value) => (this.aw = value));
    this._indexedDBService.getAU().subscribe((value) => (this.au = value));
    this._indexedDBService.getAD().subscribe((value) => (this.ad = value));
  }

  getCentroData() {
    this._centroService.getCentroData().subscribe(
      (data: any) => {
        if (data && !data.code) {
          // Si data es un array, tomar el primer elemento, si no, usar data directamente
          this.centro = Array.isArray(data) ? data[0] : data;
          this.cd.markForCheck();
        }
      },
      () => this.handleError()
    );
  }

  getSystemConf() {
    this._systemService.getSystemConf().subscribe(
      (result: any) => {
        if (result && !result.code) {
          this.sistema = result.data;
          this.cd.markForCheck();
        }
      },
      () => this.handleError()
    );
  }

  refreshData() {
    if (this.responsable.id_asegurado) {
      this.getLastInfoAsegurado();
      this.getTopRenovaciones();
    }
  }

  getLastInfoAsegurado() {
    const data = { id_asegurado: this.responsable.id_asegurado };

    this._renovacionService.getLastInfoAsegurado(data).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.responsable = result.data;
          this.responsableUpdate = { ...result };
          this.top_id_renovacion_asegurado =
            result?.data?.id_renovacion_asegurado;
          this.getFamilyInfo();
          if (result?.data?.id_renovacion_asegurado) {
            this.getTotalAseguradoPayments(
              result?.data?.id_renovacion_asegurado
            );
          }
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  getTopRenovaciones() {
    const data = { id_asegurado: this.responsable.id_asegurado };

    this._renovacionService.getTopRenovaciones(data).subscribe(
      (result: any) => {
        if (!result.error) {
          this.top_renovaciones_asegurado = result?.data;
          this.dataSourceRenovaciones.data = result?.data;
          this.dataSourceRenovaciones.paginator = this.paginatorRenovaciones;
          this.dataSourceRenovaciones.sort = this.sortRenovaciones;
        } else {
          this.top_renovaciones_asegurado = [];
          this.dataSourceRenovaciones.data = [];
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  getFamilyInfo() {
    const data = { id_asegurado: this.responsable.id_asegurado };

    this._renovacionService.getFamilyInfo(data).subscribe(
      (result: any) => {
        if (result && !result.code) {
          this.familiares = result?.data;
          this.dataSourceFamiliares.data = result?.data;
          this.dataSourceFamiliares.paginator = this.paginatorFamiliares;
          this.dataSourceFamiliares.sort = this.sortFamiliares;
        } else {
          this.familiares = [];
          this.dataSourceFamiliares.data = [];
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  getTotalAseguradoPayments(id_renovacion_asegurado: number) {
    const data = { id_renovacion_asegurado };

    this._histoCuotasService.getTotalAseguradoPayments(data).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.total_pagos = result?.data;
        } else {
          this.total_pagos = {};
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  setIdRenovacionAseguradoFamily(id_renovacion_asegurado: number) {
    this.addFamilyMember.id_renovacion_asegurado = id_renovacion_asegurado;
    this.getFamilyInfo();
    this.getTotalAseguradoPayments(id_renovacion_asegurado);
  }

  // Actions

  openInsertPaymentDialog(templateRef: any, index: number) {
    this.selectedIndex = index;
    this.param_insert = { cantidad: null, observaciones: '' };
    this.dialog.open(templateRef, { width: '500px' });
  }

  openConfirmDeletePaymentDialog(templateRef: any, index: number) {
    this.selectedIndex = index;
    this.dialog.open(templateRef, { width: '400px' });
  }

  openAddFamilyDialog(templateRef: any, id_renovacion_asegurado: number) {
    this.addFamilyMember = {
      id_renovacion_asegurado,
      dni: '',
      fecha_nacimiento: '',
      nombre: '',
      apellidos: '',
      sexo: '',
      id_parent: 1
    };
    this.dialog.open(templateRef, { width: '600px' });
  }

  openUpdateFamilyDialog(templateRef: any, index: number) {
    this.updateFamilyMember = { ...this.familiares[index] };
    this.dialog.open(templateRef, { width: '600px' });
  }

  openDeleteFamilyDialog(templateRef: any, index: number) {
    this.selectedIndex = index;
    this.dialog.open(templateRef, { width: '400px' });
  }

  openUpdateRenovacionDialog(templateRef: any, renovacion: any) {
    this.responsableUpdate = { ...renovacion };
    this.dialog.open(templateRef, { width: '600px' });
  }

  openUploadDocDialog(templateRef: any, id_renovacion_asegurado: number) {
    this.paramUploadDoc = {
      adjunto: null,
      id_renovacion_asegurado
    };
    this.fileToUpload = null;
    this.dialog.open(templateRef, { width: '600px' });
  }

  openUpdateDocDialog(
    templateRef: any,
    id_renovacion_asegurado: number,
    adjunto: string
  ) {
    this.paramUpdateDoc = {
      adjunto,
      id_renovacion_asegurado
    };
    this.fileToUpload = null;
    this.dialog.open(templateRef, { width: '600px' });
  }

  insertPayment() {
    if (!this.param_insert.cantidad || this.param_insert.cantidad <= 0) return;

    // Validar que el pago no exceda la tarifa
    const tarifa = parseFloat(this.total_pagos?.cuota_a_pagar) || 0;
    const pagado = parseFloat(this.total_pagos?.qtt_pagada) || 0;
    const nuevoPago = Number(this.param_insert.cantidad) || 0;

    if (pagado + nuevoPago > tarifa) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('AVISO'),
        text: this.translate.instant('PAGO_EXCEDE_TARIFA'),
        showConfirmButton: true,
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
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
        const data = {
          ...this.param_insert,
          id_histo_cuota_linea_asegurado:
            this.top_renovaciones_asegurado[this.selectedIndex]
              .id_histo_cuota_linea_asegurado,
          id_usr_trans: this.id_usr,
          tipopago: 2
        };

        this._histoCuotasService.insertPayment(data).subscribe(
          (result: any) => {
            if (result && result.status === 'warning') {
              this.showMessage(
                'warning',
                this.translate.instant('AVISO'),
                this.translate.instant('NO_PAGOS_PENDIENTES_TUTOR')
              );
            } else {
              this.refreshData();
              this.showMessage(
                'success',
                this.translate.instant('DATOS_GUARDADOS'),
                this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
              );
              this.dialog.closeAll();
            }
          },
          () => this.handleError()
        );
      }
    });
  }

  deletePayment() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const data = {
          id_histo_cuota_linea_asegurado:
            this.top_renovaciones_asegurado[this.selectedIndex]
              .id_histo_cuota_linea_asegurado,
          id_usr_trans: this.id_usr
        };

        this._histoCuotasService.deletePayment(data).subscribe(
          () => {
            this.refreshData();
            this.showMessage(
              'success',
              this.translate.instant('DATOS_GUARDADOS'),
              this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
            );
            this.dialog.closeAll();
          },
          () => this.handleError()
        );
      }
    });
  }

  updateRenovacionAsegurado() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.responsableUpdate.fecha_exped = this.dateFormatterPipe.transform(
          this.responsableUpdate.fecha_exped,
          'tostring'
        );
        this.responsableUpdate.fecha_expire = this.dateFormatterPipe.transform(
          this.responsableUpdate.fecha_expire,
          'tostring'
        );
        const data = {
          ...this.responsableUpdate,
          id_usr_trans: this.id_usr
        };

        this._renovacionService.updateRenovacionAsegurado(data).subscribe(
          (result: any) => {
            if (!result?.error) {
              this.refreshData();
              this.showMessage(
                'success',
                this.translate.instant('DATOS_GUARDADOS'),
                this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
              );
              this.dialog.closeAll();
            } else {
              this.handleError();
            }
          },
          () => this.handleError()
        );
      }
    });
  }

  saveFamilyMember() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const data = {
          ...this.addFamilyMember,
          id_usr_trans: this.id_usr
        };

        this._renovacionService.addFamilyMember(data).subscribe(
          (result: any) => {
            if (result && result.code && result.code == 200) {
              this.getLastInfoAsegurado();
              this.showMessage(
                'success',
                this.translate.instant('DATOS_GUARDADOS'),
                this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
              );
              this.dialog.closeAll();
            } else {
              this.handleError();
            }
          },
          () => this.handleError()
        );
      }
    });
  }

  updateFamilyMemberAction() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const data = {
          ...this.updateFamilyMember,
          id_usr_trans: this.id_usr
        };

        this._renovacionService.updateFamilyMember(data).subscribe(
          (result: any) => {
            if (result && result.code && result.code == 200) {
              this.getFamilyInfo();
              this.showMessage(
                'success',
                this.translate.instant('DATOS_GUARDADOS'),
                this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
              );
              this.dialog.closeAll();
            } else {
              this.handleError();
            }
          },
          () => this.handleError()
        );
      }
    });
  }

  deleteFamilyMemberAction() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const data = {
          id_renovacion_asegurado_familiar:
            this.familiares[this.selectedIndex].id_renovacion_asegurado_familiar
        };

        this._renovacionService.deleteFamilyMember(data).subscribe(
          (result: any) => {
            if (result && result.code && result.code == 200) {
              this.getLastInfoAsegurado();
              this.showMessage(
                'success',
                this.translate.instant('DATOS_GUARDADOS'),
                this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
              );
              this.dialog.closeAll();
            } else {
              this.handleError();
            }
          },
          () => this.handleError()
        );
      }
    });
  }

  openRenovarDialog(templateRef: any) {
    // Resetear valores del diálogo
    this.renovacionTipo = 'anual';
    this.fechaExpedCustom = null;
    this.fechaExpireCustom = null;
    this.dialog.open(templateRef, { width: '500px' });
  }

  confirmarRenovacion() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.renovacionTipo === 'anual') {
          // Renovar por un año: fecha_exped = hoy, fecha_expire = última fecha_expire + 1 año
          const hoy = new Date();

          // Convertir la última fecha_expire de string a Date si existe
          let ultimaFechaExpire: Date;
          if (this.responsable.fecha_expire) {
            const fechaExpireConvertida = this.dateFormatterPipe.transform(
              this.responsable.fecha_expire,
              'todate'
            );
            ultimaFechaExpire =
              fechaExpireConvertida instanceof Date
                ? fechaExpireConvertida
                : new Date();
          } else {
            ultimaFechaExpire = new Date();
          }

          // Sumar un año a la última fecha de expiración
          const nuevaFechaExpire = new Date(ultimaFechaExpire);
          nuevaFechaExpire.setFullYear(nuevaFechaExpire.getFullYear() + 1);

          // Formatear fechas usando el pipe (el pipe puede manejar Date aunque el tipo sea string)
          this.responsable.fecha_exped = this.dateFormatterPipe.transform(
            hoy as any,
            'tostring'
          ) as string;
          this.responsable.fecha_expire = this.dateFormatterPipe.transform(
            nuevaFechaExpire as any,
            'tostring'
          ) as string;
        } else if (this.renovacionTipo === 'custom') {
          // Fecha custom: usar las fechas ingresadas por el usuario
          if (!this.fechaExpedCustom || !this.fechaExpireCustom) {
            return;
          }

          this.responsable.fecha_exped = this.dateFormatterPipe.transform(
            this.fechaExpedCustom as any,
            'tostring'
          ) as string;
          this.responsable.fecha_expire = this.dateFormatterPipe.transform(
            this.fechaExpireCustom as any,
            'tostring'
          ) as string;
        }

        // Cerrar el diálogo y llamar al método de renovación
        this.dialog.closeAll();
        this.renovarAsegurado();
      }
    });
  }

  renovarAsegurado() {
    this._renovacionService.renovar(this.responsable).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.showMessage(
            'success',
            this.translate.instant('DATOS_GUARDADOS'),
            this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
          );
          this.getLastInfoAsegurado();
          this.getTopRenovaciones();
        } else if (result?.error) {
          this.showMessage(
            'error',
            this.translate.instant('ERROR'),
            this.translate.instant('ERROR_CONTACT_ADMIN')
          );
        }
      },
      (error) => {
        console.log(<any>error);
      }
    );
  }

  // File Operations

  fileChangeEventUpload(event: any) {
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
      reader.onload = () => {
        this.paramUploadDoc.adjunto = Date.now() + this.fileExtension;
        this.paramUploadDoc.fileName = file.name;
        this.cd.markForCheck();
      };
    } else {
      this.fileToUpload = null;
    }
  }

  fileChangeEventUpdate(event: any) {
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
      reader.onload = () => {
        this.paramUpdateDoc.adjunto = file.name;
        this.paramUpdateDoc.fileName = file.name;
        this.cd.markForCheck();
      };
    } else {
      this.fileToUpload = null;
    }
  }

  uploadFile(type: string) {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.fileToUpload) {
          const param =
            type === 'insert' ? this.paramUploadDoc : this.paramUpdateDoc;

          this._fileService
            .uploadFileToServer(
              this._configService.getConfigProperty('dirInsuredContract'),
              this.fileToUpload,
              param.adjunto
            )
            .then(
              (result: any) => {
                if (result.error) {
                  this.handleError();
                } else {
                  this.updateDocName(type);
                }
              },
              (error: any) => {
                console.log(error);
                this.handleError();
              }
            );
        } else {
          if (type == 'update') {
            this.updateDocName(type);
          }
        }
      }
    });
  }

  updateDocName(type: string) {
    const json = type === 'insert' ? this.paramUploadDoc : this.paramUpdateDoc;
    json.id_usr_trans = this.id_usr;

    this._renovacionService.updateDocName(json).subscribe(
      (result: any) => {
        if (!result.error) {
          this.getTopRenovaciones();
          this.showMessage(
            'success',
            this.translate.instant('DATOS_GUARDADOS'),
            this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
          );
          this.dialog.closeAll();
        } else {
          this.handleError();
        }
      },
      () => this.handleError()
    );
  }

  downloadFile(index: number) {
    const json = {
      filename:
        this._configService.getConfigProperty('dirInsuredContract') +
        this.top_renovaciones_asegurado[index].adjunto
    };

    this._fileService.downloadFile(json).subscribe(
      (data: any) => {
        const fileName = this.top_renovaciones_asegurado[index].adjunto;
        const mimeType = this._fileService.getMimeType(fileName);
        saveAs(new Blob([data], { type: mimeType }), fileName);
      },
      () => this.handleError()
    );
  }

  reseedDoc() {
    this.paramUploadDoc.adjunto = null;
    this.paramUploadDoc.fileName = '';
    this.fileToUpload = null;
    this.cd.markForCheck();
  }

  reseedUpdateDoc() {
    this.paramUpdateDoc.adjunto = null;
    this.paramUpdateDoc.fileName = '';
    this.fileToUpload = null;
    this.cd.markForCheck();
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

  // Helpers

  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_persona: string,
    nombre: string
  ): void {
    if (this.dialogRef) return;

    this.mouseOverTimeout = setTimeout(() => {
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const availableSpaceBelow = windowHeight - rect.bottom;
      const dialogHeight = 250;

      let position: { top?: string; bottom?: string; left: string } = {
        left: `${rect.right + 10}px`
      };

      if (availableSpaceBelow < dialogHeight) {
        position.bottom = `${windowHeight - rect.top + 10}px`;
      } else {
        position.top = `${rect.bottom + 10}px`;
      }

      this.dialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona, nombre },
        position,
        hasBackdrop: false
      });

      this.dialogRef.afterClosed().subscribe(() => {
        this.dialogRef = null;
      });
    }, 300);
  }

  closeImageDialog(): void {
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  getStatusColorClass(): string {
    if (!this.total_pagos || this.total_pagos?.qtt_pend_percent >= 100.0)
      return 'bg-warn-100 dark:bg-warn-900/20 text-warn-600 dark:text-warn-300 border-warn-600/10 dark:border-warn-500/30';
    if (this.total_pagos?.qtt_pend_percent > 0)
      return 'bg-accent-100 dark:bg-accent-900/20 text-accent-600 dark:text-accent-300 border-accent-600/10 dark:border-accent-500/30';
    return 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-300 border-green-600/10 dark:border-green-500/30';
  }

  printReceipt(renovacion: any) {
    if (!renovacion || renovacion.qtt_pagada <= 0) {
      return;
    }

    const ticketData = {
      tipo: 'insured',
      num_asegurado:
        this.responsable?.num_asegurado || renovacion.num_asegurado,
      nombre: this.responsable?.nombre || renovacion.nombre,
      anyo:
        this.responsable?.anyo || renovacion.anyo || new Date().getFullYear(),
      qtt_pagada: renovacion.qtt_pagada,
      qtt_tarifa:
        this.total_pagos?.cuota_a_pagar || renovacion.cuota_a_pagar || 0,
      fecha_pago_hora:
        renovacion.fecha_pago_hora ||
        renovacion.fecha_pago ||
        new Date().toLocaleString(),
      nombre_centro:
        renovacion.nombre_centro || this.centro?.nombre_centro || '',
      nombre_centro2:
        renovacion.nombre_centro2 || this.centro?.nombre_centro2 || '',
      direccion: renovacion.direccion || this.centro?.direccion || '',
      poblacion: renovacion.poblacion || this.centro?.poblacion || '',
      cod_post: renovacion.cod_post || this.centro?.cod_post || '',
      provincia: renovacion.provincia || this.centro?.provincia || '',
      tel: renovacion.tel || this.centro?.tel || '',
      fax: renovacion.fax || this.centro?.fax || '',
      email: renovacion.email || this.centro?.email || ''
    };

    this._printService.printTicket(ticketData);
  }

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
      timer: 1200,
      showConfirmButton: false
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
