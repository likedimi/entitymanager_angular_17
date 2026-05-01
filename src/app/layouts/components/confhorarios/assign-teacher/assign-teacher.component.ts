import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GlobalConfig, Observable } from 'rxjs';
import Swal from 'sweetalert2';

import { HorarioCurso } from '../../../../dbinterfaces/horario_curso';
import { Profesor } from '../../../../dbinterfaces/profesor';
import { ProfesorService } from '../../../../services/api/profesor.service';
import { HorarioCursoService } from '../../../../services/api/horario-curso.service';
import { ProfesorSelectorComponent } from 'src/app/layouts/reusables/profesor-selector/profesor-selector-component';
import { ConfigService } from 'src/app/services/other/config.service';

@Component({
  selector: 'app-assign-teacher',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatDividerModule,
    TranslateModule,
    ProfesorSelectorComponent
  ],
  providers: [ProfesorService, HorarioCursoService],
  templateUrl: './assign-teacher.component.html',
  styleUrls: ['./assign-teacher.component.scss']
})
export class AssignTeacherComponent implements OnInit {
  teacherControl = new FormControl<Profesor | null>(null, Validators.required);
  teachers$: Observable<Profesor[]>;
  @ViewChild(ProfesorSelectorComponent)
  ProfesorSelectorComponent: ProfesorSelectorComponent;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: HorarioCurso,
    private dialogRef: MatDialogRef<AssignTeacherComponent>,
    private profesorService: ProfesorService,
    private horarioCursoService: HorarioCursoService,
    private translate: TranslateService,
    protected _configService: ConfigService
  ) {}

  ngOnInit(): void {
    this.teachers$ = this.profesorService.getAllActiveTeachers();
  }

  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  // Handles image loading errors
  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  save() {
    if (this.teacherControl.invalid) {
      this.ProfesorSelectorComponent.markAsTouched();
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const selectedTeacher = this.teacherControl.value;
        const updatedHorario: HorarioCurso = {
          ...this.data,
          id_profesor: selectedTeacher!.id_profesor
        };

        this.horarioCursoService
          .assignTeacherToSubject(updatedHorario)
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                showConfirmButton: false,
                timer: 1200
              });
              this.dialogRef.close(true);
            }
          });
      }
    });
  }
}
