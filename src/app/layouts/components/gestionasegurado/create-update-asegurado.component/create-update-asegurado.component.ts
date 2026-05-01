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
import { Asegurado } from 'src/app/dbinterfaces/asegurado';
import { AseguradoService } from 'src/app/services/api/asegurado.service';
import { EstadoCivilSelectorComponent } from 'src/app/layouts/reusables/estado-civil-selector/estado-civil-selector.component';
import { PorcentajeCoberturaSelectorComponent } from 'src/app/layouts/reusables/porcentaje-cobertura-selector/porcentaje-cobertura-selector.component';
import { EntidadOrigenSelectorComponent } from 'src/app/layouts/reusables/entidad-origen-selector/entidad-origen-selector.component';
import Swal from 'sweetalert2';
import { PermissionService } from 'src/app/services/other/permission.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PhoneInputComponent } from 'src/app/layouts/reusables/phone-input/phone-input.component';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This dialog allows users to create or update the details of an insured person.
 * It includes fields for personal information such as DNI, name, date of birth, contact details, and files for documents and profile images.
 * It also provides functionality to check for existing DNI and email addresses, handle file uploads, and validate form inputs.
 *
 * The dialog operates in two modes:
 * - **Create Mode**: For adding a new insured person.
 * - **Update Mode**: For modifying details of an existing insured person.
 * External components can call this dialog component indicating the operation type, depending on whether they want to create or update an insured person.
 */

@Component({
  selector: 'vex-create-update-asegurado',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    AseguradoService,
    EmailValidatorPipe,
    DateFormatterPipe,
    FileService
  ],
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
    EstadoCivilSelectorComponent,
    PorcentajeCoberturaSelectorComponent,
    EntidadOrigenSelectorComponent,
    MatTooltipModule,
    PhoneInputComponent
  ],
  templateUrl: './create-update-asegurado.component.html',
  styleUrls: ['./create-update-asegurado.component.scss']
})
export class CreateUpdateAseguradoComponent implements OnInit {
  @ViewChild(EstadoCivilSelectorComponent)
  estadoCivilSelector: EstadoCivilSelectorComponent;
  @ViewChild(PorcentajeCoberturaSelectorComponent)
  porcentajeCoberturaSelector: PorcentajeCoberturaSelectorComponent;
  @ViewChild(EntidadOrigenSelectorComponent)
  entidadOrigenSelector: EntidadOrigenSelectorComponent;

