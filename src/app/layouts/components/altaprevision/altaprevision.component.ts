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
import { MatDialogConfig } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';

// Services
import { HistoPrevisionService } from 'src/app/services/api/histoprevision.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { SearchService } from 'src/app/services/other/search.service';
import { PermissionService } from 'src/app/services/other/permission.service';

// Selectors
import { AnyoSelectorComponent } from 'src/app/layouts/reusables/anyo-selector/anyo-selector.component';

// Dialogs
import { CreatePrevisionComponent } from './create-prevision/create-prevision.component';
import { PagarPrevisionComponent } from './pagar-prevision/pagar-prevision.component';
import { PagosPrevisionComponent } from './pagos-prevision/pagos-prevision.component';

@Component({
  selector: 'app-altaprevision',
  standalone: true,
  providers: [HistoPrevisionService, DateFormatterPipe],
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatSlideToggleModule,
    MatTabsModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    AnyoSelectorComponent,
    CurrencySymbolPipe
  ],
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './altaprevision.component.html',
  styleUrls: ['./altaprevision.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AltaPrevisionComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [];

  // Data Sources
  dataSourcePrevisionesIngreso!: MatTableDataSource<any>;
  dataSourcePrevisionesGasto!: MatTableDataSource<any>;
  @ViewChild('paginatorPrevisionesIngreso', { static: true })
  paginatorPrevisionesIngreso: MatPaginator;
  @ViewChild('sortPrevisionesIngreso', { static: true })
  sortPrevisionesIngreso: MatSort;
  @ViewChild('paginatorPrevisionesGasto', { static: true })
  paginatorPrevisionesGasto: MatPaginator;
  @ViewChild('sortPrevisionesGasto', { static: true })
  sortPrevisionesGasto: MatSort;
  @ViewChild(AnyoSelectorComponent)
  anyoSelectorComponent: AnyoSelectorComponent;

  // Data
  previsionesIngreso: any[] = [];
  previsionesGasto: any[] = [];
  selectedYear: any = null;

  // Anyo Selector properties
  anyoOptionToExecute: 'getyears' = 'getyears';
  anyoASeleccionar: number = new Date().getFullYear();

  // Search controls
  searchCtrlPrevisionesIngreso = new UntypedFormControl();
  searchCtrlPrevisionesGasto = new UntypedFormControl();

  // User Info & Permissions
  id_usr: number = 0;
  ir: boolean = false;
  iu: boolean = false;
  iw: boolean = false;
  id: boolean = false;
  txtDir: string = 'ltr';

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  constructor(
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private dialog: MatDialog,
    private _histoPrevisionService: HistoPrevisionService,
    private _indexedDBService: IndexedDBService,
    public _configService: ConfigService,
    protected dateFormatterPipe: DateFormatterPipe,
    private searchService: SearchService,
    public _permissionService: PermissionService
  ) {
    this.crumbs = [
      this.translate.instant('CONTABILIDAD'),
      this.translate.instant('ALTA_PREVISIONES')
    ];
  }

  ngOnInit(): void {
    // Initialize data sources
    this.dataSourcePrevisionesIngreso = new MatTableDataSource([]);
    this.dataSourcePrevisionesGasto = new MatTableDataSource([]);

    this.getUsrOtherInfo();
    this.getUsrPrivileges();

    // Subscribe to search control value changes for previsiones ingreso
    this.searchCtrlPrevisionesIngreso.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (this.dataSourcePrevisionesIngreso) {
          this.searchService.applyFilter(
            this.dataSourcePrevisionesIngreso,
            value
          );
        }
      });

    // Subscribe to search control value changes for previsiones gasto
    this.searchCtrlPrevisionesGasto.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (this.dataSourcePrevisionesGasto) {
          this.searchService.applyFilter(
            this.dataSourcePrevisionesGasto,
            value
          );
        }
      });
  }

  onAnyoSelected(anyo: any) {
    if (anyo) {
      this.selectedYear = anyo;
      this.getPrevisionesIngresoByYear();
      this.getPrevisionesGastoByYear();
    }
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getIR().subscribe((value) => (this.ir = value));
    this._indexedDBService.getIW().subscribe((value) => (this.iw = value));
    this._indexedDBService.getIU().subscribe((value) => (this.iu = value));
    this._indexedDBService.getID().subscribe((value) => (this.id = value));
  }

  getPrevisionesIngresoByYear() {
    if (!this.selectedYear) return;

    const anyo = {
      id_anyo: this.selectedYear.id_anyo,
      anyo: this.selectedYear.anyo,
      id_tipogasto: 2
    };

    this._histoPrevisionService.getPrevisiones(anyo).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.previsionesIngreso = result.data || [];
          this.dataSourcePrevisionesIngreso = new MatTableDataSource(
            this.previsionesIngreso
          );
          this.dataSourcePrevisionesIngreso.paginator =
            this.paginatorPrevisionesIngreso;
          this.dataSourcePrevisionesIngreso.sort = this.sortPrevisionesIngreso;
          this.dataSourcePrevisionesIngreso.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSourcePrevisionesIngreso,
            this.searchCtrlPrevisionesIngreso.value
          );
        } else {
          this.previsionesIngreso = [];
          this.dataSourcePrevisionesIngreso = new MatTableDataSource([]);
          this.dataSourcePrevisionesIngreso.paginator =
            this.paginatorPrevisionesIngreso;
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  getPrevisionesGastoByYear() {
    if (!this.selectedYear) return;

    const anyo = {
      id_anyo: this.selectedYear.id_anyo,
      anyo: this.selectedYear.anyo,
      id_tipogasto: 3
    };

    this._histoPrevisionService.getPrevisiones(anyo).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.previsionesGasto = result.data || [];
          this.dataSourcePrevisionesGasto = new MatTableDataSource(
            this.previsionesGasto
          );
          this.dataSourcePrevisionesGasto.paginator =
            this.paginatorPrevisionesGasto;
          this.dataSourcePrevisionesGasto.sort = this.sortPrevisionesGasto;
          this.dataSourcePrevisionesGasto.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSourcePrevisionesGasto,
            this.searchCtrlPrevisionesGasto.value
          );
        } else {
          this.previsionesGasto = [];
          this.dataSourcePrevisionesGasto = new MatTableDataSource([]);
          this.dataSourcePrevisionesGasto.paginator =
            this.paginatorPrevisionesGasto;
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  // Dialog Operations
  openCreateDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.width = '600px';
    dialogConfig.maxWidth = '95vw';

    this.dialog
      .open(CreatePrevisionComponent, dialogConfig)
      .afterClosed()
      .subscribe((result: any) => {
        if (result?.success) {
          this.getPrevisionesIngresoByYear();
          this.getPrevisionesGastoByYear();
        }
      });
  }

  openPagarDialog(prevision: any) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.width = '500px';
    dialogConfig.maxWidth = '95vw';
    dialogConfig.data = { prevision };

    this.dialog
      .open(PagarPrevisionComponent, dialogConfig)
      .afterClosed()
      .subscribe((result: any) => {
        if (result?.success) {
          this.getPrevisionesIngresoByYear();
          this.getPrevisionesGastoByYear();
        }
      });
  }

  openPagosDialog(prevision: any) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.width = '600px';
    dialogConfig.maxWidth = '95vw';
    dialogConfig.data = { prevision };

    this.dialog
      .open(PagosPrevisionComponent, dialogConfig)
      .afterClosed()
      .subscribe((result: any) => {
        if (result?.success || result?.deleted) {
          this.getPrevisionesIngresoByYear();
          this.getPrevisionesGastoByYear();
        }
      });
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

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
