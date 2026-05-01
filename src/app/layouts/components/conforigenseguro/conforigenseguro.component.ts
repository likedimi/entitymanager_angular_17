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
import { OrigenSeguroService } from 'src/app/services/api/origenseguro.service';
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
import { CreateUpdateOrigenSeguroComponent } from './create-update-origenseguro/create-update-origenseguro.component';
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service';
import { OrigenSeguro } from 'src/app/dbinterfaces/origenseguro';

@Component({
  selector: 'vex-conforigenseguro',
  standalone: true,
  templateUrl: './conforigenseguro.component.html',
  styleUrl: './conforigenseguro.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [OrigenSeguroService],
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
    MatSlideToggleModule,
    CommonModule,
    DecimalPipe
  ]
})
export class ConfOrigenSeguroComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public origenesSeguro: OrigenSeguro[] = [];
  public dataSource!: MatTableDataSource<OrigenSeguro>;
  public searchCtrl = new UntypedFormControl();
  public columns = ['codigo', 'descripcion', 'comision', 'actions'];

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('SEGUROS'),
    this.translate.instant('ORIGENES')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<OrigenSeguro[]> = new ReplaySubject<OrigenSeguro[]>(
    1
  );
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private _origenSeguroService: OrigenSeguroService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.getAllOrigenesSeguro();

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getAllOrigenesSeguro(): void {
    this._origenSeguroService.getAllOrigenSeguro().subscribe((result: any) => {
      if (result?.error) {
        this.origenesSeguro = [];
      } else {
        this.origenesSeguro = result?.data || result || [];
      }

      this.dataSource = new MatTableDataSource(this.origenesSeguro);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.dataSource.filterPredicate =
        this.searchService.createFilterPredicate<OrigenSeguro>();
      this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
      this.cd.markForCheck();
    });
  }

  createOrigenSeguro(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateOrigenSeguroComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((origenSeguro: OrigenSeguro) => {
        if (origenSeguro) {
          this.getAllOrigenesSeguro();
          this.subject$.next(this.origenesSeguro);
        }
      });
  }

  updateOrigenSeguro(row: OrigenSeguro): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateOrigenSeguroComponent, dialogConfig)
      .afterClosed()
      .subscribe((origenSeguro) => {
        if (origenSeguro) {
          this.getAllOrigenesSeguro();
          this.subject$.next(this.origenesSeguro);
        }
      });
  }

  isEntidadPropia(row: OrigenSeguro): boolean {
    return (row?.codigo || '').toLowerCase() === 'entidad_propia';
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
