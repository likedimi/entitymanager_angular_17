import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule, NgIf } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MailService } from 'src/app/services/api/mail.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * ForgotpassComponent handles the password recovery process.
 * It provides a form for users to enter their email and request a password recovery email.
 */
@Component({
  selector: 'vex-forgotpass',
  templateUrl: './forgotpass.component.html',
  styleUrls: ['./forgotpass.component.scss'],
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
    MatIconModule,
    RouterLink,
    TranslateModule
  ],
  providers: [MailService]
})
export class ForgotpassComponent implements OnInit {
  /**
   * Controls whether the info dialog is shown after email is sent.
   */
  public showInfoDialog = false;

  /**
   * The reactive form for the password recovery process.
   */
  public form = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  /**
   * Creates an instance of ForgotpassComponent.
   * @param fb FormBuilder for creating reactive forms.
   * @param cd ChangeDetectorRef for manual change detection.
   * @param translate TranslateService for multilingual support.
   * @param _mailService Service for handling email operations.
   * @param router Angular router for navigation.
   */
  constructor(
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private _mailService: MailService,
    private router: Router
  ) {}

  ngOnInit(): void {}

  /**
   * Sends the password recovery email.
   */
  sendRecoverPassEmail(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const data = {
      email: this.form.value.email,
      aux1: this.translate.instant('RECUPERACION_DE_CONTRASENYA'),
      aux2: this.translate.instant('HOLA'),
      aux3: this.translate.instant('RECUPERACION_DE_CONTRASENYA_CUERPO'),
      aux4: this.translate.instant('ENLACE_RECUPERACION_CONTRASENYA'),
      aux5: this.translate.instant('ATENTAMENTE')
    };

    this._mailService.sendRecoverPassEmail(data).subscribe(
      (requestResponse: any) => {
        console.log(requestResponse);
        if (!requestResponse?.error) {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            confirmButtonText: this.translate.instant('ACEPTAR'),
            showConfirmButton: true
          });
          return;
        }

        Swal.fire({
          icon: 'warning',
          title: this.translate.instant(requestResponse?.title),
          confirmButtonText: this.translate.instant('ACEPTAR'),
          showConfirmButton: true
        });
      },
      (error: any) => {
        this.showInfoDialog = true;
        this.cd.markForCheck();
      }
    );
  }
}
