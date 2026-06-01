import { Component, Output, EventEmitter } from '@angular/core';
import { EnrichedStock } from '../../models/stock.model';

export interface SellOperation {
  ticker: string;
  quantity: number;
  salePrice: number;
  saleDate: string;
}

@Component({
  selector: 'app-sell-stock-modal',
  templateUrl: './sell-stock-modal.component.html',
  styleUrls: ['./sell-stock-modal.component.scss'],
  standalone: false,
})
export class SellStockModalComponent {
  @Output() stockSold = new EventEmitter<SellOperation>();
  @Output() closed = new EventEmitter<void>();

  isOpen = false;
  isSubmitting = false;
  errorMessage = '';
  selectedStock: EnrichedStock | null = null;

  // Modelo do formulário
  form: Partial<SellOperation> = {
    quantity: undefined,
    salePrice: undefined,
    saleDate: new Date().toISOString().split('T')[0],
  };

  // Cálculos
  totalSaleValue = 0;
  totalCostBasis = 0;
  profitLoss = 0;
  profitLossPercent = 0;

  open(stock: EnrichedStock): void {
    this.selectedStock = stock;
    this.isOpen = true;
    this.resetForm();
  }

  close(): void {
    this.isOpen = false;
    this.closed.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close();
    }
  }

  onQuantityChange(): void {
    this.calculateValues();
  }

  onSalePriceChange(): void {
    this.calculateValues();
  }

  private calculateValues(): void {
    if (!this.selectedStock || !this.form.quantity || !this.form.salePrice) {
      this.totalSaleValue = 0;
      this.totalCostBasis = 0;
      this.profitLoss = 0;
      this.profitLossPercent = 0;
      return;
    }

    const quantity = Number(this.form.quantity);
    const salePrice = Number(this.form.salePrice);

    // Valor total da venda
    this.totalSaleValue = quantity * salePrice;

    // Custo total das ações sendo vendidas
    this.totalCostBasis = quantity * this.selectedStock.purchasePrice;

    // Ganho ou perda
    this.profitLoss = this.totalSaleValue - this.totalCostBasis;
    this.profitLossPercent = this.totalCostBasis > 0 
      ? (this.profitLoss / this.totalCostBasis) * 100 
      : 0;
  }

  onSubmit(): void {
    // Validação
    if (!this.form.quantity || !this.form.salePrice) {
      this.errorMessage = 'Por favor, preenche todos os campos obrigatórios.';
      return;
    }

    const quantity = Number(this.form.quantity);
    const salePrice = Number(this.form.salePrice);

    if (quantity <= 0) {
      this.errorMessage = 'A quantidade deve ser um valor positivo.';
      return;
    }

    if (salePrice <= 0) {
      this.errorMessage = 'O preço de venda deve ser um valor positivo.';
      return;
    }

    if (!this.selectedStock || quantity > this.selectedStock.quantity) {
      this.errorMessage = `Não podes vender mais do que possuis (máximo: ${this.selectedStock?.quantity} ações).`;
      return;
    }

    const sellOp: SellOperation = {
      ticker: this.selectedStock!.ticker,
      quantity,
      salePrice,
      saleDate: this.form.saleDate!,
    };

    this.stockSold.emit(sellOp);
    this.close();
  }

  private resetForm(): void {
    this.errorMessage = '';
    this.form = {
      quantity: undefined,
      salePrice: undefined,
      saleDate: new Date().toISOString().split('T')[0],
    };
    this.totalSaleValue = 0;
    this.totalCostBasis = 0;
    this.profitLoss = 0;
    this.profitLossPercent = 0;
  }
}
