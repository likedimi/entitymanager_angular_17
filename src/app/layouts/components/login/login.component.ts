import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule, NgIf } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import Swal from 'sweetalert2';
import { AuthenticationService } from '../../../services/api/authentication.service';
import { IndexedDBService } from '../../../services/other/indexeddb.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MailService } from 'src/app/services/api/mail.service';
import { VexConfigService } from '@vex/config/vex-config.service';
import { DispositivoService } from 'src/app/services/api/dispositivo.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { RecaptchaModule, ReCaptchaV3Service } from 'ng-recaptcha';
import { RecaptchaConfigService } from 'src/app/services/api/recaptcha-config.service';
import { firstValueFrom } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * LoginComponent handles the user authentication process.
 * It provides a form for users to enter their credentials and manages the login flow,
 * including validation, authentication, and redirection based on user roles and privileges.
 *
 * Features:
 * - User credential input with validation.
 * - Integration with authentication service for login.
 * - Management of user roles, privileges, and licensing.
 * - Notifications and alerts for various states (e.g., expired licenses, account activation).
 * - Multilingual support with translation service.
 */
@Component({
  selector: 'vex-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    NgIf,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    RouterLink,
    TranslateModule,
    RecaptchaModule
  ],
  providers: [
    AuthenticationService,
    MailService,
    DispositivoService,
    ReCaptchaV3Service
  ]
})
export class LoginComponent implements OnInit {
  /**
   * Holds the user's credentials.
   */
  public persona: any = {
    email: '',
    pass: '',
    id_persona: 0,
    captcha: '',
    aux1: 'login'
  };

  /**
   * Stores the login data returned by the authentication service.
   */
  public login_data: any;

  /**
   * Stores the text direction for UI elements.
   */
  public txtDir: string | undefined;

  /**
   * The reactive form for the login process, including email and password fields.
   */
  public form = this.fb.group({
    email: ['', Validators.required],
    password: ['', Validators.required],
    otp: this.fb.array(['', '', '', '', '', ''])
  });

  /**
   * Controls the visibility of the password input field.
   */
  inputType = 'password';
  visible = false;

  otp: string[] = ['', '', '', '', '', ''];
  awaiting2fa = false;
  awaiting2faSetup = false;
  Setup2faComplete = true;
  qrCodeUrl: string = '';
  qrString: string = '';
  otpSecret: string = '';
  tempToken: string = '';
  @ViewChild('captcha') captchaRef: any;
  captchaResuelto: boolean = false;

  /**
   * Cuando true, se fuerza al usuario a resolver el widget de reCAPTCHA v2
   * (click “No soy un robot”). Se activa si la validación v3 no supera el
   * umbral de score en el backend o si no hay site key v3 configurada.
   */
  public showV2Fallback: boolean = false;

  /** Site key pública de reCAPTCHA v2 para el fallback. */
  public recaptchaV2SiteKey: string = '';

  /** Evita ejecuciones simultáneas del flujo de login. */
  private _loggingIn: boolean = false;

  /**
   * Creates an instance of LoginComponent.
   * @param router Angular router for navigation.
   * @param fb FormBuilder for creating reactive forms.
   * @param cd ChangeDetectorRef for manual change detection.
   * @param _authenticationService Service for handling authentication.
   * @param _indexedDBService Service for interacting with IndexedDB.
   * @param translate TranslateService for multilingual support.
   * @param _router Angular router (redundant, could use `router` instead).
   * @param _mailService Service for handling email operations.
   */
  constructor(
    private router: Router,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private _authenticationService: AuthenticationService,
    private _indexedDBService: IndexedDBService,
    private _permissionService: PermissionService,
    private translate: TranslateService,
    private _router: Router,
    private _mailService: MailService,
    private _vexConfigService: VexConfigService,
    private _dispositivoService: DispositivoService,
    private _recaptchaV3: ReCaptchaV3Service,
    private _recaptchaConfig: RecaptchaConfigService
  ) {}

