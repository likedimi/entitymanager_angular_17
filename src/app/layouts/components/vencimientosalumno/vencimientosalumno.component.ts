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
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { VencimientoService } from 'src/app/services/api/vencimiento.service';
import { ReplaySubject } from 'rxjs';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule
} from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { CreateUpdateVencimientoAlumnoComponent } from './create-update-vencimientoalumno/create-update-vencimientoalumno.component';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CommonModule, DecimalPipe } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { MatIconModule } from '@angular/material/icon';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { PermissionService } from 'src/app/services/other/permission.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service';
import { VencimientoAlumno } from 'src/app/dbinterfaces/vencimientoalumno';

@Component({
  selector: 'vex-vencimientosalumno',
  standalone: true,
  templateUrl: './vencimientosalumno.component.html',
  styleUrl: './vencimientosalumno.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [VencimientoService],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    MatSliderModule,
    MatSlideToggleModule,
    CommonModule,
    DecimalPipe
  ]
})
export class VencimientosAlumnoComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public cva_only: boolean = false;
  public vencimientos: VencimientoAlumno[] = [];
  public dataSource!: MatTableDataSource<VencimientoAlumno>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'codigo_curso',
    'num_hijos',
    'qtt_vencimiento_socio',
    'qtt_vencimiento',
    'fecha_fin',
    'margen',
    'actions'
  ];

  // id_tipopersona = 2 para alumnos
  private id_tipopersona = 2;

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('ALUMNOS'),
    this.translate.instant('VENCIMIENTOS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<VencimientoAlumno[]> = new ReplaySubject<
    VencimientoAlumno[]
  >(1);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private _vencimientoService: VencimientoService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    private _indexedDBService: IndexedDBService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.getUsrOtherInfo();

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getUsrOtherInfo(): void {
    this._indexedDBService.getCvaOnly().subscribe((value) => {
      this.cva_only = value;
      this.getVencimientos();
    });
  }

  getVencimientos(): void {
    if (this.cva_only) {
      this.getFutureVencimientos();
    } else {
      this.getAllVencimientos();
    }
  }

  getFutureVencimientos(): void {
    this._vencimientoService
      .getFutureVencimientosByIdTipoPersona({
        id_tipopersona: this.id_tipopersona
      })
      .subscribe((result: any) => {
        if (result?.error) {
          this.vencimientos = [];
        } else {
          this.vencimientos = result.data;
        }

        this.dataSource = new MatTableDataSource(this.vencimientos);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<VencimientoAlumno>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  getAllVencimientos(): void {
    this._vencimientoService
      .getVencimientosByIdTipoPersona({ id_tipopersona: this.id_tipopersona })
      .subscribe((result: any) => {
        if (result?.error) {
          this.vencimientos = [];
        } else {
          this.vencimientos = result.data;
        }

        this.dataSource = new MatTableDataSource(this.vencimientos);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<VencimientoAlumno>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  createVencimiento(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateVencimientoAlumnoComponent, {
        ...dialogConfig,
        data: { mode: 'create', id_tipopersona: this.id_tipopersona }
      })
      .afterClosed()
      .subscribe((vencimiento: VencimientoAlumno) => {
        if (vencimiento) {
          this.getVencimientos();
          this.subject$.next(this.vencimientos);
        }
      });
  }

  updateVencimiento(row: VencimientoAlumno): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      ...row,
      mode: 'update',
      id_tipopersona: this.id_tipopersona
    };

    this.dialog
      .open(CreateUpdateVencimientoAlumnoComponent, dialogConfig)
      .afterClosed()
      .subscribe((vencimiento) => {
        if (vencimiento) {
          this.getVencimientos();
          this.subject$.next(this.vencimientos);
        }
      });
  }

  deleteVencimiento(row: VencimientoAlumno): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._vencimientoService
          .deleteVencimiento({ id_vencimiento: row.id_vencimiento })
          .subscribe((res: any) => {
            if (res?.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              return;
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant('DATOS_GUARDADOS'),
              text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
              showConfirmButton: false,
              timer: 1200
            });
            this.getVencimientos();
          });
      }
    });
  }

  setCvaOnly(status: any): void {
    this.cva_only = status.checked;
    this._indexedDBService.setCvaOnly(status.checked);
    this.getVencimientos();
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
