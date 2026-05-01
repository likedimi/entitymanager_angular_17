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
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReplaySubject, Subject, Subscription } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import Swal from 'sweetalert2';
// import * as html2pdf from 'html2pdf.js'; // Eliminado temporalmente

// Services
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import { TutorService } from 'src/app/services/api/tutor.service';
import { HistoCuotasLineaAlumnoService } from 'src/app/services/api/histocuotaslineaalumno.service';
import { AlumnoClaseService } from 'src/app/services/api/alumnoclase.service';
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { PrintService } from 'src/app/services/other/print.service';
import { PermissionService } from 'src/app/services/other/permission.service';

// Components
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { TutorSelectorComponent } from '../../reusables/tutor-selector/tutor-selector.component';
import { ImageDialogComponent } from '../../dialogs/image/image.component';

@Component({
  selector: 'app-pagocuotaalumnos',
  standalone: true,
  providers: [
    CursoMatriculaService,
    TutorService,
    HistoCuotasLineaAlumnoService,
    AlumnoClaseService,
    AlumnoService,
    CentroService,
    PrintService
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
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    CursoSelectorComponent,
    TutorSelectorComponent,
    CurrencySymbolPipe
  ],
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './pagocuotaalumnos.component.html',
  styleUrls: ['./pagocuotaalumnos.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PagoCuotaAlumnosComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [];
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  // Data Sources
  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  // Filter Controls
  cursoCtrl = new UntypedFormControl();
  tutorCtrl = new UntypedFormControl();

  // New references for updating child component inputs
  @ViewChild(TutorSelectorComponent)
  tutorSelectorComponent: TutorSelectorComponent;

  // Models
  // param: Param; // Removed
  param: any = {}; // Using local JSON object

  pagos: any[] = [];
  total_pagos: any;
  alumnos: any[] = [];
  alumnosReport: any[] = [];
  tutoresReport: any[] = [];
  centro: any;

  // UI State
  showNoDataAlert: boolean = false;
  showExtendedReport: boolean = false;

  // User Info & Permissions
  id_usr: number;
  is_usr: boolean;
  er: boolean;
  ew: boolean;
  eu: boolean;
  ed: boolean;
  txtDir: string = 'ltr';

  // Dialog/Modal models
  observacionesTemp: string = '';
  cantidadTemp: number | null = null;
  selectedIndex: number = -1;

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private dialog: MatDialog,
    private _histoCuotasService: HistoCuotasLineaAlumnoService,
    private _tutorService: TutorService,
    private _alumnoClaseService: AlumnoClaseService,
    private _alumnoService: AlumnoService,
    private _centroService: CentroService,
    private _indexedDBService: IndexedDBService,
    public _configService: ConfigService,
    private _printService: PrintService,
    public _permissionService: PermissionService
  ) {
    // Initialize Param with default values as JSON object
    this.param = {
      id_curso_matricula: 0,
      id_tutor: 0,
      cantidad: null,
      observaciones: '',
      id_usr_trans: 0,
      id_histo_cuota_linea_alumno: 0
      // Add other fields if strictly necessary, but usually dynamic JSON is fine for component logic
    };

    this.crumbs = [
      this.translate.instant('GESTION_CUOTAS'),
      this.translate.instant('ALUMNOS')
    ];
  }

  ngOnInit(): void {
    this.getUsrOtherInfo();
    this.getUsrPrivileges();
    this.getCentroData();

    // Initially disable tutor control
    this.tutorCtrl.disable({ emitEvent: false });

    // Listen to Curso changes
    this.cursoCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((curso) => {
        if (curso) {
          this.param.id_curso_matricula = curso.id_curso_matricula;
          this.tutorCtrl.enable({ emitEvent: false });
          this.loadTutorsByCourse(curso);
          this.refreshTutorsOfCourse();
        } else {
          this.param.id_curso_matricula = 0;
          this.tutorCtrl.reset(null, { emitEvent: false });
          this.tutorCtrl.disable({ emitEvent: false });

          // Clear dependent data
          this.pagos = [];
          this.dataSource.data = [];
          this.total_pagos = null;
          this.showNoDataAlert = false;
        }
        this.cd.markForCheck();
      });

    // Listen to Tutor changes
    this.tutorCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tutor) => {
        if (tutor) {
          this.param.id_tutor = tutor.id_tutor;
          this.refreshData();
        } else {
          this.param.id_tutor = 0;
          this.pagos = [];
          this.dataSource.data = [];
          this.total_pagos = null;
          this.showNoDataAlert = false;
        }
        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  loadTutorsByCourse(curso: any) {
    if (this.tutorSelectorComponent && curso?.id_curso_matricula) {
      // Set the data input first
      this.tutorSelectorComponent.data = {
        id_curso_matricula: curso.id_curso_matricula
      };
      // Then set the option to trigger the load
      this.tutorSelectorComponent.optionToExecute = 'getalltutorsofcourse';
    }
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((value) => (this.is_usr = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getER().subscribe((value) => (this.er = value));
    this._indexedDBService.getEW().subscribe((value) => (this.ew = value));
    this._indexedDBService.getEU().subscribe((value) => (this.eu = value));
    this._indexedDBService.getED().subscribe((value) => (this.ed = value));
  }

  getCentroData() {
    this._centroService.getCentroData().subscribe((data: any) => {
      if (data && data.code === 200) {
        this.showMessage('error', 'Centro', 'Centro no configurado.');
      } else if (data && data.code === 409) {
        this.showMessage(
          'error',
          this.translate.instant('ERROR'),
          this.translate.instant('ERROR_CONTACT_ADMIN')
        );
      } else {
        this.centro = data;
        this.cd.markForCheck();
      }
    });
  }

  refreshTutorsOfCourse() {
    if (this.param.id_curso_matricula) {
      // Get all tutors for filter/reporting
      const data = { id_curso_matricula: this.param.id_curso_matricula };
      this._tutorService.getAllTutorsOfCourse(data).subscribe(
        (result: any) => {
          // Handle both array directly or wrapped in data property based on service
          this.tutoresReport = Array.isArray(result)
            ? result
            : result.data || [];
          this.cd.markForCheck();
        },
        (error) => this.handleError()
      );

      // Get all students for reporting
      this._alumnoService.getAllActiveAlumnosOfCourse(data).subscribe(
        (result: any) => {
          if (result && result[0] && !result[0].code) {
            this.alumnosReport = result;
          }
          this.cd.markForCheck();
        },
        (error) => this.handleError()
      );
    }
  }

  refreshData() {
    if (this.param.id_curso_matricula && this.param.id_tutor) {
      this.getTutorPayments();
    }
  }

  getTutorPayments() {
    const data = {
      id_curso_matricula: this.param.id_curso_matricula,
      id_tutor: this.param.id_tutor
    };

    this._histoCuotasService.getTutorPayments(data).subscribe(
      (result: any) => {
        if (result && result[0]?.code === '404') {
          // No data found or empty
          this.pagos = [];
          // Keep basic tutor info if available even if empty payments to show header
          this.pagos = [
            {
              foto: '',
              dni: '',
              num_tutor: '',
              nombre: '',
              fecha_alta: '',
              codigo: '',
              id_histo_cuota_linea_alumno: -1 // Marker
            }
          ];

          this.dataSource.data = [];
          this.showNoDataAlert = true;
        } else if (result && result[0]?.code === '409') {
          this.showNoDataAlert = false;
          this.handleError();
        } else {
          this.showNoDataAlert = false;
          this.pagos = result.data;
          // Filter out the header info row for the table data if mixed, or use same array if structure allows
          // The original code used 'pagos' for both header info (pagos[0]) and list.
          // We will set dataSource to the payments list.
          // Assuming 'pagos' contains the list of payments.
          this.dataSource.data = this.pagos;
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;

          this.getTotalTutorPayments();
        }
        this.cd.markForCheck();
      },
      (error) => this.handleError()
    );
  }

  getTotalTutorPayments() {
    const data = {
      id_curso_matricula: this.param.id_curso_matricula,
      id_tutor: this.param.id_tutor
    };

    this._histoCuotasService.getTotalTutorPayments(data).subscribe(
      (result: any) => {
        if (result && result.data && result.data.length > 0) {
          this.total_pagos = result.data[0];
        } else {
          this.total_pagos = null;
        }
        this.cd.markForCheck();
      },
      (error) => this.handleError()
    );
  }

  getDependentChildren() {
    if (!this.param.id_tutor) return;

    const data = {
      id_curso_matricula: this.param.id_curso_matricula,
      id_tutor: this.param.id_tutor
    };

    this._alumnoClaseService.getDependentChildrenInCourse(data).subscribe(
      (result: any) => {
        this.alumnos = result.data;
        this.cd.markForCheck();
        // Open dialog here or let the template handle it via data target?
        // In angular material we open dialog programmatically usually.
        // I will add a method openChildrenDialog() in template.
      },
      (error) => this.handleError()
    );
  }

  // Actions

  openChildrenDialog(templateRef: any) {
    this.getDependentChildren();
    this.dialog.open(templateRef, { width: '600px' });
  }

  openInsertDialog(templateRef: any) {
    this.cantidadTemp = null;
    this.observacionesTemp = '';
    this.dialog.open(templateRef, { width: '500px' });
  }

  openObsDialog(templateRef: any, pago: any, index: number) {
    this.selectedIndex = index;
    this.observacionesTemp = pago.observaciones;
    this.dialog.open(templateRef, { width: '500px' });
  }

  openConfirmDeleteDialog(templateRef: any, pago: any, index: number) {
    this.selectedIndex = index;
    this.dialog.open(templateRef, { width: '400px' });
  }

  insertPaymentLine() {
    if (!this.cantidadTemp || this.cantidadTemp <= 0) return;

    // Validar que el pago no exceda la tarifa
    const tarifa = parseFloat(this.total_pagos?.cuota_a_pagar) || 0;
    const pagado = parseFloat(this.total_pagos?.qtt_pagada) || 0;
    const nuevoPago = Number(this.cantidadTemp) || 0;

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
        this.param.cantidad = this.cantidadTemp;
        this.param.observaciones = this.observacionesTemp;
        this.param.id_usr_trans = this.id_usr;

        // Mapping param structure to data object expected by service
        // The original service used 'this.param' which matches structure.

        const data = { ...this.param };
        // ensure IDs are set
        data.id_curso_matricula = this.cursoCtrl.value?.id_curso_matricula;
        data.id_tutor = this.tutorCtrl.value?.id_tutor;
        data.tipopago = 2;

        this._histoCuotasService.insertPayment(data).subscribe(
          (result: any) => {
            if (result && result.status === 'warning') {
              this.showMessage(
                'warning',
                this.translate.instant('AVISO'),
                this.translate.instant('NO_PAGOS_PENDIENTES_TUTOR')
              );
            } else {
              this.getTutorPayments();
              this.showMessage(
                'success',
                this.translate.instant('DATOS_GUARDADOS'),
                this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
              );
              this.dialog.closeAll();
            }
          },
          (error) => this.handleError()
        );
      }
    });
  }

  deletePaymentLine() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.selectedIndex < 0) return;

        const pago = this.pagos[this.selectedIndex];

        const data = {
          id_histo_cuota_linea_alumno: pago.id_histo_cuota_linea_alumno,
          id_usr_trans: this.id_usr
        };

        this._histoCuotasService.deletePayment(data).subscribe(
          (result: any) => {
            this.getTutorPayments();
            this.showMessage(
              'success',
              this.translate.instant('DATOS_GUARDADOS'),
              this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
            );
            this.dialog.closeAll();
          },
          (error) => this.handleError()
        );
      }
    });
  }

  printRecipt(pago: any) {
    if (!pago) return;

    const ticketData = {
      num_tutor: pago.num_tutor,
      nombre: pago.nombre,
      fecha_pago_hora: pago.fecha_pago_hora || pago.fecha_pago, // Fallback
      codigo_curso: pago.codigo,
      qtt_pagada: pago.qtt_pagada,
      qtt_tarifa: pago.qtt_tarifa || 0, // Adjust field name if needed
      nombre_centro: pago.nombre_centro || this.centro?.nombre_centro,
      nombre_centro2: pago.nombre_centro2 || '',
      direccion: pago.direccion || this.centro?.direccion,
      poblacion: pago.poblacion || this.centro?.poblacion,
      cod_post: pago.cod_post || this.centro?.cod_post,
      provincia: pago.provincia || this.centro?.provincia,
      tel: pago.tel || this.centro?.tel,
      fax: pago.fax || this.centro?.fax,
      email: pago.email || this.centro?.email
    };

    this._printService.printTicket(ticketData);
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
    // Si ya hay un diálogo abierto, no hacemos nada
    if (this.dialogRef) {
      return;
    }

    // Crear un retardo para que no se abra/cierre instantáneamente
    this.mouseOverTimeout = setTimeout(() => {
      const rect = (event.target as HTMLElement).getBoundingClientRect();

      // Calcular el espacio disponible hacia abajo y hacia arriba
      const windowHeight = window.innerHeight;
      const availableSpaceBelow = windowHeight - rect.bottom;
      const dialogHeight = 250; // Estimación del alto del diálogo

      // Verificar si hay suficiente espacio debajo para abrir el diálogo
      let position: { top?: string; bottom?: string; left: string } = {
        left: `${rect.right + 10}px`
      };

      if (availableSpaceBelow < dialogHeight) {
        // Si no hay suficiente espacio, abrir hacia arriba
        position.bottom = `${windowHeight - rect.top + 10}px`;
      } else {
        // Si hay espacio, abrir hacia abajo (por defecto)
        position.top = `${rect.bottom + 10}px`;
      }

      // Abrir el diálogo y guardar la referencia
      this.dialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona, nombre },
        position,
        hasBackdrop: false // Sin fondo oscuro
      });

      // Cerrar el diálogo si el mouse sale
      this.dialogRef.afterClosed().subscribe(() => {
        this.dialogRef = null; // Restablecer la referencia cuando se cierre
      });
    }, 300); // Retardo de 300ms para evitar que se abra/cierre rápidamente
  }

  closeImageDialog(): void {
    // Limpiar el retardo si el ratón sale antes de que se abra el diálogo
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }

    // Cerrar el diálogo si está abierto
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  getStatusColorClass(): string {
    if (!this.total_pagos || this.total_pagos?.qtt_pend_percent >= 100.0)
      return 'bg-warn-100 dark:bg-warn-900/20 text-warn-600 dark:text-warn-300 border-warn-600/10 dark:border-warn-500/30';
    if (this.total_pagos?.qtt_pend_percent > 0)
      return 'bg-accent-100 dark:bg-accent-900/20 text-accent-600 dark:text-accent-300 border-accent-600/10 dark:border-accent-500/30'; // Warning
    return 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-300 border-green-600/10 dark:border-green-500/30'; // Success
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
