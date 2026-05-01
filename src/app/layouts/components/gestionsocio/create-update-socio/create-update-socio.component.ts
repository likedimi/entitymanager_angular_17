import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnInit,
  ViewChild
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatRadioModule } from '@angular/material/radio';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ConfigService } from 'src/app/services/other/config.service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { EmailValidatorPipe } from '../../../../pipes/email-validator.pipe';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { FileService } from 'src/app/services/api/file.service';
import { Router } from '@angular/router';
import { Socio } from 'src/app/dbinterfaces/socio';
import { SocioService } from 'src/app/services/api/socio.service';
import Swal from 'sweetalert2';
import { PermissionService } from 'src/app/services/other/permission.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PhoneInputComponent } from 'src/app/layouts/reusables/phone-input/phone-input.component';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This dialog allows users to create or update the details of a partner person.
 * It includes fields for personal information such as DNI, name, date of birth, contact details, and files for documents and profile images.
 * It also provides functionality to check for existing DNI and email addresses, handle file uploads, and validate form inputs.
 *
 * The dialog operates in two modes:
 * - **Create Mode**: For adding a new partner person.
 * - **Update Mode**: For modifying details of an existing partner person.
 * External components can call this dialog component indicating the operation type, depending on whether they want to create or update a partner person.
 */

@Component({
  selector: 'vex-create-update-socio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SocioService, EmailValidatorPipe, DateFormatterPipe, FileService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatMenuModule,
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
  templateUrl: './create-update-socio.component.html',
  styleUrls: ['./create-update-socio.component.scss']
})
export class CreateUpdateSocioComponent implements OnInit {
  private id_usr: number;
  private id_socio: number = 0;

  // File-related properties
  public filesToUpload;
  public imagesToUpload;
  public fileExtension: string;
  public imageExtension: string;
  public file_name: string = '';
  public image_name: string = '';

  public existsEmail: boolean = false;
  public existsCode: boolean = false;
  public sexoTouched: boolean = false;

  // Form definition
  form = this.fb.group({
    dni: this.defaults?.dni,
    nombre: this.defaults?.nombre || '',
    apellido1: this.defaults?.apellido1 || '',
    apellido2: this.defaults?.apellido2 || '',
    direccion: this.defaults?.direccion || '',
    pueblo: this.defaults?.pueblo || '',
    cod_post: this.defaults?.cod_post || '',
    provincia: this.defaults?.provincia || '',
    email: this.defaults?.email,
    fecha_nacimiento: this.defaults?.fecha_nacimiento,
    tel: this.defaults?.tel || '',
    tel2: this.defaults?.tel2 || '',
    sexo: [this.defaults?.sexo || '', Validators.required],
    observaciones: this.defaults?.observaciones || '',
    id_persona: 0 || '',
    id_socio: 0 || '',
    id_tipopersona: '4',
    foto: this.defaults?.foto || '',
    adjunto: this.defaults?.adjunto || '',
    num_socio: this.defaults?.num_socio || ''
  });

