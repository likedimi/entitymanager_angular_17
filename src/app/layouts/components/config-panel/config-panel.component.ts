import { Component, Inject, OnInit } from '@angular/core';
import { VexConfigService } from '@vex/config/vex-config.service';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { map } from 'rxjs/operators';
import { MatRadioChange, MatRadioModule } from '@angular/material/radio';
import { AsyncPipe, KeyValuePipe, NgClass, NgFor, NgIf, UpperCasePipe } from '@angular/common';
import { Observable } from 'rxjs';
import { VexColorScheme, VexConfig, VexConfigName, VexThemeProvider } from '@vex/config/vex-config.interface';
import { CSSValue } from '@vex/interfaces/css-value.type';
import { isNil } from '@vex/utils/is-nil';
import { defaultRoundedButtonBorderRadius } from '@vex/config/constants';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { VEX_THEMES } from '@vex/config/config.token';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PersonaService } from 'src/app/services/api/persona.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

@Component({
  selector: 'vex-config-panel',
  templateUrl: './config-panel.component.html',
  styleUrls: ['./config-panel.component.scss'],
  standalone: true,
  providers: [
    PersonaService
  ],
  imports: [
    NgIf,
    MatIconModule,
    MatRippleModule,
    NgFor,
    MatButtonModule,
    NgClass,
    MatSlideToggleModule,
    MatRadioModule,
    AsyncPipe,
    UpperCasePipe,
    KeyValuePipe,
    TranslateModule
  ]
})
export class ConfigPanelComponent implements OnInit{

  private id_usr: number;

  configs: VexConfig[] = this.configService.configs;
  config$: Observable<VexConfig> = this.configService.config$;

  isRTL$: Observable<boolean> = this.config$.pipe(
    map((config) => config.direction === 'rtl')
  );

  colorScheme$: Observable<VexColorScheme> = this.config$.pipe(
    map((config) => config.style.colorScheme)
  );

  borderRadius$: Observable<number> = this.config$.pipe(
    map((config) => config.style.borderRadius.value)
  );

  ConfigName = VexConfigName;
  ColorSchemeName = VexColorScheme;
  selectedTheme$: Observable<string> = this.configService.select(
    (config) => config.style.themeClassName
  );
  isSelectedTheme$: Observable<(theme: string) => boolean> = this.configService
    .select((config) => config.style.themeClassName)
    .pipe(map((themeClassName) => (theme: string) => themeClassName === theme));

  roundedCornerValues: CSSValue[] = [
    {
      value: 0,
      unit: 'rem'
    },
    {
      value: 0.25,
      unit: 'rem'
    },
    {
      value: 0.5,
      unit: 'rem'
    },
    {
      value: 0.75,
      unit: 'rem'
    },
    {
      value: 1,
      unit: 'rem'
    },
    {
      value: 1.25,
      unit: 'rem'
    },
    {
      value: 1.5,
      unit: 'rem'
    },
    {
      value: 1.75,
      unit: 'rem'
    }
  ];

  roundedButtonValue: CSSValue = defaultRoundedButtonBorderRadius;

  constructor(
    private readonly configService: VexConfigService,
    @Inject(VEX_THEMES) public readonly themes: VexThemeProvider[],
    protected translate: TranslateService,
    private _personaService: PersonaService,
    private _indexedDBService: IndexedDBService
  ) {}

  ngOnInit(): void {
    this.translate.onLangChange.subscribe(() => {});
    this.getUsrOtherInfo();
  }

  getUsrOtherInfo(){
    this._indexedDBService.getUsrId().subscribe(value => this.id_usr=value);
  }

  setConfig(layout: VexConfigName, colorScheme: VexColorScheme): void {
    this.configService.setConfig(layout);
    this.configService.updateConfig({
      style: {
        colorScheme
      }
    });

    this.updateStyle('layout', layout);
    this.updateStyle('colorScheme', colorScheme);
    this._indexedDBService.setVexLayout(layout);
    this._indexedDBService.setVexColorScheme(colorScheme);
  }

