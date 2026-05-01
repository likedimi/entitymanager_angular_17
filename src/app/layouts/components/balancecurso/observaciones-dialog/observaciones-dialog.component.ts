import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import { ConfigService } from 'src/app/services/other/config.service';

export interface ObservacionesDialogData {
  alumno: {
    id_alumno: number;
    nombre: string;
    foto: string;
  };
  materia: {
    codigo: string;
    nota_materia_peso_seguimiento: number;
    nota_seguimiento: number;
    observaciones: string;
  };
}

@Component({
  selector: 'app-observaciones-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatDividerModule,
    TranslateModule
  ],
  templateUrl: './observaciones-dialog.component.html',
  styleUrls: ['./observaciones-dialog.component.scss']
})
export class ObservacionesDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ObservacionesDialogData,
    private dialogRef: MatDialogRef<ObservacionesDialogComponent>,
    protected _configService: ConfigService
  ) {}

  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  getNotaClass(nota: number): string {
    if (nota >= 9) return 'text-emerald-600 dark:text-emerald-400';
    if (nota >= 7) return 'text-green-600 dark:text-green-400';
    if (nota >= 5) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  }

  close(): void {
    this.dialogRef.close();
  }
}
