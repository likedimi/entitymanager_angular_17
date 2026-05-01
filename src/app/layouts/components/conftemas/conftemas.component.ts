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
import { TemaService } from 'src/app/services/api/tema.service';
import { Tema } from 'src/app/dbinterfaces/tema';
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
import { CreateUpdateTemaComponent } from './create-update-tema/create-update-tema.component';
import { CopyTemasComponent } from './copy-temas/copy-temas.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { PermissionService } from 'src/app/services/other/permission.service';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { SearchService } from 'src/app/services/other/search.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

@Component({
  selector: 'app-conftemas',
  templateUrl: './conftemas.component.html',
  styleUrls: ['./conftemas.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  standalone: true,
  providers: [TemaService],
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
export class ConftemasComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public ct_only: boolean;
  public temas: Tema[] = [];
  public dataSource!: MatTableDataSource<Tema>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'codigo_curso',
    'codigo_eval',
    'codigo_nivel',
    'codigo_clase',
    'codigo_materia',
    'codigo',
    'peso',
    'conversion',
    'activo',
    'actions'
  ];
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('TEMAS')
  ];
  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  constructor(
    private _temaService: TemaService,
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
    this._indexedDBService.getCtOnly().subscribe((value) => {
      this.ct_only = value;
      this.getTemas();
    });
  }

  getTemas(): void {
    if (this.ct_only) this.getFutureTemas();
    else this.getAllTemas();
  }

  getFutureTemas(): void {
    this._temaService.getFutureTemas().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.temas = requestResponse.data || [];
        this.dataSource = new MatTableDataSource(this.temas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<Tema>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      }
    });
  }

  getAllTemas(): void {
    this._temaService.getAllTemas().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.temas = requestResponse.data || [];
        this.dataSource = new MatTableDataSource(this.temas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<Tema>(); // Modified
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value); // Modified
        this.cd.markForCheck();
      }
    });
  }

  createTema(): void {
    const config = new MatDialogConfig();
    config.autoFocus = false;
    config.data = { mode: 'create' };

    this.screenSizeConfig(config, 'create');

    this.dialog
      .open(CreateUpdateTemaComponent, config)
      .afterClosed()
      .subscribe((tema) => {
        if (tema) {
          this.getTemas();
          this.subject$.next(this.temas);
        }
      });
  }

  updateTema(row: Tema): void {
    const config = new MatDialogConfig();
    config.autoFocus = false;
    config.restoreFocus = false;
    config.data = { ...row, mode: 'update' };

    this.screenSizeConfig(config, 'update');

    this.dialog
      .open(CreateUpdateTemaComponent, config)
      .afterClosed()
      .subscribe((tema) => {
        if (tema) {
          this.getTemas();
          this.subject$.next(this.temas);
        }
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

  setCtOnly(status: any) {
    this.ct_only = status.checked;
    this._indexedDBService.setCtOnly(status.checked);
    this.getTemas();
  }

  toggleTemaActivo(row: Tema, event: any): void {
    row.activo = event.checked ? 1 : 0;
    this._temaService
      .activateDisactivateTema(row)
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

  openCopyTemasDialog(): void {
    const config = new MatDialogConfig();
    config.autoFocus = false;

    this.screenSizeConfig(config, 'copy');

    this.dialog
      .open(CopyTemasComponent, config)
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.getTemas();
          this.subject$.next(this.temas);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
