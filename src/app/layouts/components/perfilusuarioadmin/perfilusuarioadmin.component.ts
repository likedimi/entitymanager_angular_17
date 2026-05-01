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
import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
  UntypedFormControl
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FileService } from 'src/app/services/api/file.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialogModule } from '@angular/material/dialog';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { UserService } from 'src/app/services/api/usr.service';
import { User } from 'src/app/dbinterfaces/usr';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import { ConfigService } from 'src/app/services/other/config.service';
import { MatDividerModule } from '@angular/material/divider';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { EmailValidatorPipe } from 'src/app/pipes/email-validator.pipe';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatRadioModule } from '@angular/material/radio';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { SujetoSelectorComponent } from '../../reusables/sujeto-selector/sujeto-selector.component';
import { TipoUsuarioSelectorComponent } from '../../reusables/tipousuario-selector/tipousuario-selector.component';
import { TransactionsSelectorComponent } from '../../reusables/transactions-selector/transactions-selector.component';
import { MonitorizacionService } from 'src/app/services/api/monitorizacion.service';
import { SelectionModel } from '@angular/cdk/collections';
import { aioTableLabels } from 'src/static-data/aio-table-data';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service';
import { MatDialog } from '@angular/material/dialog';
import {
  MonitorizacionDetailDialogComponent,
  MonitorizacionDetailData
} from './monitorizacion-detail-dialog/monitorizacion-detail-dialog.component';
import { CreateUserDialogComponent } from './create-user-dialog/create-user-dialog.component';
import { PhoneInputComponent } from 'src/app/layouts/reusables/phone-input/phone-input.component';

@Component({
  selector: 'vex-perfilusuarioadmin',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './perfilusuarioadmin.component.html',
  styleUrl: './perfilusuarioadmin.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [UserService],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    RouterLink,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    NgIf,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgFor,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    MatSliderModule,
    MatSlideToggleModule,
    MatTabsModule,
    FontAwesomeModule,
    MatDividerModule,
    MatDatepickerModule,
    MatRadioModule,
    MatAutocompleteModule,
    CommonModule,
    PhoneInputComponent,
    SujetoSelectorComponent,
    TransactionsSelectorComponent
  ],
  providers: [
    FileService,
    UserService,
    EmailValidatorPipe,
    DateFormatterPipe,
    MonitorizacionService
  ]
})
export class PerfilusuarioadminComponent implements OnInit, OnDestroy {
  usuarios: User[] = [];
  filteredUsers = [];
  pagedUsers: User[] = [];
  pageIndex: number = 0;
  pageSize = 1;
  public usr: User;
  public changePasswordForm: FormGroup;
  public userDataForm: FormGroup;
  public userForms: { [key: string]: FormGroup } = {};

  public existsDNI: boolean = false;
  public existsEmail: boolean = false;
  public sexoTouched: boolean = false;
  public isValidEmail: boolean = true;

  public existsDNIUsuarios: boolean = false;
  public existsEmailUsuarios: boolean = false;
  public sexoTouchedUsuarios: boolean = false;
  public isValidEmailUsuarios: boolean = true;

  // File-related properties
  public filesToUpload;
  public imagesToUpload;
  public fileExtension: string;
  public imageExtension: string;
  public file_name: string = '';
  public image_name: string = '';
  searchTerm = '';

  //Fontawesome icons.
  faEye = faEye;

  //Monitorización
  monitorizaciones: [];
  monitorizacionForm: any;
  @ViewChild(SujetoSelectorComponent) sujetoSelector: SujetoSelectorComponent;
  @ViewChild(TipoUsuarioSelectorComponent)
  tipousuarioSelector: TipoUsuarioSelectorComponent;
  @ViewChild(TransactionsSelectorComponent)
  transactionSelector: TransactionsSelectorComponent;
  @ViewChild('usersPaginator', { static: false }) usersPaginator!: MatPaginator;
  @ViewChild('monitorPaginator', { static: false })
  monitorPaginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  columnasVisibles: { key: string; label: string; visible: boolean }[] = [];
  pageSizeMonitorizacion = 10;
  pageSizeOptions: number[] = [10, 25, 50, 75];
  dataSource!: MatTableDataSource<any>;
  selection = new SelectionModel<any>(true, []);
  searchCtrl = new UntypedFormControl();
  labels = aioTableLabels;

