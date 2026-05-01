import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ValoracionEvalService } from 'src/app/services/api/valoracioneval.service';
import Swal from 'sweetalert2';
import { PermissionService } from 'src/app/services/other/permission.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

interface DialogData {
  alumno: {
    id_valoracion_eval: number;
    id_alumno: number;
    foto: string;
    nombre: string;
    actitud: number;
    observaciones: string;
  };
  isNew: boolean;
  id_evaluacion: number;
  id_materia: number;
  id_user: number;
  imageUrl: string;
}

@Component({
  selector: 'vex-edit-valoracion-dialog',
  standalone: true,
  templateUrl: './edit-valoracion-dialog.component.html',
  styleUrl: './edit-valoracion-dialog.component.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatDividerModule,
    TranslateModule
  ],
  providers: [ValoracionEvalService]
})
export class EditValoracionDialogComponent implements OnInit {
  form!: FormGroup;
  isNew: boolean;
  saving = false;
  is_teacher = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditValoracionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private _valoracionEvalService: ValoracionEvalService,
    private translate: TranslateService,
    public _permissionService: PermissionService,
    private _indexedDBService: IndexedDBService
  ) {
    this.isNew = data.isNew;
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      actitud: [
        this.data.alumno.actitud ?? null,
        [Validators.required, Validators.min(0)]
      ],
      observaciones: [
        this.data.alumno.observaciones ?? '',
        [Validators.required, Validators.maxLength(500)]
      ]
    });

    this.getUsrOtherInfo();
  }

  private getUsrOtherInfo(): void {
    this._indexedDBService
      .getUsrIsTeacher()
      .subscribe((value) => (this.is_teacher = value));
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  save(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('DESEA_CONTINUAR'),
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.saving = true;
        if (this.isNew) {
          this.insertValoracion();
        } else {
          this.updateValoracion();
        }
      }
    });
  }

  private insertValoracion(): void {
    const param = {
      id_evaluacion: this.data.id_evaluacion,
      id_materia: this.data.id_materia,
      id_alumno: this.data.alumno.id_alumno,
      actitud: this.form.value.actitud,
      observaciones: this.form.value.observaciones,
      id_usr_trans: this.data.id_user
    };

    this._valoracionEvalService.insertValoracionEval(param).subscribe(
      (requestResponse: any) => {
        this.saving = false;
        if (!requestResponse?.error) {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('DATOS_GUARDADOS'),
            text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
            confirmButtonColor: '#3085d6',
            timer: 2000,
            timerProgressBar: true
          });
          this.dialogRef.close(true);
        } else {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('ERROR_CONTACT_ADMIN'),
            confirmButtonColor: '#d33'
          });
        }
      },
      (error: any) => {
        this.saving = false;
        console.error(error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('ERROR_CONTACT_ADMIN'),
          confirmButtonColor: '#d33'
        });
      }
    );
  }

  private updateValoracion(): void {
    const param = {
      id_valoracion_eval: this.data.alumno.id_valoracion_eval,
      actitud: this.form.value.actitud,
      observaciones: this.form.value.observaciones,
      id_usr_trans: this.data.id_user
    };

    this._valoracionEvalService.updateValoracionEval(param).subscribe(
      (requestResponse: any) => {
        this.saving = false;
        if (!requestResponse?.error) {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('DATOS_GUARDADOS'),
            text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
            confirmButtonColor: '#3085d6',
            timer: 2000,
            timerProgressBar: true
          });
          this.dialogRef.close(true);
        } else {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('ERROR_CONTACT_ADMIN'),
            confirmButtonColor: '#d33'
          });
        }
      },
      (error: any) => {
        this.saving = false;
        console.error(error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('ERROR_CONTACT_ADMIN'),
          confirmButtonColor: '#d33'
        });
      }
    );
  }

  canEdit() {
    return this._permissionService.hasPermission('e', 'u') || this.is_teacher;
  }

  close(): void {
    this.dialogRef.close(false);
  }
}
