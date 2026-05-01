import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

export interface MonitorizacionDetailData {
  operation_type: 'insert' | 'update';
  concepto: string;
  fecha: string;
  usuario: string;
  info_registro: string;
  tabori: string;
  cambios_json: string | null;
}

export interface CambioItem {
  campo: string;
  anterior: string;
  nuevo: string;
}

@Component({
  selector: 'vex-monitorizacion-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col max-h-[90vh]">
      <!-- Header -->
      <div
        class="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-6">
        <div class="flex justify-between items-start gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 mb-2">
              <span
                class="px-3 py-1 rounded-full text-sm font-semibold shrink-0"
                [class.bg-green-500]="data.operation_type === 'insert'"
                [class.bg-amber-500]="data.operation_type === 'update'">
                {{
                  data.operation_type === 'insert'
                    ? ('ALTA' | translate)
                    : ('MODIFICACION' | translate)
                }}
              </span>
              <h2 class="text-xl font-bold truncate">
                {{ data.concepto | translate }}
              </h2>
            </div>
            <p class="text-primary-100 text-sm">
              {{ data.fecha }} · {{ data.usuario | translate }}
            </p>
          </div>
          <button
            mat-icon-button
            (click)="close()"
            class="text-white hover:bg-white/20 rounded-full shrink-0 -mt-2 -mr-2">
            <mat-icon svgIcon="mat:close"></mat-icon>
          </button>
        </div>

        <!-- Info del registro -->
        <div class="mt-4 p-3 bg-white/10 rounded-lg">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <mat-icon svgIcon="mat:person" class="text-white"></mat-icon>
            </div>
            <div class="min-w-0">
              <p class="font-medium truncate">{{ data.info_registro }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Contenido -->
      <div class="p-6 overflow-y-auto flex-1 bg-white dark:bg-gray-800">
        <!-- INSERT: Mostrar mensaje de nuevo registro -->
        <ng-container *ngIf="data.operation_type === 'insert'">
          <div class="text-center py-8">
            <div
              class="w-20 h-20 mx-auto rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center mb-4">
              <mat-icon
                svgIcon="mat:check_circle"
                class="!w-10 !h-10 text-green-600 dark:text-green-400"></mat-icon>
            </div>
            <h3
              class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {{ 'NUEVO_REGISTRO_CREADO' | translate }}
            </h3>
            <p class="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {{ 'REGISTRO_CREADO_DESC' | translate }}
            </p>
          </div>
        </ng-container>

        <!-- UPDATE: Mostrar tabla de cambios -->
        <ng-container *ngIf="data.operation_type === 'update'">
          <div class="mb-4">
            <h3
              class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <mat-icon
                svgIcon="mat:compare_arrows"
                class="text-primary-600"></mat-icon>
              {{ 'CAMPOS_MODIFICADOS' | translate }}
            </h3>
            <p class="text-gray-500 dark:text-gray-400 text-sm mt-1">
              {{ 'COMPARACION_VALORES_DESC' | translate }}
            </p>
          </div>

          <!-- Tabla de cambios -->
          <div
            *ngIf="cambios.length > 0"
            class="border dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
            <table class="w-full">
              <thead class="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th
                    class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider w-1/3">
                    {{ 'CAMPO' | translate }}
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider w-1/3">
                    <div class="flex items-center gap-1.5">
                      <mat-icon
                        svgIcon="mat:remove_circle_outline"
                        class="!w-4 !h-4"></mat-icon>
                      {{ 'ANTERIOR' | translate }}
                    </div>
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider w-1/3">
                    <div class="flex items-center gap-1.5">
                      <mat-icon
                        svgIcon="mat:add_circle_outline"
                        class="!w-4 !h-4"></mat-icon>
                      {{ 'NUEVO' | translate }}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                <tr
                  *ngFor="let cambio of cambios; let i = index"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                  [class.bg-gray-25]="i % 2 === 0"
                  [class.dark:bg-gray-800]="i % 2 === 0">
                  <td class="px-4 py-3">
                    <span
                      class="font-medium text-gray-900 dark:text-white text-sm">
                      {{ cambio.campo | translate }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="inline-flex items-center px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm line-through">
                      {{ cambio.anterior | translate }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="inline-flex items-center px-2.5 py-1 rounded-md bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm font-medium">
                      {{ cambio.nuevo | translate }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Sin cambios detectados -->
          <div *ngIf="cambios.length === 0" class="text-center py-8">
            <div
              class="w-16 h-16 mx-auto rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
              <mat-icon
                svgIcon="mat:info_outline"
                class="!w-8 !h-8 text-gray-400"></mat-icon>
            </div>
            <p class="text-gray-500 dark:text-gray-400">
              {{ 'SIN_CAMBIOS_DETECTADOS' | translate }}
            </p>
          </div>
        </ng-container>
      </div>

      <!-- Footer -->
      <div
        class="border-t dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900 flex justify-end">
        <button mat-raised-button color="primary" (click)="close()">
          {{ 'CERRAR' | translate }}
        </button>
      </div>
    </div>
  `
})
export class MonitorizacionDetailDialogComponent {
  cambios: CambioItem[] = [];

  constructor(
    public dialogRef: MatDialogRef<MonitorizacionDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MonitorizacionDetailData,
    private translate: TranslateService
  ) {
    this.parseCambios();
  }

  private parseCambios(): void {
    if (!this.data.cambios_json) {
      this.cambios = [];
      return;
    }

    try {
      const rawCambios = JSON.parse(this.data.cambios_json);
      this.cambios = rawCambios.map((c: any) => ({
        campo: this.translate.instant(c.campo),
        anterior: this.translateValue(c.anterior),
        nuevo: this.translateValue(c.nuevo)
      }));
    } catch (e) {
      console.error('Error parsing cambios_json:', e);
      this.cambios = [];
    }
  }

  private translateValue(value: string): string {
    if (value === 'SI') return this.translate.instant('SI');
    if (value === 'NO') return this.translate.instant('NO');
    if (value === null || value === undefined || value === '') return '-';
    return value;
  }

  close(): void {
    this.dialogRef.close();
  }
}