  constructor(
    private _indexedDBService: IndexedDBService,
    private _userService: UserService,
    private _fb: FormBuilder,
    private _fbMonitorizacion: FormBuilder,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    public _configService: ConfigService,
    private _fileService: FileService,
    private emailValidatorPipe: EmailValidatorPipe,
    private dateFormatterPipe: DateFormatterPipe,
    private _router: Router,
    private _monitorizacionService: MonitorizacionService,
    private searchService: SearchService,
    private dialog: MatDialog
  ) {
    this.usr = new User(
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      null,
      null,
      null,
      null,
      null
    );

    // Inicializamos el FormGroup del formulario de cambio de contraseña
    this.changePasswordForm = this._fb.group({
      currentPassword: new FormControl('', Validators.required),
      newPassword: new FormControl('', Validators.required),
      confirmPassword: new FormControl('', Validators.required)
    });

    // Inicializamos el FormGroup del formulario de datos de usuario
    this.userDataForm = this._fb.group({
      dni: new FormControl(''),
      nombre: new FormControl(''),
      apellido1: new FormControl(''),
      apellido2: new FormControl(''),
      fecha_nacimiento: new FormControl(''),
      direccion: new FormControl(''),
      cod_post: new FormControl(''),
      pueblo: new FormControl(''),
      provincia: new FormControl(''),
      tel: new FormControl(''),
      tel2: new FormControl(''),
      email: new FormControl(''),
      foto: new FormControl(''),
      adjunto: new FormControl(''),
      id_persona: new FormControl(''),
      sexo: ['', Validators.required],
      observaciones: new FormControl(''),
      privilegios: new FormControl('')
    });

    this.monitorizacionForm = this._fbMonitorizacion.group({
      fecha_ini: [null],
      fecha_fin: [null],
      start: [null],
      end: [null],
      sujeto: [null],
      transaction: [null]
    });
  }

