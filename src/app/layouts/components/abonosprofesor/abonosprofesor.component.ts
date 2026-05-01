import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  Input,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule
} from '@angular/material/dialog';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProfesorSelectorComponent } from 'src/app/layouts/reusables/profesor-selector/profesor-selector-component';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { ProfesorPagoDialogComponent } from 'src/app/layouts/dialogs/abonocuota-profesor/abonocuota-profesor.component';
import { Profesor } from 'src/app/dbinterfaces/profesor';
import { MatDividerModule } from '@angular/material/divider';
import { AbonoProfesorService } from 'src/app/services/api/abonosprofesor.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { CommonModule } from '@angular/common';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faHandHoldingDollar } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from 'src/app/services/other/search.service';
import { CurrencyService } from 'src/app/services/other/currency.service';

@Component({
  selector: 'vex-abonosprofesor',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './abonosprofesor.component.html',
  styleUrl: './abonosprofesor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AbonoProfesorService, CursoMatriculaService],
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
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    VexBreadcrumbsComponent,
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
    ProfesorSelectorComponent,
    CursoSelectorComponent,
    MatDividerModule,
    CommonModule,
    FontAwesomeModule
  ]
})
export class AbonosprofesorComponent implements OnInit, OnDestroy {
  private id_profesor: number;
  private langChangeSub: Subscription;
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [
    this.translate.instant('GESTION_PERSONAS'),
    this.translate.instant('PROFESORES'),
    this.translate.instant('ABONOS')
  ];
  @Input() columns: TableColumn<any>[] = [];
  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;
  @ViewChild(ProfesorSelectorComponent)
  ProfesorSelectorComponentor: ProfesorSelectorComponent;
  @ViewChild(CursoSelectorComponent)
  CursoSelectorComponentor: CursoSelectorComponent;

  faHandHoldingDollar = faHandHoldingDollar;

  dataSource!: MatTableDataSource<any>;

  pageSize = 25;
  pageSizeOptions: number[] = [10, 25, 50, 75];
  searchCtrl = new UntypedFormControl();
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  // Form definition
  form = this.fb.group({
    curso: [null as any, Validators.required],
    profesor: [null as any, Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    public translate: TranslateService,
    private _abonoProfesorService: AbonoProfesorService,
    private cd: ChangeDetectorRef,
    public _permissionService: PermissionService,
    private _cursoMatriculaService: CursoMatriculaService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private searchService: SearchService,
    private _currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource([]);

    this.setColumns();

    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.setColumns();
    });

    this._cursoMatriculaService
      .getCurrentCursoMatricula()
      .subscribe((requestResponse: any) => {
        const cur = requestResponse?.data[0]?.id_curso_matricula;
        if (cur) {
          this.form.patchValue({ curso: cur }, { emitEvent: false });
        }
      });

    this.route.params.subscribe((params) => {
      this.id_profesor = params['id_profesor'];
      this.form.patchValue(
        { profesor: this.id_profesor },
        { emitEvent: false }
      );
    });

    this.form
      .get('curso')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.getData());

    this.form
      .get('profesor')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.getData());

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
    if (this.dialog) this.dialog.closeAll();
  }

  get visibleColumns() {
    return this.columns
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  setColumns() {
    this.columns = [
      {
        label: this.translate.instant('MENSUALIDAD'),
        property: 'mes_abono_string',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('ABONADO') + ' (' + this._currencyService.symbol + ')',
        property: 'qtt_abono',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('FECHA_ABONO'),
        property: 'fecha_abono',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('ACCIONES'),
        property: 'acciones',
        type: 'button',
        visible: true
      }
    ];
  }

  getData() {
    const curso: any = this.form.get('curso')?.value;
    const profesor: any = this.form.get('profesor')?.value;

    if (curso && curso.id_curso_matricula && profesor && profesor.id_profesor) {
      let jsonData = {
        id_curso_matricula: curso.id_curso_matricula,
        id_profesor: profesor.id_profesor
      };

      this._abonoProfesorService
        .getTeacherPayments(jsonData)
        .subscribe((requestResponse) => {
          if (!requestResponse.error) {
            this.dataSource = new MatTableDataSource(
              requestResponse?.data || []
            );
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
            this.dataSource.filterPredicate =
              this.searchService.createFilterPredicate<any>();
            this.searchService.applyFilter(
              this.dataSource,
              this.searchCtrl.value
            ); // Modified
            this.cd.markForCheck();
          } else {
            this.dataSource = new MatTableDataSource([]);
            this.cd.markForCheck();
          }
        });
    }
  }

  makeTeacherPayment() {
    const profesor = this.form.get('profesor')!.value;
    if (!profesor) {
      return;
    }

    const dialogRef = this.dialog.open(ProfesorPagoDialogComponent, {
      data: {
        profesor: profesor,
        curso: this.form.get('curso')?.value,
        operation: 'insert'
      },
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe((pagodata) => {
      if (pagodata) {
        const jsonData = {
          id_curso_matricula: this.form.get('curso')?.value.id_curso_matricula,
          id_profesor: this.id_profesor,
          mes_abono: pagodata.mes,
          qtt_abono: pagodata.importe
        };
        this._abonoProfesorService
          .insertPayment(jsonData)
          .subscribe((requestResponse: any) => {
            if (requestResponse?.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                confirmButtonText: this.translate.instant('ACEPTAR'),
                showConfirmButton: true,
                showCancelButton: false
              });
              return;
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant(requestResponse?.title),
              text: this.translate.instant(requestResponse?.message),
              showConfirmButton: false,
              showCancelButton: false,
              timer: 1200
            }).then(() => {
              this.getData();
              return;
            });
          });
      }
    });
  }

  updateTeacherPayment(index: number): void {
    const profesor = this.form.get('profesor')!.value;
    if (!profesor) {
      return;
    }

    const dialogRef = this.dialog.open(ProfesorPagoDialogComponent, {
      data: {
        profesor: profesor,
        curso: this.form.get('curso')?.value,
        operation: 'update',
        mes_abono_string: this.dataSource.data[index]?.mes_abono_string
      },
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe((pagodata) => {
      if (pagodata) {
        this.dataSource.data[index].qtt_abono = pagodata.importe;

        this._abonoProfesorService
          .updatePayment(this.dataSource.data[index])
          .subscribe((requestResponse: any) => {
            if (requestResponse?.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                confirmButtonText: this.translate.instant('ACEPTAR'),
                showConfirmButton: true,
                showCancelButton: false
              });
              return;
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant(requestResponse?.title),
              text: this.translate.instant(requestResponse?.message),
              showConfirmButton: false,
              showCancelButton: false,
              timer: 1200
            }).then(() => {
              this.getData();
              return;
            });
          });
      }
    });
  }

  deletePayment(index: number): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._abonoProfesorService
          .deletePayment(this.dataSource.data[index])
          .subscribe((requestResponse: any) => {
            if (requestResponse?.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                confirmButtonText: this.translate.instant('ACEPTAR'),
                showConfirmButton: true,
                showCancelButton: false
              });
              return;
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant(requestResponse?.title),
              text: this.translate.instant(requestResponse?.message),
              showConfirmButton: false,
              showCancelButton: false,
              timer: 1200
            }).then(() => {
              this.getData();
              return;
            });
          });
      }
    });
  }

  // Toggles column visibility in the table
  toggleColumnVisibility(column: TableColumn<Profesor>, event: Event) {
    event.stopPropagation();
    event.stopImmediatePropagation();
    column.visible = !column.visible;
  }

  trackByProperty<T>(index: number, column: TableColumn<T>) {
    return column.property;
  }
}
