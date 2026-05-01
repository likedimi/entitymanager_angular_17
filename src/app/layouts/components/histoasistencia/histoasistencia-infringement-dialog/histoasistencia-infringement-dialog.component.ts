import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnInit
} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { TranslateModule } from '@ngx-translate/core';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-histoasistencia-infringement-dialog',
  templateUrl: './histoasistencia-infringement-dialog.component.html',
  styleUrls: ['./histoasistencia-infringement-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatTableModule,
    TranslateModule,
    NgIf,
    NgFor,
    MatDividerModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistoasistenciaInfringementDialogComponent implements OnInit {
  displayedColumns: string[] = ['fecha', 'detalle'];

  constructor(
    public dialogRef: MatDialogRef<HistoasistenciaInfringementDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {}

  close(): void {
    this.dialogRef.close();
  }
}
