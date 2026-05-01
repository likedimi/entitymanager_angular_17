import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ConfigService } from 'src/app/services/other/config.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { EmailValidatorPipe } from 'src/app/pipes/email-validator.pipe';
import { FileService } from 'src/app/services/api/file.service';
import { PersonaService } from 'src/app/services/api/persona.service';
import Swal from 'sweetalert2';
import { UserService } from 'src/app/services/api/usr.service';
import { PhoneInputComponent } from 'src/app/layouts/reusables/phone-input/phone-input.component';

@Component({
  selector: 'vex-create-user-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [UserService, EmailValidatorPipe, DateFormatterPipe, FileService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    TranslateModule,
    MatRadioModule,
    MatDatepickerModule,
    MatTooltipModule,
    PhoneInputComponent
  ],
  templateUrl: './create-user-dialog.component.html',
  styleUrls: ['./create-user-dialog.component.scss']
})
export class CreateUserDialogComponent implements OnInit {
  private id_usr: number;

  // File-related properties
  public filesToUpload: File[] | null = null;
  public imagesToUpload: File[] | null = null;
  public fileExtension: string = '';
  public imageExtension: string = '';
  public file_name: string = '';
  public image_name: string = '';

  public existsEmail: boolean = false;
  public existsDNI: boolean = false;
  public sexoTouched: boolean = false;
  public isValidEmail: boolean = true;

  // Form definition
  form = this.fb.group({
    dni: ['', Validators.required],
    nombre: ['', Validators.required],
    apellido1: ['', Validators.required],
    apellido2: [''],
    direccion: ['', Validators.required],
    pueblo: ['', Validators.required],
    cod_post: ['', Validators.required],
    provincia: ['', Validators.required],
    email: [''],
    fecha_nacimiento: [null, Validators.required],
    tel: ['', Validators.required],
    tel2: [''],
    sexo: ['', Validators.required],
    observaciones: [''],
    foto: [''],
    adjunto: [''],
    id_tipopersona: ['6'],
    privilegios: ['0000000000000000']
  });

  constructor(
    private dialogRef: MatDialogRef<CreateUserDialogComponent>,
    private fb: FormBuilder,
    protected translate: TranslateService,
    private _usrService: UserService,
    protected _configService: ConfigService,
    private cd: ChangeDetectorRef,
    private emailValidatorPipe: EmailValidatorPipe,
    private dateFormatterPipe: DateFormatterPipe,
    private _indexedDBService: IndexedDBService,
    private _fileService: FileService
  ) {}

  ngOnInit() {
    this.getUsrOtherInfo();
  }