  selectTheme(theme: VexThemeProvider): void {
    this.configService.updateConfig({
      style: {
        themeClassName: theme.className
      }
    });

    this.updateStyle('themeClassName', theme.className);
    this._indexedDBService.setVexThemeClassName(theme.className);
  }

  enableDarkMode(): void {
    this.configService.updateConfig({
      style: {
        colorScheme: VexColorScheme.DARK
      }
    });

    this.updateStyle('colorScheme', VexColorScheme.DARK);
    this._indexedDBService.setVexColorScheme(VexColorScheme.DARK);
  }

  disableDarkMode(): void {
    this.configService.updateConfig({
      style: {
        colorScheme: VexColorScheme.LIGHT
      }
    });

    this.updateStyle('colorScheme', VexColorScheme.LIGHT);
    this._indexedDBService.setVexColorScheme(VexColorScheme.LIGHT);
  }

  layoutRTLChange(change: MatSlideToggleChange): void {
    this.configService.updateConfig({
      direction: change.checked ? 'rtl' : 'ltr'
    });

    this.updateStyle('direction', change.checked ? 'rtl' : 'ltr');
    this._indexedDBService.setVexDirection(change.checked ? 'rtl' : 'ltr');
  }

  toolbarPositionChange(change: MatRadioChange): void {
    this.configService.updateConfig({
      toolbar: {
        fixed: change.value === 'fixed'
      }
    });

    this.updateStyle('toolbarPosition', change.value);
    this._indexedDBService.setVexToolbarPosition(change.value);
  }

  footerVisibleChange(change: MatSlideToggleChange): void { 
    this.configService.updateConfig({
      footer: {
        visible: change.checked
      }
    });

    this.updateStyle('footerVisible', change.checked ? '1' : '0');
    this._indexedDBService.setVexFooterVisible(change.checked ? true : false);
  }

  footerPositionChange(change: MatRadioChange): void {
    this.configService.updateConfig({
      footer: {
        fixed: change.value === 'fixed'
      }
    });

    this.updateStyle('footerPosition', change.value);
    this._indexedDBService.setVexFooterPosition(change.value);
  }

  isSelectedBorderRadius(borderRadius: CSSValue, config: VexConfig): boolean {
    return (
      borderRadius.value === config.style.borderRadius.value &&
      borderRadius.unit === config.style.borderRadius.unit
    );
  }

  selectBorderRadius(borderRadius: CSSValue): void {
    this.configService.updateConfig({
      style: {
        borderRadius: borderRadius
      }
    });

    this.updateStyle('value', borderRadius.value);
    this.updateStyle('unit', borderRadius.unit);
    this._indexedDBService.setVexValue(borderRadius.value);
    this._indexedDBService.setVexUnit(borderRadius.unit);
  }

  isSelectedButtonStyle(
    buttonStyle: CSSValue | undefined,
    config: VexConfig
  ): boolean {
    if (isNil(config.style.button.borderRadius) && isNil(buttonStyle)) {
      return true;
    }

    return buttonStyle?.value === config.style.button.borderRadius?.value;
  }

  selectButtonStyle(borderRadius: CSSValue | undefined): void {
    this.configService.updateConfig({
      style: {
        button: {
          borderRadius: borderRadius
        }
      }
    });

    this.updateStyle('value', !borderRadius  || borderRadius.value === undefined ? null : borderRadius.value);
    this.updateStyle('unit', !borderRadius  || borderRadius.unit === undefined ? null : borderRadius.unit);
    this._indexedDBService.setVexValue(!borderRadius  || borderRadius.value === undefined ? null : borderRadius.value);
    this._indexedDBService.setVexUnit(!borderRadius  || borderRadius.unit === undefined ? null : borderRadius.unit);
  }

  isDark(colorScheme: VexColorScheme): boolean {
    return colorScheme === VexColorScheme.DARK;
  }

  updateStyle(keyName: string, value: any): void {
    let options = {[keyName]: value, id_persona: this.id_usr}

    this._personaService.updateUserStyles(options).subscribe(response => {
    }, error => {
      console.error('Error al actualizar el estilo', error);
    });
  }
}
