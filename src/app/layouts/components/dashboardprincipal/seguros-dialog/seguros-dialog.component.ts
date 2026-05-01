import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RenovacionService } from 'src/app/services/api/renovacion.service';
import { SearchService } from 'src/app/services/other/search.service';
import { MatTableDataSource } from '@angular/material/table';
import { UntypedFormControl } from '@angular/forms';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'vex-seguros-dialog',
  templateUrl: './seguros-dialog.component.html',
  styleUrls: ['./seguros-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [RenovacionService],
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    TranslateModule
  ]
})
export class SegurosDialogComponent implements OnInit {
  data: any[] = [];
  dataSource!: MatTableDataSource<any>;
  searchCtrl = new UntypedFormControl();

  // Sorting state
  sortState: { column: string; direction: 'asc' | 'desc' } = {
    column: '',
    direction: 'asc'
  };

  constructor(
    private dialogRef: MatDialogRef<SegurosDialogComponent>,
    private renovacionService: RenovacionService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.loadData();

    // Subscribe to search control value changes
    this.searchCtrl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  private loadData(): void {
    this.renovacionService.getAseguradoExpireDatesAdviseDetail().subscribe({
      next: (res: any) => {
        const rawData = res?.data || res;
        // Filtrar resultados con código de error
        if (Array.isArray(rawData) && rawData[0]?.code) {
          this.data = [];
        } else {
          this.data = Array.isArray(rawData) ? rawData : [];
        }
        this.dataSource = new MatTableDataSource(this.data);
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<any>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      },
      error: () => {
        this.cd.markForCheck();
      }
    });
  }

  close(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.dialogRef.close();
  }

  private destroy$ = new Subject<void>();

  getDiasClass(dias: number): string {
    if (dias < 0) return 'text-red-600 dark:text-red-400';
    if (dias <= 30) return 'text-amber-600 dark:text-amber-400';
    return 'text-green-600 dark:text-green-400';
  }

  sortBy(column: string): void {
    if (this.sortState.column === column) {
      this.sortState.direction =
        this.sortState.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortState.column = column;
      this.sortState.direction = 'asc';
    }

    const direction = this.sortState.direction;

    this.data.sort((a, b) => {
      let valueA = a[column];
      let valueB = b[column];

      // Numeric comparison for caducidad column (days remaining)
      if (column === 'caducidad') {
        // Parse numeric value from caducidad (e.g., "-5" or "30")
        valueA = parseInt(valueA, 10) || 0;
        valueB = parseInt(valueB, 10) || 0;
      } else {
        valueA = (valueA || '').toString().toLowerCase();
        valueB = (valueB || '').toString().toLowerCase();
      }

      if (valueA < valueB) return direction === 'asc' ? -1 : 1;
      if (valueA > valueB) return direction === 'asc' ? 1 : -1;
      return 0;
    });

    this.dataSource.data = [...this.data];
    this.cd.markForCheck();
  }

  getSortIcon(column: string): string {
    if (this.sortState.column !== column) return '';
    return this.sortState.direction === 'asc' ? '↑' : '↓';
  }
}
