import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
  ViewChild
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { TipoConceptoGastoService } from 'src/app/services/api/tipoconceptogasto.service';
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
import { CreateUpdateTipoConceptoGastoComponent } from './create-update-tipoconceptogasto/create-update-tipoconceptogasto.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { MatIconModule } from '@angular/material/icon';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { RouterLink } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { PermissionService } from 'src/app/services/other/permission.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service';

@Component({
  selector: 'vex-conftipoconceptogasto',
  standalone: true,
  templateUrl: './conftipoconceptogasto.component.html',
  styleUrl: './conftipoconceptogasto.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [TipoConceptoGastoService],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    RouterLink,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    NgIf,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgFor,
    NgClass,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    MatSlideToggleModule,
    CommonModule
  ]
})
export class ConftipoconceptogastoComponent implements OnInit {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('INGRESOS_GASTOS'),
    this.translate.instant('CONCEPTOS')
  ];
  layoutCtrl = new UntypedFormControl('boxed');

  public tiposConceptoGasto: any[] = [];
  public dataSource!: MatTableDataSource<any>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'codigo',
    'concepto',
    'incluir_en_histogasto',
    'incluir_en_prevision',
    'activo',
    'actions'
  ];
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private _tipoConceptoGastoService: TipoConceptoGastoService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.getAllTiposConceptoGasto();

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getAllTiposConceptoGasto(): void {
    this._tipoConceptoGastoService
      .getAllTCG()
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.tiposConceptoGasto = requestResponse?.data || [];
          this.dataSource = new MatTableDataSource(this.tiposConceptoGasto);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );
          this.cd.markForCheck();
        }
      });
  }

  activateDisactivateTCG(row: any, event: any): void {
    row.activoBool = event.checked;
    row.activo = event.checked ? 1 : 0;
    this._tipoConceptoGastoService
      .activateDisactivateTCG(row)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  createTipoConceptoGasto(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateTipoConceptoGastoComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((tipoConceptoGasto: any) => {
        if (tipoConceptoGasto) {
          this.getAllTiposConceptoGasto();
          this.subject$.next(this.tiposConceptoGasto);
        }
      });
  }

  updateTipoConceptoGasto(row: any): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateTipoConceptoGastoComponent, dialogConfig)
      .afterClosed()
      .subscribe((tipoConceptoGasto) => {
        if (tipoConceptoGasto) {
          this.getAllTiposConceptoGasto();
          this.subject$.next(this.tiposConceptoGasto);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