  private id_usr: number;
  private id_asegurado: number = 0;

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
    id_asegurado: 0 || '',
    id_tipopersona: '5',
    foto: this.defaults?.foto || '',
    adjunto: this.defaults?.adjunto || '',
    estado: [this.defaults?.estado || '', Validators.required],
    tipo_cobertura: [this.defaults?.tipo_cobertura || '', Validators.required],
    entidad: [this.defaults?.entidad || '', Validators.required],
    num_asegurado: this.defaults?.num_asegurado || ''
  });

  // Mode: 'create' or 'update'
  public mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public defaults: Asegurado,
    private dialogRef: MatDialogRef<CreateUpdateAseguradoComponent>,
    private fb: FormBuilder,
    protected translate: TranslateService,
    private _aseguradoService: AseguradoService,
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
      if (data.id_asegurado) {
        this.id_asegurado = data.id_asegurado;
        this.mode = 'update';
      } else if (data.id_asegurado_create) {
        this.id_asegurado = data.id_asegurado_create;
        this.mode = 'create';
      } else {
        this.id_asegurado = 0;
        this.mode = 'create';
      }
    }
  }

  ngOnInit() {
    this.getUsrOtherInfo();

    if (this.id_asegurado > 0) {
      this.getAseguradoById();
    } else {
      this.defaults = {} as Asegurado;
      this.form.patchValue(this.defaults);
    }
  }

  // Retrieve insured person by ID
  getAseguradoById() {
    let persona = { id_asegurado: this.id_asegurado.toString() };
    this._aseguradoService
      .getAseguradoById(persona)
      .subscribe((requestResponse: any) => {
        if (typeof requestResponse?.data?.fecha_nacimiento === 'string') {
          requestResponse.data.fecha_nacimiento =
            this.dateFormatterPipe.transform(
              requestResponse?.data?.fecha_nacimiento,
              'todate'
            );
        }
        this.form.patchValue(requestResponse?.data);
        this.form.get('id_asegurado')?.setValue(persona.id_asegurado);
        this.form.get('id_persona')?.setValue(persona.id_asegurado);

        if (this.mode === 'create') {
          this.form.get('dni')?.setValue(null);
          this.form.get('nombre')?.setValue(null);
          this.form.get('email')?.setValue(null);
          this.form.get('fecha_nacimiento')?.setValue(null);
          this.form.get('sexo')?.setValue(null);
        } else {
          this.file_name = requestResponse?.data?.adjunto;
          this.image_name = requestResponse?.data?.foto;
          this.estadoCivilSelector.estadoASeleccionar =
            requestResponse?.data?.estado_civil;
          this.entidadOrigenSelector.entidadASeleccionar =
            requestResponse?.data?.id_origen_seguro;
          this.porcentajeCoberturaSelector.porcentajeASeleccionar =
            requestResponse?.data?.tipo_cobertura;
          this.estadoCivilSelector.estadoASeleccionar = Number(
            requestResponse?.data?.estado_civil
          );
          this.entidadOrigenSelector.entidadASeleccionar =
            requestResponse?.data?.id_origen_seguro;
          this.porcentajeCoberturaSelector.porcentajeASeleccionar = Number(
            requestResponse?.data?.tipo_cobertura
          );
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
      this.estadoCivilSelector.markAsTouched();
      this.porcentajeCoberturaSelector.markAsTouched();
      this.entidadOrigenSelector.markAsTouched();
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
          this.createAsegurado();
        } else if (this.mode === 'update') {
          this.updateAsegurado();
        }
      }
    });
  }

  // Create a new insured person
  createAsegurado() {
    let asegurado = this.form.value;

    if (typeof asegurado.fecha_nacimiento === 'string') {
      asegurado.fecha_nacimiento = this.dateFormatterPipe.transform(
        asegurado.fecha_nacimiento,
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

    this._aseguradoService
      .insertAsegurado(asegurado)
      .subscribe((requestResponse: any) => {
        if (requestResponse.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true
          }).then(() => {
            this.dialogRef.close(asegurado);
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
          this.dialogRef.close(asegurado);
          this.cd.markForCheck();
          return;
        });
      });
  }

  // Update an existing insured person
  updateAsegurado() {
    let asegurado = this.form.value;

    if (typeof asegurado.fecha_nacimiento === 'string') {
      asegurado.fecha_nacimiento = this.dateFormatterPipe.transform(
        asegurado.fecha_nacimiento,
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

    this._aseguradoService.updateAsegurado(asegurado).subscribe(
      (requestResponse: any) => {
        if (requestResponse.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true
          }).then(() => {
            this.dialogRef.close(asegurado);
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
          this.dialogRef.close(asegurado);
          this.cd.markForCheck();
          return;
        });
      },
      (error) => {
        console.log(<any>error);
        this.cd.markForCheck();
      }
    );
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
      this._aseguradoService
        .existsDni(this.form.value)
        .subscribe((res: any) => {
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
        });
    }
  }

  onCodigoBlur() {
    if (
      this.form.controls.num_asegurado &&
      this.form.controls.num_asegurado.value &&
      this.form.controls.num_asegurado.value.length > 0
    ) {
      this._aseguradoService
        .existsCode(this.form.value)
        .subscribe((result: any) => {
          if (result && result.code && result.code == '200') {
            this.existsCode = true;
            this.form.controls['num_asegurado'].setErrors({ incorrect: true });
          } else {
            this.existsCode = false;
            this.form.controls['num_asegurado'].setErrors(null);
          }
          this.cd.markForCheck();
        });
    }
  }

  onEmailBlur(email: any) {
    if (
      this.form.controls.email &&
      this.form.controls.email.value &&
      this.form.controls.email.value.length > 0
    ) {
      this._aseguradoService
        .existsEmail(this.form.value)
        .subscribe((result: any) => {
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
        });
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

  // Handle selected status values from reusable components.
  onEstadoSeleccionado(estado: any) {
    const control = this.form.get('estado');
    if (control?.value !== estado) {
      control?.setValue(estado, { emitEvent: false });
    }
  }

  onPorcentajeCoberturaSeleccionado(tipo_cobertura: any) {
    const control = this.form.get('tipo_cobertura');
    if (control?.value !== tipo_cobertura) {
      control?.setValue(tipo_cobertura, { emitEvent: false });
    }
  }

  onEntidadOrigenSeleccionada(entidad: any) {
    const control = this.form.get('entidad');
    if (control?.value !== entidad) {
      control?.setValue(entidad, { emitEvent: false });
    }
  }
}
