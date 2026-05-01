import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '../other/config.service';

/**
 * By Likedimi-Team. All rights reserved. [2026]
 * =============================================
 * RecaptchaConfigService
 * Carga y expone la site key pública de reCAPTCHA v3 desde el backend
 * (endpoint público /api/authentication/recaptcha-config). Se usa como
 * APP_INITIALIZER para que el token RECAPTCHA_V3_SITE_KEY esté disponible
 * antes de que cualquier componente invoque ReCaptchaV3Service.
 */
@Injectable({
  providedIn: 'root'
})
export class RecaptchaConfigService {
  /** Site key pública de reCAPTCHA v2. Cadena vacía si no está configurada. */
  public siteKeyV2: string = '';

  /** Site key pública de reCAPTCHA v3. Cadena vacía si no está configurada. */
  public siteKeyV3: string = '';

  constructor(
    private _http: HttpClient,
    private _configService: ConfigService
  ) {}

  /**
   * Carga las site keys públicas v2 y v3 desde el backend. Diseñado para usarse como
   * APP_INITIALIZER. Nunca lanza: si falla la petición, deja ambas claves vacías.
   */
  public async load(): Promise<void> {
    try {
      const url = this._configService.getConfigProperty('url');
      if (!url) {
        this.siteKeyV2 = '';
        this.siteKeyV3 = '';
        return;
      }

      const response: any = await firstValueFrom(
        this._http.get(url + 'authentication/recaptcha-config')
      );

      this.siteKeyV2 = response?.data?.site_key_v2 || '';
      this.siteKeyV3 = response?.data?.site_key_v3 || '';
    } catch (e) {
      this.siteKeyV2 = '';
      this.siteKeyV3 = '';
    }
  }
}
