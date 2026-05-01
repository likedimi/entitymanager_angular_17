import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit
} from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';
import { QuillEditorComponent } from 'ngx-quill';
import { TipoDestinatarioSelectorComponent } from 'src/app/layouts/reusables/tipo-destinatario-selector/tipo-destinatario-selector.component';
import { DestinatarioSelectorComponent } from '../../reusables/destinatario-selector/destinatario-selector.component';
import { PersonaSelectorComponent } from '../../reusables/persona-selector/persona-selector.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { MessageFormatterService } from 'src/app/services/other/messageformatter.service';
import { ComunicadoService } from 'src/app/services/api/comunicado.service';

@Component({
  selector: 'notificaciones',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './notificaciones.component.html',
  styleUrl: './notificaciones.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ComunicadoService],
  imports: [
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatTooltipModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutContentDirective,
    NgIf,
    NgSwitch,
    NgSwitchCase,
    QuillEditorComponent,
    TipoDestinatarioSelectorComponent,
    DestinatarioSelectorComponent,
    PersonaSelectorComponent,
    FontAwesomeModule
  ]
})
export class EnviarComunicadoComponent implements OnInit {
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  crumbs: string[] = [
    this.translate.instant('COMUNICACION'),
    this.translate.instant('ENVIAR_COMUNICADO')
  ];

  faWhatsapp = faWhatsapp;

  tipoDestinatario: any = {
    id_tipo: 1,
    tipo: this.translate.instant('PERSONA_REGISTRADA')
  };

  // Formulario reactivo
  form = this.fb.group({
    tipo_destinatarios: null,
    destinatarios: null,
    enviar_whatsapp: [
      { value: false, disabled: this.tipoDestinatario?.id_tipo == 2 }
    ],
    enviar_email: [false],
    enviar_push: [false],
    asunto: ['', Validators.required],
    cuerpo_mensaje: ['', Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private _comunicadoService: ComunicadoService,
    private _messageFormatterService: MessageFormatterService
  ) {}

  ngOnInit(): void {
    this.form.get('tipo_destinatarios')!.setValue({
      id_tipo: 1,
      tipo: this.translate.instant('PERSONA_REGISTRADA')
    });
    this.cd.markForCheck();

    // Ya no necesitamos suscribirnos a cambios del checkbox de email
    // porque el asunto ahora es obligatorio para todos los canales
  }

  onTipoDestinatarioSelected(tipo: any) {
    this.tipoDestinatario = tipo;
    this.cd.markForCheck();
  }

  enviarComunicado(): void {
    const formValue: any = this.form.getRawValue();

    // 1. Confirmar con el usuario
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        // 2. Construir el objeto de datos base
        const jsonData: any = {
          tipo_destinatarios: formValue?.tipo_destinatarios?.id_tipo,
          destinatarios:
            formValue?.tipo_destinatarios?.id_tipo === 1
              ? formValue.destinatarios?.id_persona
              : formValue.destinatarios?.id_tipo,
          enviar_whatsapp: formValue.enviar_whatsapp ? 1 : 0,
          enviar_email: formValue.enviar_email ? 1 : 0,
          enviar_push: formValue.enviar_push ? 1 : 0,
          asunto: formValue.asunto
        };

        jsonData.cuerpo_mensaje = null;
        jsonData.cuerpo_mensaje_whatsapp = null;

        // 3. Preparar el cuerpo del mensaje para cada canal.
        // Para email y push, usamos el HTML sanitizado.
        if (formValue.enviar_email || formValue.enviar_push) {
          jsonData.cuerpo_mensaje = formValue.cuerpo_mensaje;
        }

        // Para WhatsApp, usamos el formato de texto plano.
        // Se añade como un campo separado para no sobreescribir el HTML.
        if (formValue.enviar_whatsapp) {
          jsonData.cuerpo_mensaje_whatsapp =
            this._messageFormatterService.toWhatsApp(formValue.cuerpo_mensaje);
        }

        this._comunicadoService
          .insertComunicado(jsonData)
          .subscribe((requestResponse: any) => {
            if (requestResponse.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                showCancelButton: false,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              return;
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant(requestResponse?.title),
              text: this.translate.instant(requestResponse?.message),
              showConfirmButton: false,
              timer: 1200
            });
          });
      }
    });
  }
}
