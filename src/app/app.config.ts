import {
  ApplicationConfig,
  importProvidersFrom,
  CUSTOM_ELEMENTS_SCHEMA,
  APP_INITIALIZER
} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { appRoutes } from './app.routes';
import { provideAnimations } from '@angular/platform-browser/animations';
import {
  provideHttpClient,
  withInterceptorsFromDi,
  HttpClient,
  HTTP_INTERCEPTORS
} from '@angular/common/http';
import {
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  PreloadAllModules
} from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatNativeDateModule } from '@angular/material/core';
import { provideIcons } from './core/icons/icons.provider';
import { provideLuxon } from './core/luxon/luxon.provider';
import { provideVex } from '@vex/vex.provider';
import { provideNavigation } from './core/navigation/navigation.provider';
import { vexConfigs } from '@vex/config/vex-configs';
import { provideQuillConfig } from 'ngx-quill';
import {
  TranslateModule,
  TranslateLoader,
  TranslateService
} from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { IndexedDBService } from './services/other/indexeddb.service';
import { ConfigService } from './services/other/config.service';
import { OutboundInterceptorService } from './services/other/outboundinterceptor.service';
import { InboundInterceptorService } from './services/other/inboundinterceptor.service';
import { NgxSpinnerModule } from 'ngx-spinner';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SpinnerService } from './services/other/spinner.service';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE
} from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ThermalPrintModule } from 'ng-thermal-print';
import { PermissionService } from './services/other/permission.service';
import { Directionality } from '@angular/cdk/bidi';
import { CustomDirectionality } from './core/bidi/custom-directionality';
import { RECAPTCHA_V3_SITE_KEY } from 'ng-recaptcha';
import { RecaptchaConfigService } from './services/api/recaptcha-config.service';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY' // this is how your date will be parsed from Input
  },
  display: {
    dateInput: 'DD/MM/YYYY', // this is how your date will get displayed on the Input
    monthYearLabel: 'MMMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY'
  }
};

export function loadPermissions(permissionService: PermissionService) {
  return () => permissionService.loadPermissions();
}

export function loadLanguage(
  indexedDBService: IndexedDBService,
  translateService: TranslateService
) {
  return async () => {
    const savedLang = await indexedDBService.getAppLangAsync();
    if (savedLang) {
      translateService.use(savedLang);
    }
  };
}

/**
 * APP_INITIALIZER: carga la configuración base (urls del backend) y, acto seguido,
 * la site key pública de reCAPTCHA v3. Esto garantiza que RECAPTCHA_V3_SITE_KEY
 * tenga un valor correcto la primera vez que ReCaptchaV3Service se instancia.
 */
export function loadRecaptchaBootstrap(
  configService: ConfigService,
  recaptchaConfigService: RecaptchaConfigService
) {
  return async () => {
    try {
      await configService.loadConfig();
    } catch {
      // ConfigService se vuelve a cargar desde AppComponent como fallback.
    }
    await recaptchaConfigService.load();
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    importProvidersFrom(
      BrowserModule,
      MatDialogModule,
      MatBottomSheetModule,
      MatNativeDateModule,
      BrowserAnimationsModule,
      NgxSpinnerModule.forRoot({ type: 'ball-clip-rotate-multiple' }),
      FontAwesomeModule,
      ThermalPrintModule
    ),
    provideRouter(
      appRoutes,
      withPreloading(PreloadAllModules),
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled'
      })
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: loadPermissions,
      deps: [PermissionService],
      multi: true
    },
    {
      provide: APP_INITIALIZER,
      useFactory: loadRecaptchaBootstrap,
      deps: [ConfigService, RecaptchaConfigService],
      multi: true
    },
    {
      provide: RECAPTCHA_V3_SITE_KEY,
      useFactory: (svc: RecaptchaConfigService) => svc.siteKeyV3,
      deps: [RecaptchaConfigService]
    },
    provideAnimations(),
    provideHttpClient(withInterceptorsFromDi()),

    IndexedDBService,
    ConfigService,
    SpinnerService,

    { provide: Directionality, useClass: CustomDirectionality },
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE]
    },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },

    TranslateModule.forRoot({
      defaultLanguage: 'es',
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }).providers!,

    {
      provide: APP_INITIALIZER,
      useFactory: loadLanguage,
      deps: [IndexedDBService, TranslateService],
      multi: true
    },

    {
      provide: HTTP_INTERCEPTORS,
      useClass: OutboundInterceptorService,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: InboundInterceptorService,
      multi: true
    },

    provideVex({
      /**
       * The config that will be used by default.
       * This can be changed at runtime via the config panel or using the VexConfigService.
       */
      config: vexConfigs.poseidon,
      /**
       * Only themes that are available in the config in tailwind.config.ts should be listed here.
       * Any theme not listed here will not be available in the config panel.
       */
      availableThemes: [
        {
          name: 'Default',
          className: 'vex-theme-default'
        },
        {
          name: 'Teal',
          className: 'vex-theme-teal'
        },
        {
          name: 'Green',
          className: 'vex-theme-green'
        },
        {
          name: 'Purple',
          className: 'vex-theme-purple'
        },
        {
          name: 'Red',
          className: 'vex-theme-red'
        },
        {
          name: 'Orange',
          className: 'vex-theme-orange'
        }
      ]
    }),
    provideNavigation(),
    provideIcons(),
    provideLuxon(),
    provideQuillConfig({
      modules: {
        toolbar: [
          ['bold', 'italic', 'underline', 'strike'],
          ['blockquote', 'code-block'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          [{ header: [1, 2, 3, 4, 5, 6, false] }],
          ['clean'],
          ['link', 'image']
        ]
      }
    })
  ]
};
