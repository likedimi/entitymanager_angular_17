import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule
} from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ReplaySubject } from 'rxjs';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MateriaService } from 'src/app/services/api/materia.service';
import { Materia } from 'src/app/dbinterfaces/materia';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { CreateUpdateMateriaComponent } from './create-update-materia/create-update-materia.component';
import { CopyMateriasComponent } from './copy-materias/copy-materias.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { PermissionService } from 'src/app/services/other/permission.service';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { SearchService } from 'src/app/services/other/search.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

@Component({
  selector: 'app-confmaterias',
  templateUrl: './confmaterias.component.html',
  styleUrls: ['./confmaterias.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  standalone: true,
  providers: [MateriaService],
  imports: [
    ReactiveFormsModule,
    FormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatDialogModule,
    TranslateModule,
    MatButtonToggleModule,
    RouterLink,
    VexBreadcrumbsComponent,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    NgIf,
    NgFor,
    NgClass
  ]
})
export class ConfmateriasComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public cm_only: boolean;
  public materias: Materia[] = [];
  public dataSource!: MatTableDataSource<Materia>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'codigo_curso',
    'codigo_eval',
    'codigo_nivel',
    'codigo_clase',
    'codigo',
    'peso',
    'actitud',
    'nota_minima',
    'activo',
    'actions'
  ];
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('MATERIAS')
  ];
  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  constructor(
    private _materiaService: MateriaService,
    public _permissionService: PermissionService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    private searchService: SearchService,
    private _indexedDBService: IndexedDBService
  ) {}

  ngOnInit(): void {
    this.getUsrOtherInfo();
    this.searchCtrl.valueChanges.subscribe((value) =>
      this.searchService.applyFilter(this.dataSource, value)
    );
  }

  getUsrOtherInfo() {
    this._indexedDBService.getCmOnly().subscribe((value) => {
      this.cm_only = value;
      this.getMaterias();
    });
  }

  getMaterias(): void {
    if (this.cm_only) this.getFutureMaterias();
    else this.getAllMaterias();
  }

  getFutureMaterias(): void {
    this._materiaService
      .getFutureMaterias()
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.materias = requestResponse.data || [];
          this.dataSource = new MatTableDataSource(this.materias);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<Materia>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );
          this.cd.markForCheck();
        }
      });
  }

  getAllMaterias(): void {
    this._materiaService.getAllMaterias().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.materias = requestResponse.data || [];
        this.dataSource = new MatTableDataSource(this.materias);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<Materia>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      }
    });
  }

  createMateria(): void {
    const config = new MatDialogConfig();
    config.autoFocus = false;
    config.data = { mode: 'create' };

    this.screenSizeConfig(config, 'create');

    this.dialog
      .open(CreateUpdateMateriaComponent, config)
      .afterClosed()
      .subscribe((materia) => {
        if (materia) {
          this.getMaterias();
          this.subject$.next(this.materias);
        }
      });
  }

  updateMateria(row: Materia): void {
    const config = new MatDialogConfig();
    config.autoFocus = false;
    config.restoreFocus = false;
    config.data = { ...row, mode: 'update' };

    this.screenSizeConfig(config, 'update');

    this.dialog
      .open(CreateUpdateMateriaComponent, config)
      .afterClosed()
      .subscribe((materia) => {
        if (materia) {
          this.getMaterias();
          this.subject$.next(this.materias);
        }
      });
  }

  copyMaterias(): void {
    const config = new MatDialogConfig();
    config.autoFocus = false;

    this.screenSizeConfig(config, 'copy');

    this.dialog
      .open(CopyMateriasComponent, config)
      .afterClosed()
      .subscribe(() => {
        this.getMaterias();
        this.subject$.next(this.materias);
      });
  }

  screenSizeConfig(config: MatDialogConfig, dialog: string) {
    const isSmallScreen = window.innerWidth < 768;

    switch (dialog) {
      case 'create':
      case 'update':
        if (isSmallScreen) {
          config.maxWidth = '100vw';
          config.maxHeight = '100vh';
          config.width = 'calc(100vw - 1rem)';
        } else {
          config.maxWidth = '100vw';
          config.maxHeight = '60vh';
          config.width = 'calc(60vw - 4rem)';
        }
        break;
      case 'copy':
        if (isSmallScreen) {
          config.maxWidth = '100vw';
          config.maxHeight = '100vh';
          config.width = 'calc(100vw - 1rem)';
        } else {
          config.maxWidth = '30vw';
          config.maxHeight = '80vh';
          config.width = 'calc(80vw - 4rem)';
        }
        break;
    }
  }

  setCmOnly(status: any) {
    this.cm_only = status.checked;
    this._indexedDBService.setCmOnly(status.checked);
    this.getMaterias();
  }

  toggleMateriaActiva(row: Materia, event: any): void {
    row.activo = event.checked ? 1 : 0;
    this._materiaService
      .activateDisactivateMateria(row)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
