import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output
} from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRippleModule } from '@angular/material/core';
import { Persona } from 'src/app/dbinterfaces/persona';
import { ConfigService } from 'src/app/services/other/config.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { TutorService } from 'src/app/services/api/tutor.service';
import { ProfesorService } from 'src/app/services/api/profesor.service';
import { SocioService } from 'src/app/services/api/socio.service';
import { AseguradoService } from 'src/app/services/api/asegurado.service';
import { UserService } from 'src/app/services/api/usr.service';
import Swal from 'sweetalert2';
import { Alumno } from 'src/app/dbinterfaces/alumno';
import { Asegurado } from 'src/app/dbinterfaces/asegurado';
import { PersonaService } from 'src/app/services/api/persona.service';
import { MatDialog } from '@angular/material/dialog';
import { TutorSelectorDialogComponent } from 'src/app/layouts/dialogs/tutor-selector-dialog/tutor-selector-dialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PermissionService } from 'src/app/services/other/permission.service';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';

@Component({
  selector: 'vex-rols-card',
  templateUrl: './rolscard.component.html',
  styleUrls: ['./rolscard.component.scss'],
  standalone: true,
  providers: [
    PersonaService,
    AlumnoService,
    TutorService,
    ProfesorService,
    SocioService,
    AseguradoService,
    UserService
  ],
  imports: [
    MatRippleModule,
    MatIconModule,
    MatButtonModule,
    NgIf,
    TranslateModule,
    MatSliderModule,
    MatSlideToggleModule,
    MatTooltipModule,
    CommonModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RolsCardComponent implements OnInit {
  @Input({ required: true }) persona!: Persona;
  @Output() openPersona = new EventEmitter<Persona['id_persona']>();
  protected alumno: Alumno;
  protected asegurado: Asegurado;
  protected tutors: any[] = [];

  public ew: any;
  public sw: any;
  public aw: any;
  public iw: any;
  public is_admin: any;
  public id_usr: number;

  constructor(
    private _configService: ConfigService,
    protected translate: TranslateService,
    private _indexedDBService: IndexedDBService,
    private _personaService: PersonaService,
    private _alumnoService: AlumnoService,
    private _tutorService: TutorService,
    private _profesorService: ProfesorService,
    private _socioService: SocioService,
    private _aseguradoService: AseguradoService,
    private _usrService: UserService,
    public dialog: MatDialog,
    private cd: ChangeDetectorRef,
    public _permissionService: PermissionService
  ) {}

  ngOnInit() {
    this.getUsrOtherInfo();
    this.getUsrPrivileges();
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
    this._indexedDBService.getUsrIsAdmin().subscribe((value) => {
      this.is_admin = value;
      if (value) this.persona.is_admin = 1;
      else this.persona.is_admin = 0;

      console.log('is_admin', this.is_admin);
      console.log('persona.is_admin', this.persona.is_admin);
    });
  }

  getUsrPrivileges() {
    this._indexedDBService.getEW().subscribe((value) => (this.ew = value));
    this._indexedDBService.getSW().subscribe((value) => (this.sw = value));
    this._indexedDBService.getAW().subscribe((value) => (this.aw = value));
    this._indexedDBService.getIW().subscribe((value) => (this.iw = value));
  }

  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  onSlideToggleChange(status: MatSlideToggleChange, tipopersona: string) {
    this.persona.accessBool = status.checked;

    if (this.persona.accessBool) this.persona.access = '1';
    else this.persona.access = '0';

    switch (tipopersona.toLowerCase()) {
      case 'alumno':
        this._alumnoService.lockUnlockAccess(this.persona).subscribe(() => {});
        break;
      case 'tutor':
        this._tutorService.lockUnlockAccess(this.persona).subscribe(() => {});
        break;
      case 'profesor':
        this._profesorService
          .lockUnlockAccess(this.persona)
          .subscribe(() => {});
        break;
      case 'socio':
        this._socioService.lockUnlockAccess(this.persona).subscribe(() => {});
        break;
      case 'asegurado':
        this._aseguradoService
          .lockUnlockAccess(this.persona)
          .subscribe(() => {});
        break;
      case 'usuario':
        this._usrService.lockUnlockAccess(this.persona).subscribe(() => {});
        break;
    }
  }

  addToNewRole(tipopersona: any) {
    switch (tipopersona.toLowerCase()) {
      case 'alumno':
        this.openTutorSelectorDialog();
        break;

      case 'tutor':
        this.openTutorProfesorUsuarioDialog();
        break;

      case 'profesor':
        this.openTutorProfesorUsuarioDialog();
        break;

      case 'socio':
        this.openSocioAseguradoDialog('NUEVO_SOCIO');
        break;

      case 'asegurado':
        this.openSocioAseguradoDialog('NUEVO_ASEGURADO');
        break;

      case 'usuario':
        this.openTutorProfesorUsuarioDialog();
        break;
    }
  }

  insertNewPersonRol() {
    this._personaService
      .insertNewPersonaRol(this.persona)
      .subscribe((requestResponse) => {
        if (requestResponse.error && requestResponse.status == 500) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR_MAYUS'),
            text: this.translate.instant('ERROR_CONTACT_ADMIN'),
            showConfirmButton: true
          });
          return;
        }

        if (requestResponse.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true
          });
          return;
        }

        if (!requestResponse.error) {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('DATOS_GUARDADOS'),
            text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
            showConfirmButton: false,
            timer: 1700
          }).then((data: any) => {
            this.openPersona.emit();
          });
        }
      });
  }

  openTutorSelectorDialog(): void {
    const dialogRef = this.dialog.open(TutorSelectorDialogComponent, {
      width: '450px',
      data: { onlyactivetutors: true }
    });

    dialogRef.afterClosed().subscribe((id_tutor) => {
      if (id_tutor) {
        this.persona['tutor'] = { id_tutor: id_tutor };
        this.insertNewPersonRol();
      }
    });
  }

  openSocioAseguradoDialog(title: string) {
    Swal.fire({
      title: this.translate.instant(title),
      input: 'text',
      inputLabel: this.translate.instant('CODIGO'),
      inputPlaceholder: this.translate.instant('CODIGO'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER'),
      inputAttributes: {
        autocapitalize: 'off'
      },
      preConfirm: (inputValue) => {
        if (!inputValue) {
          Swal.showValidationMessage(
            this.translate.instant('CAMPO_OBLIGATORIO')
          );
          return false;
        }
        return inputValue;
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed) {
        let jsonData: any;
        if (title === 'NUEVO_SOCIO') {
          jsonData = { num_socio: result.value, id_socio: 0 };
          this._socioService
            .existsCode(jsonData)
            .subscribe((requestResponse: any) => {
              if (requestResponse.error && requestResponse.status == 500) {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR_MAYUS'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showConfirmButton: true
                });
                return;
              }

              if (requestResponse.error) {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant(requestResponse?.title),
                  text: this.translate.instant(requestResponse?.message),
                  showConfirmButton: true
                });
                return;
              }

              if (!requestResponse.error && requestResponse?.data.exists) {
                Swal.fire({
                  icon: 'error',
                  text: this.translate.instant('YA_EXISTE'),
                  showConfirmButton: true
                });
                return;
              }

              this.persona.num_persona = result.value;
              this.insertNewPersonRol();
            });
        } else {
          jsonData = { num_asegurado: result.value, id_asegurado: 0 };
          this._aseguradoService
            .existsCode(jsonData)
            .subscribe((requestResponse: any) => {
              if (requestResponse.error && requestResponse.status == 500) {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR_MAYUS'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showConfirmButton: true
                });
                return;
              }

              if (requestResponse.error) {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant(requestResponse?.title),
                  text: this.translate.instant(requestResponse?.message),
                  showConfirmButton: true
                });
                return;
              }

              if (!requestResponse.error && requestResponse?.data.exists) {
                Swal.fire({
                  icon: 'error',
                  text: this.translate.instant('YA_EXISTE'),
                  showConfirmButton: true
                });
                return;
              }

              this.persona.num_persona = result.value;
              this.insertNewPersonRol();
            });
        }
      }
    });
  }

  openTutorProfesorUsuarioDialog() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER'),
      icon: 'question'
    }).then((result) => {
      if (result.isConfirmed) {
        this.insertNewPersonRol();
      }
    });
  }
}
