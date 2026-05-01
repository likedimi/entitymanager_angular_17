import { Injectable } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';

@Injectable({
  providedIn: 'root'
})
export class SearchService {

  constructor() { }

  private normalizeForSearch(str: string): string {
    if (!str) return '';
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  public createFilterPredicate<T>(): (data: T, filter: string) => boolean {
    return (data: T, filter: string): boolean => {
      const normalizedFilter = this.normalizeForSearch(filter);
      const searchTerms = normalizedFilter.split(' ').filter(term => term);

      if (!searchTerms.length) {
        return true;
      }

      const dataStr = Object.values(data as object).join(' ');
      const normalizedData = this.normalizeForSearch(dataStr.toLowerCase());

      return searchTerms.every((term) => normalizedData.includes(term));
    };
  }

  public applyFilter<T>(dataSource: MatTableDataSource<T>, value: string): void {
    if (!dataSource) {
      return;
    }
    dataSource.filter = value ? value.trim().toLowerCase() : '';
  }
}