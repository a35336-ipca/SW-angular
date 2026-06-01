import {
  Component,
  OnInit,
  OnDestroy,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { EnrichedStock, PortfolioSummary } from '../../models/stock.model';

type SortField = keyof EnrichedStock | '';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-portfolio-table',
  templateUrl: './portfolio-table.component.html',
  styleUrls: ['./portfolio-table.component.scss'],
  standalone: false,
})
export class PortfolioTableComponent implements OnInit, OnDestroy {
  @Input() stocks: EnrichedStock[] = [];
  @Input() summary!: PortfolioSummary;
  @Input() isLoading = false;
  @Input() currency = 'USD';

  @Output() removeStock = new EventEmitter<string>();
  @Output() sellStock = new EventEmitter<EnrichedStock>();
  @Output() refreshRequested = new EventEmitter<void>();

  sortField: SortField = '';
  sortDirection: SortDirection = 'asc';
  sortedStocks: EnrichedStock[] = [];

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.sortedStocks = [...this.stocks];
  }

  ngOnChanges(): void {
    this.applySorting();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Ordena a tabela por uma coluna ao clicar no cabeçalho
   */
  sortBy(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applySorting();
  }

  private applySorting(): void {
    if (!this.sortField) {
      this.sortedStocks = [...this.stocks];
      return;
    }

    const field = this.sortField;
    this.sortedStocks = [...this.stocks].sort((a, b) => {
      const valA = a[field] as number | string;
      const valB = b[field] as number | string;

      let comparison = 0;
      if (typeof valA === 'string' && typeof valB === 'string') {
        comparison = valA.localeCompare(valB);
      } else {
        comparison = (valA as number) - (valB as number);
      }
      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  getSortIcon(field: SortField): string {
    if (this.sortField !== field) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  onRemoveStock(ticker: string): void {
    this.removeStock.emit(ticker);
  }

  onSellStock(stock: EnrichedStock): void {
    this.sellStock.emit(stock);
  }

  onRefresh(): void {
    this.refreshRequested.emit();
  }

  /**
   * TrackBy para performance no *ngFor
   */
  trackByTicker(_index: number, stock: EnrichedStock): string {
    return stock.ticker;
  }
}
