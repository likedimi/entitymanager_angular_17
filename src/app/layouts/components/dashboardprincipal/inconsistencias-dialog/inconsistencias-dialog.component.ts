import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GlobalMethodsService } from 'src/app/services/api/globalmethods.service';
import { TutorService } from 'src/app/services/api/tutor.service';
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { ProfesorService } from 'src/app/services/api/profesor.service';
import { TarifaService } from 'src/app/services/api/tarifa.service';
import { AsistenciaService } from 'src/app/services/api/asistencia.service';
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import { HorarioCursoService } from 'src/app/services/api/horario-curso.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import Swal from 'sweetalert2';

@Component({
  selector: 'vex-inconsistencias-dialog',
  templateUrl: './inconsistencias-dialog.component.html',
  styleUrls: ['./inconsistencias-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [
    GlobalMethodsService,
    TutorService,
    AlumnoService,
    ProfesorService,
    TarifaService,
    AsistenciaService,
    CursoMatriculaService,
    HorarioCursoService
  ],
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TranslateModule
  ]
})
export class InconsistenciasDialogComponent implements OnInit {
  // Datos para diferentes tipos de inconsistencias
  alumnosSinTutor: any[] = [];
  materiasSinProfesor: any[] = [];
  tarifasNoConfiguradas: any[] = [];
  alumnosSinMaterias: any[] = [];
  tutoresActivos: any[] = [];
  profesoresActivos: any[] = [];
  asistenciaPendiente: any[] = [];

  // Sorting state for each table
  sortState: { [key: string]: { column: string; direction: 'asc' | 'desc' } } =
    {};

  constructor(
    private dialogRef: MatDialogRef<InconsistenciasDialogComponent>,
    private globalMethodsService: GlobalMethodsService,
    private tutorService: TutorService,
    private alumnoService: AlumnoService,
    private profesorService: ProfesorService,
    private tarifaService: TarifaService,
    private asistenciaService: AsistenciaService,
    private cursoMatriculaService: CursoMatriculaService,
    private horarioCursoService: HorarioCursoService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    // Cargar todos los tipos de inconsistencias como en statusproject
    forkJoin({
      alumnosSinTutor: this.alumnoService
        .getActiveStudientsWithoutActiveTutor()
        .pipe(catchError(() => of(null))),
      materiasSinProfesor: this.horarioCursoService
        .getMateriasWithoutAssignedTeacher()
        .pipe(catchError(() => of(null))),
      tarifasNoConfiguradas: this.tarifaService
        .getAllNonConfiguredTarifas()
        .pipe(catchError(() => of(null))),
      alumnosSinMaterias: this.alumnoService
        .getActiveAlumnosWithoutAnySubject()
        .pipe(catchError(() => of(null))),
      tutoresActivos: this.tutorService
        .getAllActiveTutors()
        .pipe(catchError(() => of(null))),
      profesoresActivos: this.profesorService
        .getAllActiveTeachers()
        .pipe(catchError(() => of(null))),
      asistenciaPendiente: this.asistenciaService
        .getPendingAttendanceToReport()
        .pipe(catchError(() => of(null)))
    }).subscribe({
      next: (results: any) => {
        // Filtrar resultados con código de error
        this.alumnosSinTutor = this.filterData(results.alumnosSinTutor);
        this.materiasSinProfesor = this.filterData(results.materiasSinProfesor);
        this.tarifasNoConfiguradas = this.filterData(
          results.tarifasNoConfiguradas
        );
        this.alumnosSinMaterias = this.filterData(results.alumnosSinMaterias);
        this.tutoresActivos = this.filterData(results.tutoresActivos);
        this.profesoresActivos = this.filterData(results.profesoresActivos);
        this.asistenciaPendiente = this.filterData(results.asistenciaPendiente);
        this.cd.markForCheck();
      },
      error: () => {
        this.cd.markForCheck();
      }
    });
  }

  private filterData(data: any): any[] {
    const rawData = data?.data || data;
    if (Array.isArray(rawData) && rawData[0]?.code) {
      return [];
    }
    return Array.isArray(rawData) ? rawData : [];
  }

  getTotalInconsistencies(): number {
    return (
      this.filterData(this.alumnosSinTutor)?.length +
      this.filterData(this.materiasSinProfesor)?.length +
      this.filterData(this.tarifasNoConfiguradas)?.length +
      this.filterData(this.alumnosSinMaterias)?.length +
      this.filterData(this.asistenciaPendiente)?.length
    );
  }

  close(): void {
    this.dialogRef.close();
  }

  getIconForType(tipo: string): string {
    switch (tipo?.toLowerCase()) {
      case 'alumno':
        return 'school';
      case 'socio':
        return 'groups';
      case 'asegurado':
        return 'shield';
      case 'tutor':
        return 'family_restroom';
      default:
        return 'warning';
    }
  }

  getColorForType(tipo: string): string {
    switch (tipo?.toLowerCase()) {
      case 'alumno':
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/50';
      case 'socio':
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900/50';
      case 'asegurado':
        return 'text-purple-600 bg-purple-100 dark:bg-purple-900/50';
      case 'tutor':
        return 'text-green-600 bg-green-100 dark:bg-green-900/50';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/50';
    }
  }

  sortBy(tableKey: string, column: string, dataArray: any[]): void {
    if (!this.sortState[tableKey]) {
      this.sortState[tableKey] = { column: '', direction: 'asc' };
    }

    if (this.sortState[tableKey].column === column) {
      this.sortState[tableKey].direction =
        this.sortState[tableKey].direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortState[tableKey].column = column;
      this.sortState[tableKey].direction = 'asc';
    }

    const direction = this.sortState[tableKey].direction;

    dataArray.sort((a, b) => {
      let valueA = a[column];
      let valueB = b[column];

      // String comparison
      valueA = (valueA || '').toString().toLowerCase();
      valueB = (valueB || '').toString().toLowerCase();

      if (valueA < valueB) return direction === 'asc' ? -1 : 1;
      if (valueA > valueB) return direction === 'asc' ? 1 : -1;
      return 0;
    });

    this.cd.markForCheck();
  }

  getSortIcon(tableKey: string, column: string): string {
    if (!this.sortState[tableKey] || this.sortState[tableKey].column !== column)
      return '';
    return this.sortState[tableKey].direction === 'asc' ? '↑' : '↓';
  }

  archivarAsistencia(item: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('DESEA_CONTINUAR'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.asistenciaService.insertIgnoredAttendance(item).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('DATOS_GUARDADOS'),
              text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
              timer: 1200,
              showConfirmButton: false
            });
            // Remove the archived item from the list
            const index = this.asistenciaPendiente.findIndex((a) => a === item);
            if (index > -1) {
              this.asistenciaPendiente.splice(index, 1);
              this.cd.markForCheck();
            }
          },
          error: () => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant('ERROR_CONTACT_ADMIN')
            });
          }
        });
      }
    });
  }
}
