import { CommonModule, NgIf } from '@angular/common';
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
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { Persona } from 'src/app/dbinterfaces/persona';
import { AuthenticationService } from 'src/app/services/api/authentication.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import Swal from 'sweetalert2';
import * as localforage from 'localforage';
import { ConfigService } from 'src/app/services/other/config.service';
import { RecaptchaModule, ReCaptchaV3Service } from 'ng-recaptcha';
import { RecaptchaConfigService } from 'src/app/services/api/recaptcha-config.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'lockscreen',
  templateUrl: './lockscreen.component.html',
  styleUrls: ['./lockscreen.component.scss'],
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
    TranslateModule,
    RecaptchaModule
  ],
  providers: [AuthenticationService, ReCaptchaV3Service],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LockscreenComponent implements OnInit {
  form: FormGroup;
  visible = false;
  inputType = 'password';
  persona: Persona;
  public is_usr: boolean;
  public is_admin: boolean;
  public is_studient: boolean;
  public is_tutor: boolean;
  public is_teacher: boolean;
  public is_partner: boolean;
  public is_insured: boolean;

  // Captcha
  @ViewChild('captcha') captchaRef: any;
  captchaResuelto: boolean = false;

  /**
   * Cuando true, se muestra el widget v2 como fallback porque la validación v3
   * no superó el score esperado en el backend o no hay site key v3 configurada.
   */
  public showV2Fallback: boolean = false;

  /** Site key pública de reCAPTCHA v2 para el fallback. */
  public recaptchaV2SiteKey: string = '';

  /** Evita ejecuciones simultáneas del flujo de desbloqueo. */
  private _unlocking: boolean = false;

  // 2FA
  otp: string[] = ['', '', '', '', '', ''];
  awaiting2fa = false;
  awaiting2faSetup = false;
  Setup2faComplete = true;
  qrCodeUrl: string = '';
  qrString: string = '';
  otpSecret: string = '';
  login_data: any;

  constructor(
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private _indexedDBService: IndexedDBService,
    private _authenticationService: AuthenticationService,
    private translate: TranslateService,
    private _router: Router,
    public _configService: ConfigService,
    private _recaptchaV3: ReCaptchaV3Service,
    private _recaptchaConfig: RecaptchaConfigService
  ) {
    this.form = this.fb.group({
      password: ['', Validators.required],
      otp: this.fb.array(['', '', '', '', '', ''])
    });

    this.persona = new Persona(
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
      '1',
      true,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null
    );
  }
  ngOnInit(): void {
    this.getUsrInfo();
    this.getUsrOtherInfo();
    this.recaptchaV2SiteKey = this._recaptchaConfig.siteKeyV2;

    // Forzar carga del script de Google reCAPTCHA v3 al abrir la página para que el
    // badge sea visible inmediatamente. Sin este execute() inicial, ng-recaptcha solo
    // inyecta el script al primer click en "Desbloquear", y el badge no aparece antes.
    if (this._recaptchaConfig.siteKeyV3) {
      this._recaptchaV3.execute('pageload').subscribe({
        next: () => {},
        error: () => {}
      });
    }
  }

  getUsrInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.persona.id_persona = String(value)));
    this._indexedDBService
      .getUsrName()
      .subscribe((value) => (this.persona.nombre = value));
    this._indexedDBService
      .getUsrEmail()
      .subscribe((value) => (this.persona.email = value));
    this._indexedDBService
      .getUsrFoto()
      .subscribe((value) => (this.persona.foto = value));
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((value) => (this.is_usr = value));
    this._indexedDBService
      .getUsrIsAdmin()
      .subscribe((value) => (this.is_admin = value));
    this._indexedDBService
      .getUsrIsStudient()
      .subscribe((value) => (this.is_studient = value));
    this._indexedDBService
      .getUsrIsTutor()
      .subscribe((value) => (this.is_tutor = value));
    this._indexedDBService
      .getUsrIsTeacher()
      .subscribe((value) => (this.is_teacher = value));
    this._indexedDBService
      .getUsrIsPartner()
      .subscribe((value) => (this.is_partner = value));
    this._indexedDBService
      .getUsrIsInsured()
      .subscribe((value) => (this.is_insured = value));
  }

  toggleVisibility() {
    this.visible = !this.visible;
    this.inputType = this.visible ? 'text' : 'password';
    this.cd.markForCheck();
  }

  onCaptchaResolved(token: string) {
    this.captchaResuelto = !!token;
    (this.persona as any).captcha = token;
  }

  async unlockScreen() {
    if (this.form.get('password')?.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Si estamos en fallback v2, el widget debe estar resuelto.
    if (this.showV2Fallback && !this.captchaResuelto) {
      this.form.markAllAsTouched();
      return;
    }

    if (this._unlocking) {
      return;
    }
    this._unlocking = true;

    try {
      let captchaVersion: 'v2' | 'v3' = 'v2';
      let captchaToken: string = '';

      if (this.showV2Fallback) {
        captchaVersion = 'v2';
        captchaToken = (this.persona as any).captcha || '';
      } else {
        const v3Token = await this.executeRecaptchaV3();
        if (v3Token) {
          captchaVersion = 'v3';
          captchaToken = v3Token;
        } else {
          this.activateV2Fallback();
          return;
        }
      }

      this.persona.pass = this.form.get('password')?.value;
      (this.persona as any).aux1 = 'login';
      (this.persona as any).captcha = captchaToken;
      (this.persona as any).captcha_version = captchaVersion;
      (this.persona as any).captcha_action = 'login';

      this._authenticationService.authenticate(this.persona).subscribe(
        async (requestResponse: any) => {
          if (requestResponse.error) {
            if (
              captchaVersion === 'v3' &&
              requestResponse?.data?.fallback_to_v2
            ) {
              this.activateV2Fallback();
              return;
            }

            if ([400, 401, 403].includes(requestResponse?.status)) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                showConfirmButton: true
              });
              if (captchaVersion === 'v2') {
                this.captchaResuelto = false;
                try {
                  this.captchaRef?.reset?.();
                } catch {}
              }
              return;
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

          this.login_data = requestResponse.data;
          await this._indexedDBService.setToken(this.login_data.token);

          if (requestResponse?.message === '2FA_SETUP_REQUIRED') {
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
            this.awaiting2fa = true;
            this.awaiting2faSetup = false;
            this.Setup2faComplete = true;
            this.cd.markForCheck();
            return;
          }

          this.continueUnlockAfter2faSuccess();
        },
        (error) => {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('ERROR_CONTACT_ADMIN'),
            showConfirmButton: true
          });
        }
      );
    } finally {
      this._unlocking = false;
    }
  }

  /**
   * Ejecuta reCAPTCHA v3 y devuelve el token, o null si no se puede usar.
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
   * Activa el fallback a reCAPTCHA v2 (widget visible, exige clic manual).
   */
  private activateV2Fallback() {
    this.showV2Fallback = true;
    this.captchaResuelto = false;
    (this.persona as any).captcha = '';
    this.cd.markForCheck();
  }

  continueUnlockAfter2faSuccess() {
    if (this.login_data?.token) {
      localforage
        .setItem('token', this.login_data.token)
        .then((value: string) => {
          if (value && value.length > 0) {
            if (
              (this.login_data.e_licenced ||
                this.login_data.s_licenced ||
                this.login_data.a_licenced ||
                this.login_data.i_licenced) &&
              (this.login_data.is_usr == 'true' ||
                this.login_data.is_admin == 'true')
            ) {
              this._router.navigate([
                'layoutapp/dashboards/dashboardprincipal'
              ]);
            } else if (
              this.login_data.a_licenced &&
              this.login_data.is_insured == 'true'
            ) {
              this._router.navigate(['/asegurados/renovarasegurado']);
            } else if (
              this.login_data.e_licenced &&
              this.login_data.is_teacher == 'true'
            ) {
              this._router.navigate(['/alumnos/reportarasistencia']);
            } else if (
              this.login_data.s_licenced &&
              this.login_data.is_partner == 'true'
            ) {
              this._router.navigate(['/socios/pagocuotasocios']);
            } else {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant('AVISO'),
                text: this.translate.instant('TEMPORALMENTE_FUERA_SERVICIO'),
                showConfirmButton: true
              });
            }
          }
        });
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
      .activate2fa(Number(this.persona.id_persona), code, this.otpSecret)
      .subscribe({
        next: (requestResponse) => {
          if (requestResponse.error) {
            this.clearOtpInputs();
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
            this.continueUnlockAfter2faSuccess();
          });
        }
      });
  }

  verificarCodigo2fa(): void {
    const code = this.otp.join('');
    this._authenticationService
      .verify2faCode(code, Number(this.persona.id_persona))
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          this.clearOtpInputs();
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

        this.continueUnlockAfter2faSuccess();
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
    this.otp = ['', '', '', '', '', ''];
    const newArray = this.fb.array(
      Array.from({ length: 6 }, () => this.fb.control('', Validators.required))
    );
    this.form.setControl('otp', newArray);
    this.cd.markForCheck();
  }

  copiarCodigo(): void {
    navigator.clipboard.writeText(this.qrCodeUrl);
  }

  // Retrieves the image URL for an insurance holder
  getImageUrl() {
    return this.persona.foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${this.persona.foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  // Handles image loading errors
  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }
}