  // Mode: 'create' or 'update'
  public mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public defaults: Socio,
    private dialogRef: MatDialogRef<CreateUpdateSocioComponent>,
    private fb: FormBuilder,
    protected translate: TranslateService,
    private _socioService: SocioService,
    protected _configService: ConfigService,
    private cd: ChangeDetectorRef,
    private emailValidatorPipe: EmailValidatorPipe,
    private dateFormatterPipe: DateFormatterPipe,
    private _indexedDBService: IndexedDBService,
    private _fileService: FileService,
    private _router: Router,
    public _permissionService: PermissionService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    if (this.data) {
      if (data.id_socio) {
        this.id_socio = data.id_socio;
        this.mode = 'update';
      } else if (data.id_socio_create) {
        this.id_socio = data.id_socio_create;
        this.mode = 'create';
      } else {
        this.id_socio = 0;
        this.mode = 'create';
      }
    }
  }

  ngOnInit() {
    this.getUsrOtherInfo();

    if (this.id_socio > 0) {
      this.getSocioById();
    } else {
      this.defaults = {} as Socio;
      this.form.patchValue(this.defaults);
    }
  }

  // Retrieve partner person by ID
  getSocioById() {
    let persona = { id_socio: this.id_socio.toString() };
    this._socioService
      .getSocioById(persona)
      .subscribe((requestResponse: any) => {
        if (typeof requestResponse?.data?.fecha_nacimiento === 'string') {
          requestResponse.data.fecha_nacimiento =
            this.dateFormatterPipe.transform(
              requestResponse?.data?.fecha_nacimiento,
              'todate'
            );
        }
        this.form.patchValue(requestResponse?.data);
        this.form.get('id_socio')?.setValue(persona.id_socio);
        this.form.get('id_persona')?.setValue(persona.id_socio);

        if (this.mode === 'create') {
          this.form.get('dni')?.setValue(null);
          this.form.get('nombre')?.setValue(null);
          this.form.get('email')?.setValue(null);
          this.form.get('fecha_nacimiento')?.setValue(null);
          this.form.get('sexo')?.setValue(null);
        } else {
          this.file_name = requestResponse?.data?.adjunto;
          this.image_name = requestResponse?.data?.foto;
        }
      });
  }

  // Retrieve user info from IndexedDB
  getUsrOtherInfo() {
    this._indexedDBService.getUsrId().subscribe((value) => {
      this.id_usr = value;
    });
  }

  // Utility methods
  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
    this.cd.markForCheck();
  }

  // Save the form data (create or update)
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
        if (this.mode === 'create') {
          this.createSocio();
        } else if (this.mode === 'update') {
          this.updateSocio();
        }
      }
    });
  }

  // Create a new partner person
  createSocio() {
    let socio = this.form.value;

    if (typeof socio.fecha_nacimiento === 'string') {
      socio.fecha_nacimiento = this.dateFormatterPipe.transform(
        socio.fecha_nacimiento,
        'tostring'
      );
    }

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

    this._socioService
      .addSocioAsPersona(socio)
      .subscribe((requestResponse: any) => {
        if (requestResponse.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true
          }).then(() => {
            this.dialogRef.close(socio);
            this.cd.markForCheck();
            return;
          });
        }

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          showConfirmButton: false,
          timer: 1200
        }).then(() => {
          this.dialogRef.close(socio);
          this.cd.markForCheck();
          return;
        });
      });
  }

  // Update an existing partner person
  updateSocio() {
    let socio = this.form.value;

    if (typeof socio.fecha_nacimiento === 'string') {
      socio.fecha_nacimiento = this.dateFormatterPipe.transform(
        socio.fecha_nacimiento,
        'tostring'
      );
    }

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

    this._socioService.updateSocio(socio).subscribe((requestResponse: any) => {
      if (requestResponse.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          showConfirmButton: true
        }).then(() => {
          this.dialogRef.close(socio);
          this.cd.markForCheck();
          return;
        });
      }

      Swal.fire({
        icon: 'success',
        title: this.translate.instant(requestResponse?.title),
        text: this.translate.instant(requestResponse?.message),
        showConfirmButton: false,
        timer: 1200
      }).then(() => {
        this.dialogRef.close(socio);
        this.cd.markForCheck();
        return;
      });
    });
  }

  // Utility methods to check mode
  isCreateMode() {
    return this.mode === 'create';
  }

  isUpdateMode() {
    return this.mode === 'update';
  }

  // Handle blur events for DNI and Email
  onDniBlur() {
    if (
      this.form.controls.dni &&
      this.form.controls.dni.value &&
      this.form.controls.dni.value.length > 0
    ) {
      this._socioService.existsDni(this.form.value).subscribe(
        (res: any) => {
          if (res && res.code && res.code == '200') {
            this.form.controls['dni'].setErrors({ incorrect: true });
            Swal.fire({
              icon: 'info',
              title: this.translate.instant('ACCEDE_NUEVO_ROL'),
              text: this.translate.instant('NUM_DOC_YA_EXISTE'),
              showConfirmButton: true,
              showCancelButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR'),
              cancelButtonText: this.translate.instant('VOLVER')
            }).then((result) => {
              if (result.isConfirmed) {
                this._router.navigate([
                  '/layoutapp/personas/roles/' + res.id_persona
                ]);
                this.dialogRef.close();
              }
            });
          } else {
            this.form.controls['dni'].setErrors(null);

            let dni = this.form.get('dni').value;

            if (this.file_name && this.file_name.length > 0) {
              let extension = this.file_name.split('.').pop();
              this.form.get('adjunto')?.setValue(dni + '.' + extension);
            }

            if (this.image_name && this.image_name.length > 0) {
              let extension = this.image_name.split('.').pop();
              this.form.get('foto')?.setValue(dni + '.' + extension);
            }
          }
          this.cd.markForCheck();
        },
        (error) => {
          console.log(<any>error);
        }
      );
    }
  }

  onCodigoBlur() {
    if (
      this.form.controls.num_socio &&
      this.form.controls.num_socio.value &&
      this.form.controls.num_socio.value.length > 0
    ) {
      this._socioService.existsCode(this.form.value).subscribe(
        (result: any) => {
          if (result && result.code && result.code == '200') {
            this.existsCode = true;
            this.form.controls['num_socio'].setErrors({ incorrect: true });
          } else {
            this.existsCode = false;
            this.form.controls['num_socio'].setErrors(null);
          }
          this.cd.markForCheck();
        },
        (error) => {
          console.log(<any>error);
        }
      );
    }
  }

  onEmailBlur(email: any) {
    if (
      this.form.controls.email &&
      this.form.controls.email.value &&
      this.form.controls.email.value.length > 0
    ) {
      this._socioService.existsEmail(this.form.value).subscribe(
        (result: any) => {
          if (result && result.code && result.code == '200') {
            this.existsEmail = true;
            this.form.controls['email'].setErrors({ incorrect: true });
          } else {
            this.existsEmail = false;
            if (email && email.trim().length > 0) {
              const isValidEmail = this.emailValidatorPipe.transform(email);
              this.form.controls['email'].setErrors(
                isValidEmail ? null : { incorrect: true }
              );
            } else {
              this.form.controls['email'].setErrors(null);
            }
          }
          this.cd.markForCheck();
        },
        (error) => {
          console.log(<any>error);
        }
      );
    }
  }

  // Date transformation utility
  transformDate(fecha: any) {
    if (typeof fecha === 'string') {
      this.form.value.fecha_nacimiento = this.dateFormatterPipe.transform(
        fecha,
        'tostring'
      );
      this.cd.markForCheck();
    }
  }

  // File and image selection handling
  onFileSelected(event: any) {
    this.filesToUpload = <Array<File>>event.target.files;
    let file = event.target.files[0];
    if (event.target.files && event.target.files[0]) {
      if (file['size'] > 5242880) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('TAMANYO_ARCHIVO_SUPERIRO'),
          showConfirmButton: false,
          timer: 3000
        });
        this.cd.markForCheck();
      } else {
        var reader = new FileReader();
        reader.readAsDataURL(file);
        this.fileExtension = '.' + file.name.split('.').pop();
        reader.onload = (event) => {
          if (this.form.controls.dni.value)
            this.file_name = this.form.get('dni')?.value + this.fileExtension;
          else this.file_name = 'tmp_name' + this.fileExtension;
          this.form.get('adjunto')?.setValue(this.file_name);
        };
        this.cd.markForCheck();
      }
    }
  }

  onImageSelected(event: any) {
    this.imagesToUpload = <Array<File>>event.target.files;
    let file = event.target.files[0];
    if (event.target.files && event.target.files[0]) {
      if (file['size'] > 5242880) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('TAMANYO_ARCHIVO_SUPERIRO'),
          showConfirmButton: false,
          timer: 3000
        });
        this.cd.markForCheck();
      } else {
        var reader = new FileReader();
        reader.readAsDataURL(file);
        this.imageExtension = '.' + file.name.split('.').pop();
        reader.onload = (event) => {
          if (this.form.controls.dni.value)
            this.image_name = this.form.get('dni')?.value + this.imageExtension;
          else this.image_name = 'tmp_name' + this.imageExtension;
          this.form.get('foto')?.setValue(this.image_name);
        };
        this.cd.markForCheck();
      }
    }
  }

  // Reset file and image selections
  reseedImage() {
    this.imagesToUpload = null;
    this.form.get('foto')?.setValue(null);
    this.image_name = '';
    this.cd.markForCheck();
  }

  reseedDoc() {
    this.filesToUpload = null;
    this.form.get('adjunto')?.setValue(null);
    this.file_name = '';
    this.cd.markForCheck();
  }
}
