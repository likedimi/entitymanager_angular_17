import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { IndexedDBService } from './indexeddb.service';
import { isPlatformBrowser } from '@angular/common';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * ConfigService is responsible for loading a JSON configuration file that contains all general routes for API calls.
 * This service manages the configuration and provides methods to access specific configuration properties.
 * 
 * Features:
 * - Loads configuration from a JSON file.
 * - Handles subdomain replacement in API URLs.
 * - Provides methods to access configuration properties.
 */
@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private config: any;
  private subdomain: string = '';

  constructor(
    private http: HttpClient,
    private _indexedDBService: IndexedDBService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  /**
   * Loads the configuration from a JSON file and processes the subdomain.
   * @returns A promise that resolves with the loaded configuration.
   */
  loadConfig(): Promise<any> {
    try {
      if (isPlatformBrowser(this.platformId)) {
        const location = window.location.href;
        let parts: string[] = location.split('.');
        if(parts.length > 2) {
          this.subdomain = parts[0].replace('https://','');
        } else {
          this.subdomain = 'devvex';
        }
      }
    } catch {
      this.subdomain = 'devvex';
    }

    this._indexedDBService.setSubdomain(this.subdomain);

    const configPath = 'assets/config/angular-config.json';
    return this.http.get(configPath).pipe(
      map((response: any) => {
        this.config = response;
        this.replaceURLSubdomains();
        return this.config;
      }),
      catchError(error => {
        console.error('Error loading configuration', error);
        return throwError(error);
      })
    ).toPromise();
  }

  /**
   * Retrieves the entire configuration object.
   * @returns The loaded configuration.
   */
  getConfig(): any {
    return this.config;
  }

  /**
   * Retrieves a specific configuration property by key.
   * @param key The key of the configuration property to retrieve.
   * @returns The value of the specified configuration property.
   */
  getConfigProperty(key: string): any {
    return this.config ? this.config[key] : null;
  }

  /**
   * Replaces placeholders in URLs with the actual subdomain.
   */
  private replaceURLSubdomains(): void {
    const stringifiedConfig = JSON.stringify(this.config);
    const updatedConfig = stringifiedConfig.replace(/{subdomain}/g, this.subdomain);
    this.config = JSON.parse(updatedConfig);
  }
}