  ngOnInit(): void {
    this.getUsrInfo();
    this.getAllUsers();

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getUsrInfo() {
    this._indexedDBService.getUsrId().subscribe((value) => {
      this.usr.id_persona = String(value);
      this.usr.id_usr = String(value);
      this.getUsrById();
    });
    this._indexedDBService
      .getUsrFoto()
      .subscribe((value) => (this.usr.foto = value));
    this._indexedDBService
      .getUsrName()
      .subscribe((value) => (this.usr.nombre = value));
    this._indexedDBService
      .getUsrEmail()
      .subscribe((value) => (this.usr.email = value));
  }

  getUsrById() {
    this._userService
      .getPersonaById({ id_persona: this.usr.id_persona })
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.usr = requestResponse?.data;
          this.image_name = this.usr.foto;
          this.file_name = this.usr.adjunto;
          this.userDataForm.patchValue(this.usr);
          this.userDataForm
            .get('fecha_nacimiento')
            ?.setValue(
              this.dateFormatterPipe.transform(
                this.usr.fecha_nacimiento,
                'todate'
              )
            );
        }
      });
  }

  getAllUsers() {
    this._userService.getAllUsers().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.usuarios = requestResponse?.data || [];
        this.filteredUsers = this.usuarios;
        this.getPrivilegesBitToBool();
        this.initUserForms();
        this.updatePagedUsers();
      }
    });
  }

  initUserForms() {
    this.usuarios.forEach((usuario) => {
      this.userForms[usuario.id_usr] = this._fb.group({
        id_usr: new FormControl(usuario.id_usr),
        id_persona: new FormControl(usuario.id_persona),
        dni: new FormControl(usuario.dni),
        nombre: new FormControl(usuario.nombre),
        apellido1: new FormControl(usuario.apellido1),
        apellido2: new FormControl(usuario.apellido2),
        fecha_nacimiento: this.dateFormatterPipe.transform(
          usuario.fecha_nacimiento,
          'todate'
        ),
        direccion: new FormControl(usuario.direccion),
        cod_post: new FormControl(usuario.cod_post),
        pueblo: new FormControl(usuario.pueblo),
        provincia: new FormControl(usuario.provincia),
        tel: new FormControl(usuario.tel),
        tel2: new FormControl(usuario.tel2),
        email: new FormControl(usuario.email),
        foto: new FormControl(usuario.foto),
        adjunto: new FormControl(usuario.adjunto),
        sexo: [usuario.sexo, Validators.required],
        observaciones: new FormControl(usuario.observaciones),
        privilegios: new FormControl(usuario.privilegios),
        is_admin: new FormControl(usuario.is_admin),
        is_adminBool: new FormControl({
          value: Boolean(usuario.is_adminBool),
          disabled: Boolean(usuario.is_adminBool)
        }),
        er: new FormControl({
          value: usuario.er,
          disabled: usuario.is_admin == 1
        }),
        ew: new FormControl({
          value: usuario.ew,
          disabled: usuario.is_admin == 1
        }),
        eu: new FormControl({
          value: usuario.eu,
          disabled: usuario.is_admin == 1
        }),
        ed: new FormControl({
          value: usuario.ed,
          disabled: usuario.is_admin == 1
        }),
        sr: new FormControl({
          value: usuario.sr,
          disabled: usuario.is_admin == 1
        }),
        sw: new FormControl({
          value: usuario.sw,
          disabled: usuario.is_admin == 1
        }),
        su: new FormControl({
          value: usuario.su,
          disabled: usuario.is_admin == 1
        }),
        sd: new FormControl({
          value: usuario.sd,
          disabled: usuario.is_admin == 1
        }),
        ar: new FormControl({
          value: usuario.ar,
          disabled: usuario.is_admin == 1
        }),
        aw: new FormControl({
          value: usuario.aw,
          disabled: usuario.is_admin == 1
        }),
        au: new FormControl({
          value: usuario.au,
          disabled: usuario.is_admin == 1
        }),
        ad: new FormControl({
          value: usuario.ad,
          disabled: usuario.is_admin == 1
        }),
        ir: new FormControl({
          value: usuario.ir,
          disabled: usuario.is_admin == 1
        }),
        iw: new FormControl({
          value: usuario.iw,
          disabled: usuario.is_admin == 1
        }),
        iu: new FormControl({
          value: usuario.iu,
          disabled: usuario.is_admin == 1
        }),
        id: new FormControl({
          value: usuario.id,
          disabled: usuario.is_admin == 1
        })
      });
    });

    this.cd.markForCheck();
  }

  getPrivilegesBitToBool() {
    for (let i = 0; i < this.usuarios.length; i++) {
      this.usuarios[i].er = this.usuarios[i].privilegios.substring(0, 1) == '1';
      this.usuarios[i].ew = this.usuarios[i].privilegios.substring(1, 2) == '1';
      this.usuarios[i].eu = this.usuarios[i].privilegios.substring(2, 3) == '1';
      this.usuarios[i].ed = this.usuarios[i].privilegios.substring(3, 4) == '1';
      this.usuarios[i].sr = this.usuarios[i].privilegios.substring(4, 5) == '1';
      this.usuarios[i].sw = this.usuarios[i].privilegios.substring(5, 6) == '1';
      this.usuarios[i].su = this.usuarios[i].privilegios.substring(6, 7) == '1';
      this.usuarios[i].sd = this.usuarios[i].privilegios.substring(7, 8) == '1';
      this.usuarios[i].ar = this.usuarios[i].privilegios.substring(8, 9) == '1';
      this.usuarios[i].aw =
        this.usuarios[i].privilegios.substring(9, 10) == '1';
      this.usuarios[i].au =
        this.usuarios[i].privilegios.substring(10, 11) == '1';
      this.usuarios[i].ad =
        this.usuarios[i].privilegios.substring(11, 12) == '1';
      this.usuarios[i].ir =
        this.usuarios[i].privilegios.substring(12, 13) == '1';
      this.usuarios[i].iw =
        this.usuarios[i].privilegios.substring(13, 14) == '1';
      this.usuarios[i].iu =
        this.usuarios[i].privilegios.substring(14, 15) == '1';
      this.usuarios[i].id =
        this.usuarios[i].privilegios.substring(15, 16) == '1';
    }
  }

  getPrivilegesBoolToBit(usuario: any): string {
    let privilegiosBoolToBit = '';

    privilegiosBoolToBit += usuario.er ? '1' : '0';
    privilegiosBoolToBit += usuario.ew ? '1' : '0';
    privilegiosBoolToBit += usuario.eu ? '1' : '0';
    privilegiosBoolToBit += usuario.ed ? '1' : '0';
    privilegiosBoolToBit += usuario.sr ? '1' : '0';
    privilegiosBoolToBit += usuario.sw ? '1' : '0';
    privilegiosBoolToBit += usuario.su ? '1' : '0';
    privilegiosBoolToBit += usuario.sd ? '1' : '0';
    privilegiosBoolToBit += usuario.ar ? '1' : '0';
    privilegiosBoolToBit += usuario.aw ? '1' : '0';
    privilegiosBoolToBit += usuario.au ? '1' : '0';
    privilegiosBoolToBit += usuario.ad ? '1' : '0';
    privilegiosBoolToBit += usuario.ir ? '1' : '0';
    privilegiosBoolToBit += usuario.iw ? '1' : '0';
    privilegiosBoolToBit += usuario.iu ? '1' : '0';
    privilegiosBoolToBit += usuario.id ? '1' : '0';

    return privilegiosBoolToBit;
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
          showConfirmButton: true,
          showCancelButton: false,
          confirmButtonText: this.translate.instant('ACEPTAR')
        });
        this.cd.markForCheck();
      } else {
        var reader = new FileReader();
        reader.readAsDataURL(file);
        this.fileExtension = '.' + file.name.split('.').pop();
        reader.onload = (event) => {
          if (this.userDataForm.get('dni')?.value)
            this.file_name =
              this.userDataForm.get('dni')?.value + this.fileExtension;
          else this.file_name = 'tmp_name' + this.fileExtension;
          this.userDataForm.get('adjunto')?.setValue(this.file_name);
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
          showConfirmButton: true,
          showCancelButton: false,
          timer: 3000
        });
        this.cd.markForCheck();
      } else {
        var reader = new FileReader();
        reader.readAsDataURL(file);
        this.imageExtension = '.' + file.name.split('.').pop();
        reader.onload = (event) => {
          if (this.userDataForm.get('dni')?.value)
            this.image_name =
              this.userDataForm.get('dni')?.value + this.imageExtension;
          else this.image_name = 'tmp_name' + this.imageExtension;
          this.userDataForm.get('foto')?.setValue(this.image_name);
        };
        this.cd.markForCheck();
      }
    }
  }

  reseedImage() {
    this.imagesToUpload = null;
    this.userDataForm.get('foto')?.setValue(null);
    this.image_name = '';
    this.cd.markForCheck();
  }

  reseedDoc() {
    this.filesToUpload = null;
    this.userDataForm.get('adjunto')?.setValue(null);
    this.file_name = '';
    this.cd.markForCheck();
  }

  updateDatosAdmin() {
    if (this.userDataForm.invalid) {
      this.userDataForm.markAllAsTouched();
      this.onEmailBlur(this.userDataForm.value.email);
      this.sexoTouched = true;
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
        if (this.filesToUpload && this.filesToUpload.length >= 1) {
          this._fileService
            .uploadFileToServer(
              this._configService.getConfigProperty('dirDniFile'),
              this.filesToUpload[0],
              this.file_name
            )
            .then(
              (result) => {},
              (error) => {
                console.log(error);
              }
            );
        }

        if (this.imagesToUpload && this.imagesToUpload.length >= 1) {
          this._fileService
            .uploadFileToServer(
              this._configService.getConfigProperty('dirImageProfile'),
              this.imagesToUpload[0],
              this.image_name
            )
            .then(
              (result) => {},
              (error) => {
                console.log(error);
              }
            );
        }

        this.userDataForm
          .get('fecha_nacimiento')
          ?.setValue(
            this.dateFormatterPipe.transform(
              this.userDataForm.get('fecha_nacimiento')?.value,
              'tostring'
            )
          );

        this._userService
          .updateUsrData(this.userDataForm.value)
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              this.userDataForm
                .get('fecha_nacimiento')
                ?.setValue(
                  this.dateFormatterPipe.transform(
                    this.userDataForm.get('fecha_nacimiento')?.value,
                    'todate'
                  )
                );

              Swal.fire({
                icon: 'success',
                title: this.translate.instant('DATOS_GUARDADOS'),
                text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
                showConfirmButton: false,
                timer: 1200
              });
            }
          });
      }
    });
  }

  onSubmitUser(usuario: User) {
    const form = this.getUserFormGroup(usuario);

    if (form.invalid) {
      form.markAllAsTouched();
      this.onEmailBlurUsuarios(usuario);
      this.sexoTouchedUsuarios = true;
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
        form.value.privilegios = this.getPrivilegesBoolToBit(form.value);
        this._userService.updateUsrData(form.value).subscribe(
          (requestResponse: any) => {
            if (!requestResponse?.error) {
              //this.userDataForm.get('fecha_nacimiento')?.setValue(this.dateFormatterPipe.transform(this.userDataForm.get('fecha_nacimiento')?.value, 'todate'));

              Swal.fire({
                icon: 'success',
                title: this.translate.instant('DATOS_GUARDADOS'),
                text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
                showConfirmButton: false,
                timer: 1200
              });
            }
          },
          (error) => {
            console.log(<any>error);
          }
        );
      }
    });
  }

  updatePagedUsers() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }

  onPageChange(event: any) {
    this.existsDNIUsuarios = false;
    this.existsEmailUsuarios = false;
    this.sexoTouchedUsuarios = false;
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePagedUsers();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.searchTerm = filterValue;
    this.filterUsers();
  }

  applyFilterMonitorizacion(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
  }

  filterUsers() {
    this.filteredUsers = this.usuarios.filter((user) => {
      return this.filterUserByTerm(user, this.searchTerm);
    });
    this.pageIndex = 0; // Reiniciar a la primera página después de filtrar
    this.updatePagedUsers();
  }

  // Filtrar un usuario por el término de búsqueda
  filterUserByTerm(user: any, term: string): boolean {
    return Object.keys(user).some((key) => {
      const value = user[key];
      if (typeof value === 'string' || typeof value === 'number') {
        return value.toString().toLowerCase().includes(term);
      }
      return false;
    });
  }

  getUserFormGroup(usuario: User): FormGroup {
    return this.userForms[usuario.id_usr];
  }

  onSubmitChangePassword() {
    if (this.changePasswordForm.invalid) {
      this.changePasswordForm.markAllAsTouched();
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
      if (
        this.changePasswordForm.get('newPassword')?.value !=
        this.changePasswordForm.get('confirmPassword')?.value
      ) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('DATOS_NO_COINCIDEN'),
          showConfirmButton: true,
          confirmButtonText: this.translate.instant('ACEPTAR')
        });

        return;
      }

      this.usr.pass = this.changePasswordForm.get('currentPassword')?.value;
      this.usr.new_pass = this.changePasswordForm.get('newPassword')?.value;
      this.usr.new_pass_repeat =
        this.changePasswordForm.get('confirmPassword')?.value;

      if (this.usr.new_pass.length < 6 || this.usr.new_pass_repeat.length < 6) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('PASS_6_CHARS'),
          showConfirmButton: true,
          confirmButtonText: this.translate.instant('ACEPTAR')
        });
        return;
      }

      this._userService
        .existsUsrPass(this.usr)
        .subscribe((requestResponse: any) => {
          if (!requestResponse?.error && requestResponse?.data?.exists) {
            this._userService.updateUsrPass(this.usr).subscribe(
              (requestResponse: any) => {
                if (!requestResponse?.error) {
                  this.resetForm(this.changePasswordForm);
                  this.cd.markForCheck();

                  Swal.fire({
                    icon: 'success',
                    title: this.translate.instant(
                      'DATOS_GUARDADOS_CORRECTAMENTE'
                    ),
                    showConfirmButton: false,
                    timer: 1500
                  });
                } else {
                  Swal.fire({
                    icon: 'error',
                    title: this.translate.instant('ERROR'),
                    text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                    showConfirmButton: true,
                    confirmButtonText: this.translate.instant('ACEPTAR')
                  });
                }
              },
              (error: any) => {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
              }
            );
          } else if (requestResponse?.error && requestResponse?.status == 404) {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant('CONTRASENYA_ACTUAL_INCORRECTA'),
              showConfirmButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant('ERROR_CONTACT_ADMIN'),
              showConfirmButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
        });
    });
  }

  // Handle blur events for DNI and Email
  onDniBlur() {
    if (this.userDataForm.get('dni')?.value.length > 0) {
      this._userService.existsDni(this.userDataForm.value).subscribe(
        (res: any) => {
          if (res && res.code && res.code == '200') {
            this.existsDNI = true;
            this.userDataForm.get('dni')?.setErrors({ incorrect: true });
          } else {
            this.existsDNI = false;
            this.userDataForm.get('dni')?.setErrors(null);

            let dni = this.userDataForm.get('dni')?.value;

            if (this.file_name && this.file_name.length > 0) {
              let extension = this.file_name.split('.').pop();
              this.userDataForm.get('adjunto')?.setValue(dni + '.' + extension);
            }

            if (this.image_name && this.image_name.length > 0) {
              let extension = this.image_name.split('.').pop();
              this.userDataForm.get('foto')?.setValue(dni + '.' + extension);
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

  onEmailBlur(email: any) {
    if (this.userDataForm.get('email')?.value.length > 0) {
      this._userService.existsEmail(this.userDataForm.value).subscribe(
        (result: any) => {
          if (result && result.code && result.code == '200') {
            this.existsEmail = true;
            this.userDataForm.get('email')?.setErrors({ incorrect: true });
          } else {
            this.existsEmail = false;
            if (email && email.trim().length > 0) {
              const isValidEmail = this.emailValidatorPipe.transform(email);
              this.userDataForm
                .get('email')
                ?.setErrors(isValidEmail ? null : { incorrect: true });
            } else {
              this.userDataForm.get('email')?.setErrors(null);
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

  onEmailBlurUsuarios(usuario: any) {
    const form = this.getUserFormGroup(usuario);
    if (form.get('email')?.value.length > 0) {
      this._userService.existsEmail(form.value).subscribe(
        (result: any) => {
          if (result && result.code && result.code == '200') {
            this.existsEmailUsuarios = true;
            form.get('email')?.setErrors({ incorrect: true });
          } else {
            this.existsEmailUsuarios = false;
            if (form.get('email')?.value.length > 0) {
              this.isValidEmailUsuarios = this.emailValidatorPipe.transform(
                form.get('email')?.value
              );
              form
                .get('email')
                ?.setErrors(
                  this.isValidEmailUsuarios ? null : { incorrect: true }
                );
            } else {
              this.isValidEmailUsuarios = true;
              form.get('email')?.setErrors(null);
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

  resetForm(form: FormGroup) {
    form.reset(); // Restablece todos los valores del formulario
    Object.keys(form.controls).forEach((key) => {
      form.controls[key].setErrors(null); // Elimina cualquier error en los controles
    });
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

  trackByProperty(
    index: number,
    column: { key: string; label: string; visible: boolean }
  ) {
    return column.key; // O cualquier otra propiedad única del objeto
  }

  // Date transformation utility
  transformDate(fecha: any) {
    if (typeof fecha === 'string') {
      this.userDataForm.value.fecha_nacimiento =
        this.dateFormatterPipe.transform(fecha, 'tostring');
    }
  }

  // Date transformation utility
  transformDateUsuarios(usuario: any) {
    const form = this.getUserFormGroup(usuario);

    if (typeof form.get('fecha_nacimiento')?.value === 'string') {
      form
        .get('fecha_nacimiento')
        ?.setValue(
          this.dateFormatterPipe.transform(
            form.get('fecha_nacimiento')?.value,
            'tostring'
          )
        );
      this.cd.markForCheck();
    }
  }

  onSujetoSeleccionado(sujeto: any) {
    const control = this.monitorizacionForm.get('sujeto');
    if (control?.value !== sujeto) {
      control?.setValue(sujeto, { emitEvent: false });
    }

    this.filterMonitoringData();
  }

  onTransactionSeleccionado(transaction: any) {
    const control = this.monitorizacionForm.get('transaction');
    if (control?.value !== transaction) {
      control?.setValue(transaction, { emitEvent: false });
    }

    this.filterMonitoringData();
  }

  // Columnas genéricas V2 para todos los tipos de monitorización
  private readonly columnasV2: {
    key: string;
    label: string;
    visible: boolean;
  }[] = [
    { key: 'fecha', label: 'FECHA', visible: true },
    { key: 'usuario', label: 'USUARIO', visible: true },
    { key: 'accion_traducida', label: 'ACCION', visible: true },
    { key: 'info_registro', label: 'INFORMACION', visible: true }
  ];

  filterMonitoringData() {
    this.dataSource = new MatTableDataSource<any>([]);

    if (
      this.monitorizacionForm.value.start &&
      this.monitorizacionForm.value.end &&
      this.monitorizacionForm.get('sujeto')?.value?.id_tipo &&
      this.monitorizacionForm.get('transaction')?.value?.id_trans
    ) {
      const sujeto = this.monitorizacionForm.get('sujeto')?.value;

      // Formatear las fechas
      this.monitorizacionForm.value.fecha_ini =
        this.dateFormatterPipe.transform(
          this.monitorizacionForm.value.start,
          'tostring'
        ) + ' 00:00:00';
      this.monitorizacionForm.value.fecha_fin =
        this.dateFormatterPipe.transform(
          this.monitorizacionForm.value.end,
          'tostring'
        ) + ' 23:59:59';

      // V2: Columnas genéricas para todos los tipos
      this.columnasVisibles = this.columnasV2.map((col) => ({
        ...col,
        label: this.translate.instant(col.label)
      }));

      switch (sujeto?.id_tipo) {
        case 1: // Seguro
          this.getSeguroData();
          break;
        case 2: // Configuración
          this.getConfData();
          break;
        case 3: // Educación
          this.getEducacionData();
          break;
        case 4: // Ingresos y gastos
          this.getIngresosGastosData();
          break;
        case 5: // Personas (incluye alumno, tutor, profesor, socio, asegurado)
          this.getPersonasData();
          break;
      }
    }
  }

  // V2: Método genérico para procesar respuesta de monitorización
  private processMonitorizacionResponse(requestResponse: any) {
    if (!requestResponse?.error) {
      // Procesar datos para traducir concepto y añadir accion_traducida
      const processedData = (requestResponse?.data || []).map((item: any) => ({
        ...item,
        accion_traducida: this.translate.instant(item.concepto)
      }));
      this.dataSource.data = processedData;
      setTimeout(() => {
        this.dataSource.paginator = this.monitorPaginator;
        this.dataSource.sort = this.sort;
        this.dataSource._updateChangeSubscription();
        this.cd.detectChanges();
      }, 0);
      this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
      this.cd.markForCheck();
    } else if (requestResponse?.error && requestResponse?.status == 404) {
      this.dataSource.data = [];
      this.cd.markForCheck();
    }
  }

  getSeguroData() {
    this._monitorizacionService
      .getSeguroData(this.monitorizacionForm.value)
      .subscribe((res: any) => this.processMonitorizacionResponse(res));
  }

  getConfData() {
    this._monitorizacionService
      .getConfData(this.monitorizacionForm.value)
      .subscribe((res: any) => this.processMonitorizacionResponse(res));
  }

  getEducacionData() {
    this._monitorizacionService
      .getEducacionData(this.monitorizacionForm.value)
      .subscribe((res: any) => this.processMonitorizacionResponse(res));
  }

  getIngresosGastosData() {
    this._monitorizacionService
      .getIngresosYGastosData(this.monitorizacionForm.value)
      .subscribe((res: any) => this.processMonitorizacionResponse(res));
  }

  getPersonasData() {
    this._monitorizacionService
      .getPersonasData(this.monitorizacionForm.value)
      .subscribe((res: any) => this.processMonitorizacionResponse(res));
  }

  // V2: Abrir dialog de detalle de monitorización
  openMonitorDetail(record: any) {
    const dialogData: MonitorizacionDetailData = {
      operation_type: record.operation_type,
      concepto: record.concepto,
      fecha: record.fecha,
      usuario: record.usuario,
      info_registro: record.info_registro,
      tabori: record.tabori,
      cambios_json: record.cambios_json
    };

    this.dialog.open(MonitorizacionDetailDialogComponent, {
      data: dialogData,
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'monitorizacion-detail-dialog'
    });
  }

  get displayedColumns(): string[] {
    return this.columnasVisibles
      .filter((col) => col.visible)
      .map((col) => col.key);
  }

  onDeactivateMyAdmin() {
    Swal.fire({
      icon: 'warning',
      title: this.translate.instant('DESACTIVAR_ADMIN_TITULO'),
      html: `
        <div class="text-left">
          <p class="mb-3 text-amber-600 font-semibold">${this.translate.instant('DESACTIVAR_ADMIN_ADVERTENCIA')}</p>
          <p class="text-gray-600">${this.translate.instant('DESACTIVAR_ADMIN_REDIRECCION')}</p>
        </div>
      `,
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER'),
      confirmButtonColor: '#d97706'
    }).then((result) => {
      if (result.isConfirmed) {
        this._userService
          .deactivateAdmin({ id_persona: this.usr.id_persona })
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('ADMIN_DESACTIVADO_EXITO'),
                showConfirmButton: false,
                timer: 1200
              }).then(() => {
                this._indexedDBService.clearLocalForage();
                this._router.navigate(['/auth/login']);
              });
            } else if (
              requestResponse?.error &&
              requestResponse?.message === 'ADMIN_UNICO_NO_DESACTIVABLE'
            ) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ADMIN_UNICO_NO_DESACTIVABLE'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            }
          });
      }
    });
  }

  onActivateAdmin(usuario: any) {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('ACTIVAR_ADMIN_TITULO'),
      text: this.translate.instant('ACTIVAR_ADMIN_CONFIRMACION'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER'),
      confirmButtonColor: '#16a34a'
    }).then((result) => {
      if (result.isConfirmed) {
        this._userService
          .activateAdmin({ id_persona: usuario.id_persona })
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('ADMIN_ACTIVADO_EXITO'),
                showConfirmButton: false,
                timer: 1500
              });
              usuario.is_admin = 1;
              this.cd.markForCheck();
              this.getAllUsers();
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            }
          });
      }
    });
  }

  onDeactivateAdmin(usuario: any) {
    Swal.fire({
      icon: 'warning',
      title: this.translate.instant('DESACTIVAR_ADMIN_TITULO'),
      text: this.translate.instant('DESACTIVAR_ADMIN_ADVERTENCIA'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER'),
      confirmButtonColor: '#d97706'
    }).then((result) => {
      if (result.isConfirmed) {
        this._userService
          .deactivateAdmin({ id_persona: usuario.id_persona })
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('ADMIN_DESACTIVADO_EXITO'),
                showConfirmButton: false,
                timer: 1500
              });
              usuario.is_admin = 0;
              this.cd.markForCheck();
              this.getAllUsers();
            } else if (
              requestResponse?.error &&
              requestResponse?.message === 'ADMIN_UNICO_NO_DESACTIVABLE'
            ) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ADMIN_UNICO_NO_DESACTIVABLE'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            }
          });
      }
    });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }

  openCreateUserDialog() {
    const dialogRef = this.dialog.open(CreateUserDialogComponent, {
      width: '700px',
      maxWidth: '95vw',
      maxHeight: '90vh'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Reload users list after creating a new user
        this.getAllUsers();
      }
    });
  }
}