  getUsrOtherInfo() {
    this._indexedDBService.getUsrId().subscribe((value) => {
      this.id_usr = value;
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.onEmailBlur(this.form.value.email);
      this.sexoTouched = true;
      this.cd.markForCheck();
      return;
    }

    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.createUser();
      }
    });
  }

  createUser() {
    let userData: any = { ...this.form.value };

    // Transform date to string format
    if (userData.fecha_nacimiento) {
      userData.fecha_nacimiento = this.dateFormatterPipe.transform(
        userData.fecha_nacimiento,
        'tostring'
      );
    }

    // Upload files if present
    if (this.filesToUpload && this.filesToUpload.length >= 1) {
      this._fileService.uploadFileToServer(
        this._configService.getConfigProperty('dirDniFile'),
        this.filesToUpload[0],
        this.file_name
      );
    }

    if (this.imagesToUpload && this.imagesToUpload.length >= 1) {
      this._fileService.uploadFileToServer(
        this._configService.getConfigProperty('dirImageProfile'),
        this.imagesToUpload[0],
        this.image_name
      );
    }

    this._usrService
      .addUserAsPersona(userData)
      .subscribe((requestResponse: any) => {
        if (requestResponse.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              requestResponse?.message || 'ERROR_CONTACT_ADMIN'
            ),
            showConfirmButton: true
          });
        } else {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('DATOS_GUARDADOS'),
            text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
            showConfirmButton: false,
            timer: 1200
          }).then(() => {
            this.dialogRef.close(true);
          });
        }
        this.cd.markForCheck();
      });
  }

  onDniBlur() {
    const dniValue = this.form.get('dni')?.value;
    if (dniValue && dniValue.length > 0) {
      this._usrService
        .existsDni({ dni: dniValue, id_persona: 0 })
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            this.existsDNI = true;
            this.form.get('dni')?.setErrors({ incorrect: true });
          } else {
            this.existsDNI = false;
            this.form.get('dni')?.setErrors(null);

            // Update file names with DNI
            if (this.file_name && this.file_name.length > 0) {
              const extension = this.file_name.split('.').pop();
              this.form.get('adjunto')?.setValue(dniValue + '.' + extension);
              this.file_name = dniValue + '.' + extension;
            }

            if (this.image_name && this.image_name.length > 0) {
              const extension = this.image_name.split('.').pop();
              this.form.get('foto')?.setValue(dniValue + '.' + extension);
              this.image_name = dniValue + '.' + extension;
            }
          }
          this.cd.markForCheck();
        });
    }
  }

  onEmailBlur(email: any) {
    const emailValue = this.form.get('email')?.value;
    if (emailValue && emailValue.length > 0) {
      this._usrService
        .existsEmail({ email: emailValue, id_persona: 0 })
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            this.existsEmail = true;
            this.form.get('email')?.setErrors({ incorrect: true });
          } else {
            this.existsEmail = false;
            const isValidEmail = this.emailValidatorPipe.transform(emailValue);
            this.isValidEmail = isValidEmail;
            this.form
              .get('email')
              ?.setErrors(isValidEmail ? null : { incorrect: true });
          }
          this.cd.markForCheck();
        });
    }
  }

  transformDate(fecha: any) {
    if (typeof fecha === 'string') {
      this.form.patchValue({
        fecha_nacimiento: this.dateFormatterPipe.transform(
          fecha,
          'tostring'
        ) as any
      });
      this.cd.markForCheck();
    }
  }

  onFileSelected(event: any) {
    this.filesToUpload = event.target.files as File[];
    const file = event.target.files[0];
    if (event.target.files && event.target.files[0]) {
      if (file.size > 5242880) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('TAMANYO_ARCHIVO_SUPERIRO'),
          showConfirmButton: false,
          timer: 3000
        });
        this.cd.markForCheck();
      } else {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        this.fileExtension = '.' + file.name.split('.').pop();
        reader.onload = () => {
          const dniValue = this.form.get('dni')?.value;
          if (dniValue) {
            this.file_name = dniValue + this.fileExtension;
          } else {
            this.file_name = 'tmp_name' + this.fileExtension;
          }
          this.form.get('adjunto')?.setValue(this.file_name);
          this.cd.markForCheck();
        };
      }
    }
  }

  onImageSelected(event: any) {
    this.imagesToUpload = event.target.files as File[];
    const file = event.target.files[0];
    if (event.target.files && event.target.files[0]) {
      if (file.size > 5242880) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('TAMANYO_ARCHIVO_SUPERIRO'),
          showConfirmButton: false,
          timer: 3000
        });
        this.cd.markForCheck();
      } else {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        this.imageExtension = '.' + file.name.split('.').pop();
        reader.onload = () => {
          const dniValue = this.form.get('dni')?.value;
          if (dniValue) {
            this.image_name = dniValue + this.imageExtension;
          } else {
            this.image_name = 'tmp_name' + this.imageExtension;
          }
          this.form.get('foto')?.setValue(this.image_name);
          this.cd.markForCheck();
        };
      }
    }
  }

  reseedImage() {
    this.imagesToUpload = null;
    this.form.get('foto')?.setValue('');
    this.image_name = '';
    this.cd.markForCheck();
  }

  reseedDoc() {
    this.filesToUpload = null;
    this.form.get('adjunto')?.setValue('');
    this.file_name = '';
    this.cd.markForCheck();
  }
}