  /**
   * Initializes the component. Subscribes to form value changes to update the persona object,
   * and loads the reCAPTCHA v3 site key from configuration.
   */
  ngOnInit(): void {
    this.form.valueChanges.subscribe((value) => {
      this.persona.email = value.email;
      this.persona.pass = value.password;
    });

    this.recaptchaV2SiteKey = this._recaptchaConfig.siteKeyV2;

    // Forzar carga del script de Google reCAPTCHA v3 al abrir la página para que el
    // badge sea visible inmediatamente. Sin este execute() inicial, ng-recaptcha solo
    // inyecta el script al primer click en "Login", y el badge no aparece antes.
    if (this._recaptchaConfig.siteKeyV3) {
      this._recaptchaV3.execute('pageload').subscribe({
        next: () => {},
        error: () => {}
      });
    }
  }

  onKeydown(event) {
    if (
      event.key === 'Enter' &&
      this.persona &&
      this.persona.email.length > 0 &&
      this.persona.pass.length > 0
    ) {
      this.login();
    }
  }

  /**
   * Handles the login process. Intenta validar el usuario con reCAPTCHA v3
   * de forma silenciosa. Si el backend responde que el score es bajo (campo
   * data.fallback_to_v2), revela el widget de reCAPTCHA v2 y espera a que el
   * usuario lo resuelva para reintentar con la versión v2.
   */
  async login() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Si ya estamos en fallback v2, el usuario debe resolver el widget.
    if (this.showV2Fallback && !this.captchaResuelto) {
      this.form.markAllAsTouched();
      return;
    }

    if (this._loggingIn) {
      return;
    }
    this._loggingIn = true;

