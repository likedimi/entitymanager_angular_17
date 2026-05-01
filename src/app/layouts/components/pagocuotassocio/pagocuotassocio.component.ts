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
import {
  FormBuilder,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfigService } from 'src/app/services/other/config.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { AnyoSelectorComponent } from '../../reusables/anyo-selector/anyo-selector.component';
import { SocioSelectorComponent } from '../../reusables/socio-selector/socio-selector.component';
import { HistoCuotasLineaSocioService } from 'src/app/services/api/histocuotaslineasocio.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { PrintService } from 'src/app/services/other/print.service';
import Swal from 'sweetalert2';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MassivePaymentDialogComponent } from '../../dialogs/massive-payment-dialog/massive-payment-dialog.component';
import { InsertPaymentDialogComponent } from '../../dialogs/insert-payment-dialog/insert-payment-dialog.component';
import { ImageDialogComponent } from '../../dialogs/image/image.component';

@Component({
  selector: 'vex-pagocuotassocio',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatDialogModule,
    MatButtonToggleModule,
    MatMenuModule,
    MatCheckboxModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    AnyoSelectorComponent,
    SocioSelectorComponent,
    FontAwesomeModule
  ],
  providers: [HistoCuotasLineaSocioService, CentroService, PrintService],
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './pagocuotassocio.component.html',
  styleUrls: ['./pagocuotassocio.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PagocuotassocioComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [
    this.translate.instant('GESTION_CUOTAS'),
    this.translate.instant('SOCIOS')
  ];

  dialogRef: any = null;
  mouseOverTimeout: any = null;

  form = this.fb.group({
    anyo: [null, Validators.required],
    socio: [null, Validators.required]
  });

  dataSource!: MatTableDataSource<any>;
  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;

  pagos: any[] = [];
  total_pagos: any = null;
  id_usr: number = 0;
  is_usr: boolean = false;
  centro: any;
  observacionesTemp: string = '';

  displayedColumns: string[] = [
    'mensualidad',
    'pagado',
    'fecha_pago',
    'metodo',
    'acciones'
  ];

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _histoCuotasLineaSocioService: HistoCuotasLineaSocioService,
    private _centroService: CentroService,
    private _printService: PrintService,
    private _configService: ConfigService,
    private _indexedDBService: IndexedDBService,
    public _permissionService: PermissionService,
    private dialog: MatDialog
  ) {
    this.dataSource = new MatTableDataSource([]);
  }

  ngOnInit() {
    this._indexedDBService.getUsrId().subscribe((id) => (this.id_usr = id));
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((isUsr) => (this.is_usr = isUsr));

    this.getCentroData();

    // Initially disable socio control
    this.form.get('socio')?.disable({ emitEvent: false });

    // Listen to Año changes
    this.form
      .get('anyo')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((anyo) => {
        if (anyo) {
          this.form.get('socio')?.enable({ emitEvent: false });
        } else {
          this.form.get('socio')?.reset(null, { emitEvent: false });
          this.form.get('socio')?.disable({ emitEvent: false });

          // Clear dependent data
          this.pagos = [];
          this.total_pagos = null;
          this.dataSource.data = [];
        }
        this.cd.markForCheck();
      });

    // Listen to Socio changes
    this.form
      .get('socio')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (value) {
          this.getPayments();
          this.getTotalPayments();
        } else {
          this.pagos = [];
          this.total_pagos = null;
          this.dataSource.data = [];
        }
        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  getPayments() {
    const socio: any = this.form.get('socio')?.value;
    const anyo: any = this.form.get('anyo')?.value;

    if (!socio || !anyo) return;

    this._histoCuotasLineaSocioService
      .getSocioPayments({
        id_socio: socio.id_socio,
        anyo: anyo.anyo
      })
      .subscribe((res: any) => {
        if (!res.error) {
          this.pagos = res.data;
          this.dataSource.data = this.pagos;
          this.getTotalPayments();
          this.cd.markForCheck();
        }
      });
  }

  getTotalPayments() {
    const socio: any = this.form.get('socio')?.value;
    const anyo: any = this.form.get('anyo')?.value;

    if (!socio || !anyo) return;

    this._histoCuotasLineaSocioService
      .getTotalSocioPayments({
        id_socio: socio.id_socio,
        anyo: anyo.anyo
      })
      .subscribe((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          this.total_pagos = res.data[0]; // Acceder al primer elemento del array
          this.cd.markForCheck();
        }
      });
  }

  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : 'assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = 'assets/img/avatars/profile_alt.png';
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

  deletePayment(row: any) {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('DESEA_CONTINUAR'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._histoCuotasLineaSocioService
          .deletePayment({
            id_histo_cuota_linea_socio: row.id_histo_cuota_linea_socio
          })
          .subscribe((res: any) => {
            if (!res.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('EXITO'),
                timer: 1500,
                showConfirmButton: false
              });
              this.getPayments();
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: res.message
              });
            }
          });
      }
    });
  }

  openNotes(templateRef: any, row: any) {
    this.observacionesTemp = row.observaciones;
    this.dialog.open(templateRef, { width: '500px' });
  }

  getCentroData() {
    this._centroService.getCentroData().subscribe((res: any) => {
      if (res && res.length > 0) {
        this.centro = res[0];
        this.cd.markForCheck();
      }
    });
  }

  printReceipt(pago: any) {
    let ticketData: any;

    // Si pago es -1, es un recibo general (todos los pagos)
    if (pago === -1) {
      // Recibo general: múltiples mensualidades
      // Calcular periodo y total
      const mesesPagados = this.pagos.filter((p) => p.qtt_pagada > 0);

      if (mesesPagados.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('AVISO'),
          text: this.translate.instant('NO_PAGOS_REALIZADOS')
        });
        return;
      }

      // Obtener primer y último mes pagado y traducirlos
      const primerMes = this.translate.instant(
        mesesPagados[0].mes_string.toUpperCase()
      );
      const ultimoMes = this.translate.instant(
        mesesPagados[mesesPagados.length - 1].mes_string.toUpperCase()
      );
      const periodo =
        primerMes === ultimoMes ? primerMes : `${primerMes} a ${ultimoMes}`;

      // Calcular total pagado
      const totalPagado = mesesPagados.reduce(
        (sum, p) => sum + parseFloat(p.qtt_pagada || 0),
        0
      );

      // Obtener última fecha de pago
      const ultimaFecha = mesesPagados[mesesPagados.length - 1].fecha_pago_hora;

      ticketData = {
        tipo: 'socio_multiple', // Identificador para recibo general
        num_socio: this.pagos[0].num_socio,
        nombre: this.pagos[0].nombre,
        anyo: this.pagos[0].anyo,
        periodo: periodo,
        qtt_pagada_multiple: totalPagado.toFixed(2),
        fecha_pago_hora: ultimaFecha,
        meses_pagados: mesesPagados.length,
        nombre_centro:
          this.pagos[0].nombre_centro || this.centro?.nombre_centro,
        nombre_centro2: this.pagos[0].nombre_centro2 || '',
        direccion: this.pagos[0].direccion || this.centro?.direccion,
        poblacion: this.pagos[0].poblacion || this.centro?.poblacion,
        cod_post: this.pagos[0].cod_post || this.centro?.cod_post,
        provincia: this.pagos[0].provincia || this.centro?.provincia,
        tel: this.pagos[0].tel || this.centro?.tel,
        fax: this.pagos[0].fax || this.centro?.fax,
        email: this.pagos[0].email || this.centro?.email
      };
    } else {
      // Preparar datos del ticket individual
      ticketData = {
        tipo: 'socio', // Identificador para saber qué plantilla usar
        num_socio: pago.num_socio,
        nombre: pago.nombre,
        anyo: pago.anyo,
        mes_string: this.translate.instant(pago.mes_string.toUpperCase()),
        qtt_pagada: pago.qtt_pagada,
        qtt_tarifa: this.total_pagos?.cuota_a_pagar || 0,
        fecha_pago_hora: pago.fecha_pago_hora,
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
    }

    this._printService.printTicket(ticketData);
  }

  pay(row: any) {
    const dialogRef = this.dialog.open(InsertPaymentDialogComponent, {
      width: '400px',
      data: {
        cantidad: row.qtt_pendiente || 0,
        observaciones: ''
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Validar que el pago no exceda la tarifa
        const tarifa = parseFloat(this.total_pagos?.cuota_a_pagar) || 0;
        const pagado = parseFloat(this.total_pagos?.qtt_pagada) || 0;
        const nuevoPago = Number(result.cantidad) || 0;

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

        const socio: any = this.form.get('socio')?.value;
        const anyo: any = this.form.get('anyo')?.value;

        const payload = {
          id_histo_cuota_linea_socio: row.id_histo_cuota_linea_socio,
          cantidad: result.cantidad,
          observaciones: result.observaciones,
          tipopago: result.tipopago,
          id_socio: socio?.id_socio,
          anyo: anyo.anyo
        };

        this._histoCuotasLineaSocioService
          .updatePayment(payload)
          .subscribe((res: any) => {
            if (!res.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('EXITO'),
                timer: 1500,
                showConfirmButton: false
              });
              this.getPayments();
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: res.message
              });
            }
          });
      }
    });
  }

  openMassivePayment() {
    const dialogRef = this.dialog.open(MassivePaymentDialogComponent, {
      width: '600px',
      data: {
        pagos: this.pagos,
        pagos_massive: [{ qtt_pagar: 0 }] // Placeholder for default values
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Calcular el total de pagos seleccionados
        let totalNuevoPago = 0;
        this.pagos.forEach((p, i) => {
          const isSelected = result['mes' + i];
          const isPaid = p.qtt_pagada > 0;
          if (isSelected && !isPaid) {
            totalNuevoPago += Number(result.cantidad) || 0;
          }
        });

        // Validar que el pago total no exceda la tarifa
        const tarifa = parseFloat(this.total_pagos?.cuota_a_pagar) || 0;
        const pagado = parseFloat(this.total_pagos?.qtt_pagada) || 0;

        if (pagado + totalNuevoPago > tarifa) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('PAGO_EXCEDE_TARIFA'),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        // Construct payload for massive payment according to backend expectations
        const payload: any[] = [];

        this.pagos.forEach((p, i) => {
          // Solo incluir los meses seleccionados que no están pagados
          const isSelected = result['mes' + i];
          const isPaid = p.qtt_pagada > 0;

          payload.push({
            id_histo_cuota_linea_socio: p.id_histo_cuota_linea_socio,
            qtt_pagar: result.cantidad,
            obs_insert: result.observaciones,
            tipopago: result.tipopago,
            id_usr_trans: this.id_usr,
            to_update: isSelected && !isPaid ? 1 : 0
          });
        });

        this._histoCuotasLineaSocioService
          .updateMassivePayment(payload)
          .subscribe((res: any) => {
            if (!res.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('EXITO'),
                timer: 1500,
                showConfirmButton: false
              });
              this.getPayments();
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: res.message
              });
            }
          });
      }
    });
  }

  get showPartnerCard() {
    return this.pagos && this.pagos.length > 0;
  }

  // Helper for ngClass in cards
  getStatusClass(percent: number) {
    if (percent >= 100) return 'bg-red-100 text-red-800';
    if (percent > 0) return 'bg-orange-100 text-orange-800';
    return 'bg-green-100 text-green-800';
  }
}
