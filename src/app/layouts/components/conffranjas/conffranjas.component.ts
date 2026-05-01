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
import { FranjaService } from 'src/app/services/api/franja.service';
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
import { CreateUpdateFranjaComponent } from './create-update-franja/create-update-franja.component';
import { MatSliderModule } from '@angular/material/slider';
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
import { SearchService } from 'src/app/services/other/search.service'; // Added import

@Component({
  selector: 'vex-conffranjas',
  standalone: true,
  templateUrl: './conffranjas.component.html',
  styleUrl: './conffranjas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [FranjaService],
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
    MatSliderModule,
    MatSlideToggleModule,
    CommonModule
  ]
})
export class ConffranjasComponent implements OnInit {
  // Added OnInit
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('FRANJAS')
  ];
  layoutCtrl = new UntypedFormControl('boxed');

  public franjas: any[] = [];
  public dataSource!: MatTableDataSource<any>;
  public searchCtrl = new UntypedFormControl();
  public columns = ['horario', 'horario_verano', 'activo', 'actions'];
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private _franjaService: FranjaService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    private searchService: SearchService // Injected SearchService
  ) {}

  ngOnInit(): void {
    this.getAllFranjas();

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getAllFranjas(): void {
    this._franjaService.getAllFranjas().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.franjas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.franjas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<any>(); // Modified
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value); // Modified
        this.cd.markForCheck();
      }
    });
  }

  activateDisactivateFranja(row: any, event: any, field: string): void {
    row[`${field}Bool`] = event.checked;
    row[field] = event.checked ? 1 : 0;
    this._franjaService
      .activateDisactivateFranja(row)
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

  activateDisactivateFranjaVeraniega(
    row: any,
    event: any,
    field: string
  ): void {
    row[`${field}Bool`] = event.checked;
    row[field] = event.checked ? 1 : 0;
    this._franjaService
      .activateDisactivateFranjaVeraniega(row)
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

  createFranja(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateFranjaComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((franja: any) => {
        if (franja) {
          this.getAllFranjas();
          this.subject$.next(this.franjas);
        }
      });
  }

  updateFranja(row: any): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateFranjaComponent, dialogConfig)
      .afterClosed()
      .subscribe((franja) => {
        if (franja) {
          this.getAllFranjas();
          this.subject$.next(this.franjas);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