    try {
      let captchaVersion: 'v2' | 'v3' = 'v2';
      let captchaToken: string = '';

      if (this.showV2Fallback) {
        // Segundo intento: usamos el token v2 ya resuelto manualmente por el usuario.
        captchaVersion = 'v2';
        captchaToken = this.persona.captcha;
      } else {
        // Primer intento: ejecutar v3 silenciosamente.
        const v3Token = await this.executeRecaptchaV3();
        if (v3Token) {
          captchaVersion = 'v3';
          captchaToken = v3Token;
        } else {
          // Sin site key v3 o error de carga: activar v2 directamente.
          this.activateV2Fallback();
          return;
        }
      }

      this.persona.captcha = captchaToken;
      this.persona.captcha_version = captchaVersion;
      this.persona.captcha_action = 'login';

      this._authenticationService.authenticate(this.persona).subscribe(
        async (requestResponse: any) => {
          if (requestResponse.error) {
            // Caso especial: v3 no superó el score. Mostramos v2.
            if (
              captchaVersion === 'v3' &&
              requestResponse?.data?.fallback_to_v2
            ) {
              this.activateV2Fallback();
              return;
            }

            // Rate limiting — cuenta o IP bloqueada temporalmente (HTTP 429)
            if (requestResponse?.status === 429) {
              const retryMinutes = requestResponse?.data?.retry_minutes ?? 15;
              const messageKey =
                requestResponse?.message === 'IP_BLOQUEADA_TEMPORALMENTE'
                  ? 'IP_BLOQUEADA_TEMPORALMENTE'
                  : 'CUENTA_BLOQUEADA_TEMPORALMENTE';
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant('DEMASIADOS_INTENTOS'),
                html: this.translate.instant(messageKey, {
                  minutes: retryMinutes
                }),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              this.resetCaptcha(captchaVersion);
              return;
            }

            // Intentos restantes — aviso al usuario
            const remaining = requestResponse?.data?.remaining_attempts;
            if (remaining != null && remaining > 0 && remaining <= 3) {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant(requestResponse?.title),
                html:
                  this.translate.instant('USUARIO_PASS_INCORRECTO') +
                  '<br><br><small>' +
                  this.translate.instant('INTENTOS_RESTANTES', {
                    attempts: remaining
                  }) +
                  '</small>',
                showConfirmButton: true
              });
              this.resetCaptcha(captchaVersion);
              return;
            }

            if ([400, 401, 403].includes(requestResponse?.status)) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                showConfirmButton: true
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR_MAYUS'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true
              });
            }

            this.resetCaptcha(captchaVersion);
            return;
          }

          this.login_data = requestResponse.data;
          await this._indexedDBService.setToken(this.login_data.token);

          if (requestResponse?.message === '2FA_SETUP_REQUIRED') {
            this.persona.id_persona = this.login_data?.id_persona;
            this.qrCodeUrl = this.login_data?.qr;
            this.qrString = this.login_data?.qrString;
            this.otpSecret = this.login_data?.secret;
            this.awaiting2faSetup = true;
            this.Setup2faComplete = false;
            this.awaiting2fa = false;
            this.cd.markForCheck();
            return;
          }

          if (requestResponse?.message === '2FA_REQUIRED') {
            this.persona.id_persona = this.login_data?.id_persona;
            this.awaiting2fa = true;
            this.awaiting2faSetup = false;
            this.Setup2faComplete = true;
            this.cd.markForCheck();
            return;
          }

          this.continueLoginAfter2faSuccess();
        },
        (error) => {}
      );
    } finally {
      this._loggingIn = false;
    }
  }

  /**
   * Ejecuta reCAPTCHA v3 y devuelve el token. Devuelve null si no hay site key
   * configurada o si ocurre cualquier error de red/carga de Google.
   */
  private async executeRecaptchaV3(): Promise<string | null> {
    if (!this._recaptchaConfig.siteKeyV3) {
      return null;
    }
    try {
      const token = await firstValueFrom(this._recaptchaV3.execute('login'));
      return token || null;
    } catch {
      return null;
    }
  }

  /**
   * Activa el modo fallback a reCAPTCHA v2: muestra el widget y exige al usuario
   * que lo resuelva manualmente antes de reintentar el login.
   */
  private activateV2Fallback() {
    this.showV2Fallback = true;
    this.captchaResuelto = false;
    this.persona.captcha = '';
    this.cd.markForCheck();
  }

  /**
   * Resetea el captcha v2 si es necesario tras un intento fallido.
   */
  private resetCaptcha(captchaVersion: 'v2' | 'v3') {
    if (captchaVersion === 'v2') {
      this.captchaResuelto = false;
      try {
        this.captchaRef?.reset?.();
      } catch {}
    }
  }

  continueLoginAfter2faSuccess() {
    if (this.login_data?.token) {
      if (this.login_data && !this.login_data.code) {
        this.login_data = this.login_data;
        this._indexedDBService.setSubdomain(this.login_data.subdomain);
        this._indexedDBService.setAppLang(this.login_data.lang);
        this.translate.use(this.login_data.lang);

        this.saveLicence(
          this.login_data.e_licenced == 'true',
          this.login_data.s_licenced == 'true',
          this.login_data.a_licenced == 'true',
          this.login_data.i_licenced == 'true'
        );

        if (
          this.login_data.e_expiration_days > 0 ||
          this.login_data.s_expiration_days > 0 ||
          this.login_data.a_expiration_days > 0 ||
          this.login_data.i_expiration_days > 0
        ) {
          let display_e_warning = false,
            display_s_warning = false,
            display_a_warning = false,
            display_i_warning = false;

          if (
            this.login_data.e_licence == 'true' &&
            this.login_data.display_e_warning == 'true'
          )
            display_e_warning = true;
          if (
            this.login_data.s_licence == 'true' &&
            this.login_data.display_s_warning == 'true'
          )
            display_s_warning = true;
          if (
            this.login_data.a_licence == 'true' &&
            this.login_data.display_a_warning == 'true'
          )
            display_a_warning = true;
          if (
            this.login_data.i_licence == 'true' &&
            this.login_data.display_i_warning == 'true'
          )
            display_i_warning = true;

          if (
            (display_e_warning ||
              display_s_warning ||
              display_a_warning ||
              display_i_warning) &&
            this.login_data.is_usr == 'true'
          ) {
            let message = '';
            if (
              this.login_data.e_expiration_days >= 0 &&
              this.login_data.e_expiration_days <= 15
            ) {
              message += `${this.translate.instant('LICENCIA_EDUCACION')}: ${this.login_data.e_expiration_days} ${this.translate.instant('DIAS')}<br>`;
            }

            if (
              this.login_data.s_expiration_days >= 0 &&
              this.login_data.s_expiration_days <= 15
            ) {
              message += `${this.translate.instant('LICENCIA_SOCIOS')}: ${this.login_data.s_expiration_days} ${this.translate.instant('DIAS')}<br>`;
            }

            if (
              this.login_data.a_expiration_days >= 0 &&
              this.login_data.a_expiration_days <= 15
            ) {
              message += `${this.translate.instant('LICENCIA_ASEGURADOS')}: ${this.login_data.a_expiration_days} ${this.translate.instant('DIAS')}<br>`;
            }

            if (
              this.login_data.i_expiration_days >= 0 &&
              this.login_data.i_expiration_days <= 15
            ) {
              message += `${this.translate.instant('LICENCIA_INGRESOS_GASTOS')}: ${this.login_data.i_expiration_days} ${this.translate.instant('DIAS')}`;
            }

            Swal.fire({
              title: this.translate.instant('CADUCIDAD_DE_LICENIAS'),
              html: message,
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            }).then((result) => {
              if (result.isConfirmed) {
                this.continueLogin();
              }
            });
          } else {
            this.continueLogin();
          }
        } else {
          if (this.login_data.is_usr == 'true') {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ADVERTENCIA'),
              text: this.translate.instant('LICENCIA_EXPIRADA'),
              showConfirmButton: true
            });
          } else {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('ADVERTENCIA'),
              text: this.translate.instant('TEMPORALMENTE_FUERA_SERVICIO'),
              showConfirmButton: true
            });
          }
        }
      }
    }
  }

  mostrarInputCodigo(): void {
    this.awaiting2faSetup = false;
    this.awaiting2fa = true;
    const otpArray = this.fb.array(
      Array.from({ length: 6 }, () => this.fb.control('', Validators.required))
    );

    this.form.setControl('otp', otpArray);
  }

  get otpFormArray(): FormArray {
    return this.form.get('otp') as FormArray;
  }

  finalizarSetup2fa(): void {
    const code = this.otp.join('');

    if (code.length !== 6 || !this.otpSecret || !this.persona.id_persona) {
      Swal.fire({
        icon: 'error',
        title: this.translate.instant('ERROR_MAYUS'),
        text: this.translate.instant('CODIGO_INCORRECTO_O_DATOS_INCORRECTOS'),
        showConfirmButton: true
      });
      return;
    }

    this._authenticationService
      .activate2fa(this.persona.id_persona, code, this.otpSecret)
      .subscribe({
        next: (requestResponse) => {
          if (requestResponse.error) {
            this.clearOtpInputs();

            // Rate limiting — cuenta bloqueada temporalmente (HTTP 429)
            if (requestResponse?.status === 429) {
              const retryMinutes = requestResponse?.data?.retry_minutes ?? 15;
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant('DEMASIADOS_INTENTOS'),
                html: this.translate.instant('CUENTA_BLOQUEADA_TEMPORALMENTE', {
                  minutes: retryMinutes
                }),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              return;
            }

            // Intentos restantes — aviso al usuario
            const remaining = requestResponse?.data?.remaining_attempts;
            if (remaining != null && remaining > 0 && remaining <= 3) {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant(requestResponse?.title),
                html:
                  this.translate.instant(requestResponse?.message) +
                  '<br><br><small>' +
                  this.translate.instant('INTENTOS_RESTANTES', {
                    attempts: remaining
                  }) +
                  '</small>',
                showConfirmButton: true
              });
              return;
            }

            if ([400, 401, 403].includes(requestResponse?.status)) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                showConfirmButton: true
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR_MAYUS'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true
              });
            }

            return;
          }

          this.awaiting2faSetup = false;
          this.awaiting2fa = true;
          Swal.fire({
            icon: 'success',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true
          }).then(() => {
            this.Setup2faComplete = true;
            this.continueLoginAfter2faSuccess();
          });
        }
      });
  }

  /**
   * Continues the login process after successful authentication.
   * Manages user privileges, licenses, and redirects based on the user's role.
   */
  continueLogin() {
    if (this.login_data.access == 0) {
      Swal.fire({
        position: 'top-end',
        icon: 'error',
        title: this.translate.instant('ERROR_MAYUS'),
        text: this.translate.instant('ACCESO_BLOQUEADO'),
        showConfirmButton: false,
        timer: 5000
      });
    } else if (this.login_data.activated_account == 0) {
      this.persona.id_persona = this.login_data.id_persona;
      this.persona.nombre = this.login_data.nombre;
      this.persona.email = this.login_data.email;
      this.persona.db = this.login_data.db;
      this.persona.aux1 = this.translate.instant('HOLA');
      this.persona.aux2 = this.translate.instant('VALIDACION_DE_CUENTA_CUERPO');
      this.persona.aux3 = this.translate.instant('ENLACE_DE_ACTIVACION');
      this.persona.aux4 = this.translate.instant('ATENTAMENTE');
      this.persona.aux5 = this.translate.instant('ACTIVAR_CUENTA');
      this._mailService.sendActivationAccountMail(this.persona).subscribe(
        (result: any) => {
          Swal.fire({
            icon: 'info',
            title: this.translate.instant('INFORMACION'),
            text: this.translate.instant('CUENTA_NO_ACTIVADA'),
            showConfirmButton: true
          });
        },
        (error) => {
          // Handle error here
        }
      );
    } else {
      this._indexedDBService.setUsrId(this.login_data.id_persona);
      this._indexedDBService.setUsrName(this.login_data.nombre);
      this._indexedDBService.setUsrFoto(this.login_data.foto);
      this._indexedDBService.setUsrEmail(this.login_data.email);
      this._indexedDBService.setUsrFechaAlta(this.login_data.fecha_alta);
      this._indexedDBService.setUsrFechaBaja(this.login_data.fecha_baja);
      this._indexedDBService.setModeloSeguro(this.login_data.modelo_seguro);

      this._indexedDBService.setUsrIsUsr(this.login_data.is_usr == 'true');
      this._indexedDBService.setUsrIsAdmin(this.login_data.is_admin == 'true');
      this._indexedDBService.setUsrIsStudient(
        this.login_data.is_studient == 'true'
      );
      this._indexedDBService.setUsrIsTutor(this.login_data.is_tutor == 'true');
      this._indexedDBService.setUsrIsTeacher(
        this.login_data.is_teacher == 'true'
      );
      this._indexedDBService.setUsrIsPartner(
        this.login_data.is_partner == 'true'
      );
      this._indexedDBService.setUsrIsInsured(
        this.login_data.is_insured == 'true'
      );

      this.setUsrStyles(this.login_data);

      this.setUsrPrivileges(this.login_data.privilegios);

      this.askNotificationPermission(
        this.login_data.id_persona,
        this.login_data.public_push_web_api
      );

      setTimeout(() => {
        if (
          (this.login_data.e_licenced ||
            this.login_data.s_licenced ||
            this.login_data.a_licenced ||
            this.login_data.i_licenced) &&
          (this.login_data.is_usr == 'true' ||
            this.login_data.is_admin == 'true')
        ) {
          this._router.navigate(['layoutapp/dashboards/dashboardprincipal']);
        } else if (
          this.login_data.e_licenced &&
          this.login_data.is_teacher == 'true'
        ) {
          this._router.navigate(['/layoutapp/educacion/reportarasistencia']);
        } else if (
          this.login_data.a_licenced &&
          this.login_data.is_insured == 'true'
        ) {
          this._router.navigate(['/layoutapp/pagos/asegurados']);
        } else if (
          this.login_data.s_licenced &&
          this.login_data.is_partner == 'true'
        ) {
          this._router.navigate(['/layoutapp/pagos/socios']);
        } else {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('TEMPORALMENTE_FUERA_SERVICIO')
          });
        }
      }, 0);
    }
  }

  verificarCodigo2fa(): void {
    const code = this.otp.join('');
    this._authenticationService
      .verify2faCode(code, this.persona.id_persona)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          this.clearOtpInputs();

          // Rate limiting — cuenta bloqueada temporalmente (HTTP 429)
          if (requestResponse?.status === 429) {
            const retryMinutes = requestResponse?.data?.retry_minutes ?? 15;
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('DEMASIADOS_INTENTOS'),
              html: this.translate.instant('CUENTA_BLOQUEADA_TEMPORALMENTE', {
                minutes: retryMinutes
              }),
              showConfirmButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
            return;
          }

          // Intentos restantes — aviso al usuario
          const remaining = requestResponse?.data?.remaining_attempts;
          if (remaining != null && remaining > 0 && remaining <= 3) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant(requestResponse?.title),
              html:
                this.translate.instant(requestResponse?.message) +
                '<br><br><small>' +
                this.translate.instant('INTENTOS_RESTANTES', {
                  attempts: remaining
                }) +
                '</small>',
              showConfirmButton: true
            });
            return;
          }

          if ([400, 401, 403].includes(requestResponse?.status)) {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant(requestResponse?.title),
              text: this.translate.instant(requestResponse?.message),
              showConfirmButton: true
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR_MAYUS'),
              text: this.translate.instant('ERROR_CONTACT_ADMIN'),
              showConfirmButton: true
            });
          }

          return;
        }

        this.continueLoginAfter2faSuccess();
      });
  }

  onOtpInput(event: any, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    if (!/^\d$/.test(value)) {
      this.otp[index] = '';
      return;
    }

    this.otp[index] = value;

    if (value && index < 5) {
      const next = document.getElementById(`otp-${index + 1}`) as HTMLElement;
      if (next) next.focus();
    }

    // Verificar si ya se han introducido los 6 dígitos
    const fullCode = this.otp.join('');
    if (fullCode.length === 6 && /^\d{6}$/.test(fullCode)) {
      if (!this.Setup2faComplete) this.finalizarSetup2fa();
      else this.verificarCodigo2fa();
    }
  }

  onOtpKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      if (this.otp[index] === '') {
        if (index > 0) {
          const prev = document.getElementById(
            `otp-${index - 1}`
          ) as HTMLElement;
          if (prev) prev.focus();
        }
      } else {
        this.otp[index] = '';
      }
    }
  }

  private clearOtpInputs(): void {
    // 1. Vaciar el array
    this.otp = ['', '', '', '', '', ''];

    // 2. (Opcional) Reinicializar el FormArray si lo usas
    const newArray = this.fb.array(
      Array.from({ length: 6 }, () => this.fb.control('', Validators.required))
    );
    this.form.setControl('otp', newArray);

    // 3. Forzar detección y devolver el foco a la primera caja
    this.cd.markForCheck();
  }

  onCaptchaResolved(token: string) {
    this.captchaResuelto = !!token;
    this.persona.captcha = token;
  }

  /**
   * Sets the user styles preferences loaded from database.
   * @param data contains the loaded user styles from database.
   */
  setUsrStyles(data: any) {
    this._indexedDBService
      .setVexLayout(data.layout === null ? 'apollo' : data.layout)
      .subscribe((value) => this._vexConfigService.setConfig(data.layout));

    this._indexedDBService
      .setVexColorScheme(data.colorScheme === null ? 'light' : data.colorScheme)
      .subscribe((value) =>
        this._vexConfigService.updateConfig({
          style: {
            colorScheme: data.colorScheme === null ? 'light' : data.colorScheme
          }
        })
      );

    this._indexedDBService
      .setVexThemeClassName(
        data.themeClassName === null ? 'vex-theme-default' : data.themeClassName
      )
      .subscribe((value) =>
        this._vexConfigService.updateConfig({
          style: {
            themeClassName:
              data.themeClassName === null
                ? 'vex-theme-default'
                : data.themeClassName
          }
        })
      );

    this._indexedDBService
      .setVexValue(data.value === null ? undefined : data.value)
      .subscribe(() => {
        this._indexedDBService
          .setVexUnit(data.unit === null ? undefined : data.unit)
          .subscribe(() => {
            this._vexConfigService.updateConfig({
              style: {
                borderRadius: { value: data.value, unit: data.unit }
              }
            });
          });
      });

    this._indexedDBService
      .setVexDirection(
        (data.direction === null || data.direction) === 'ltr' ? 'ltr' : 'rtl'
      )
      .subscribe((value) =>
        this._vexConfigService.updateConfig({
          direction:
            data.direction === null || data.direction === 'ltr' ? 'ltr' : 'rtl'
        })
      );

    this._indexedDBService
      .setVexToolbarPosition(
        data.toolbarPosition === null || data.toolbarPosition === 'fixed'
          ? 'fixed'
          : 'static'
      )
      .subscribe((value) =>
        this._vexConfigService.updateConfig({
          toolbar: {
            fixed:
              data.toolbarPosition === null || data.toolbarPosition === 'fixed'
                ? true
                : false
          }
        })
      );

    this._indexedDBService
      .setVexFooterVisible(
        data.footerVisible === null || data.footerVisible == 1 ? true : false
      )
      .subscribe((value) =>
        this._vexConfigService.updateConfig({
          footer: {
            visible:
              data.footerVisible === null || data.footerVisible == 1
                ? true
                : false
          }
        })
      );

    this._indexedDBService
      .setVexFooterPosition(
        data.footerPosition === null || data.footerPosition === 'fixed'
          ? 'fixed'
          : 'static'
      )
      .subscribe((value) =>
        this._vexConfigService.updateConfig({
          footer: {
            fixed:
              data.footerPosition === null || data.footerPosition === 'fixed'
                ? true
                : false
          }
        })
      );
  }

  askNotificationPermission(id_persona: number, public_push_web_api: string) {
    if ('Notification' in window && 'serviceWorker' in navigator) {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          navigator.serviceWorker.ready.then((registration) => {
            registration.pushManager.getSubscription().then((subscription) => {
              if (!subscription) {
                // El dispositivo no está suscrito, realizar la suscripción
                this.subscribeUserToPush(id_persona, public_push_web_api);
              } else {
                console.log('El dispositivo ya está suscrito.');
                // Aquí puedes actualizar la suscripción en tu base de datos si es necesario
              }
            });
          });
        } else {
          console.log('Permiso denegado para notificaciones');
        }
      });
    } else {
      console.log('Este navegador no soporta notificaciones');
    }
  }

  async subscribeUserToPush(id_persona: number, publicKeyB64Url: string) {
    // 1) Pedir permiso si hace falta
    if (Notification.permission !== 'granted') {
      const p = await Notification.requestPermission();
      if (p !== 'granted') throw new Error('Permiso denegado');
    }

    // 2) Esperar a que el SW esté listo
    const reg = await navigator.serviceWorker.ready;

    // 3) Desuscribir endpoint viejo (el que empieza con /fcm/send)
    const old = await reg.pushManager.getSubscription();
    if (old) {
      await old.unsubscribe();
      console.log('Old subscription removed');
    }

    // 4) Convertir la publicKey VAPID → Uint8Array
    const appKey = this.urlBase64ToUint8Array(publicKeyB64Url);

    // 5) Crear la nueva suscripción (ahora debe ser /wp/...)
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: appKey
    });

    // 6) Extraer claves y enviarlas al backend
    const p256dh = btoa(
      String.fromCharCode(...new Uint8Array(sub.getKey('p256dh')!))
    );
    const auth = btoa(
      String.fromCharCode(...new Uint8Array(sub.getKey('auth')!))
    );

    const subscriptionData = {
      id_persona,
      endpoint: sub.endpoint,
      p256dh,
      auth
    };

    this._dispositivoService
      .registerTokenNotificationPush(subscriptionData)
      .subscribe((requestResponse: any) => {});
  }

  copiarCodigo(): void {
    navigator.clipboard.writeText(this.qrCodeUrl);
  }

  urlBase64ToUint8Array(base64String: any) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const rawData = window.atob(base64);
    return new Uint8Array([...rawData].map((char) => char.charCodeAt(0)));
  }

  /**
   * Sets the user's privileges based on the provided string of privileges.
   * @param privilegios String representing the user's privileges.
   */
  setUsrPrivileges(privilegios: string) {
    this._permissionService.setPermission(
      'er',
      privilegios.substring(0, 1) == '1'
    );
    this._permissionService.setPermission(
      'ew',
      privilegios.substring(1, 2) == '1'
    );
    this._permissionService.setPermission(
      'eu',
      privilegios.substring(2, 3) == '1'
    );
    this._permissionService.setPermission(
      'ed',
      privilegios.substring(3, 4) == '1'
    );

    this._permissionService.setPermission(
      'sr',
      privilegios.substring(4, 5) == '1'
    );
    this._permissionService.setPermission(
      'sw',
      privilegios.substring(5, 6) == '1'
    );
    this._permissionService.setPermission(
      'su',
      privilegios.substring(6, 7) == '1'
    );
    this._permissionService.setPermission(
      'sd',
      privilegios.substring(7, 8) == '1'
    );

    this._permissionService.setPermission(
      'ar',
      privilegios.substring(8, 9) == '1'
    );
    this._permissionService.setPermission(
      'aw',
      privilegios.substring(9, 10) == '1'
    );
    this._permissionService.setPermission(
      'au',
      privilegios.substring(10, 11) == '1'
    );
    this._permissionService.setPermission(
      'ad',
      privilegios.substring(11, 12) == '1'
    );

    this._permissionService.setPermission(
      'ir',
      privilegios.substring(12, 13) == '1'
    );
    this._permissionService.setPermission(
      'iw',
      privilegios.substring(13, 14) == '1'
    );
    this._permissionService.setPermission(
      'iu',
      privilegios.substring(14, 15) == '1'
    );
    this._permissionService.setPermission(
      'id',
      privilegios.substring(15, 16) == '1'
    );
  }

  /**
   * Saves the user's license status for different modules.
   * @param e_licenced Education module license status.
   * @param s_licenced Partners module license status.
   * @param a_licenced Insured module license status.
   * @param i_licenced Income and Expenses module license status.
   */
  saveLicence(
    e_licenced: boolean,
    s_licenced: boolean,
    a_licenced: boolean,
    i_licenced: boolean
  ) {
    this._indexedDBService.setELicenced(e_licenced);
    this._indexedDBService.setSLicenced(s_licenced);
    this._indexedDBService.setALicenced(a_licenced);
    this._indexedDBService.setILicenced(i_licenced);
  }

  /**
   * Toggles the visibility of the password input field.
   */
  toggleVisibility() {
    if (this.visible) {
      this.inputType = 'password';
      this.visible = false;
      this.cd.markForCheck();
    } else {
      this.inputType = 'text';
      this.visible = true;
      this.cd.markForCheck();
    }
  }
}
