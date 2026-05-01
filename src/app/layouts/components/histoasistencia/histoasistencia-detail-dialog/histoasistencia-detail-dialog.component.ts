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
  selector: 'app-histoasistencia-detail-dialog',
  templateUrl: './histoasistencia-detail-dialog.component.html',
  styleUrls: ['./histoasistencia-detail-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatTableModule,
    TranslateModule,
    MatDividerModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistoasistenciaDetailDialogComponent implements OnInit {
  displayedColumns: string[] = ['fecha'];

  constructor(
    public dialogRef: MatDialogRef<HistoasistenciaDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    if (this.data.type === 'retrasos') {
      this.displayedColumns.push('retraso');
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}
