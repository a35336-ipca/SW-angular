import { Component, Output, EventEmitter } from '@angular/core';
import { PortfolioStock } from '../../models/stock.model';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-add-stock-modal',
  templateUrl: './add-stock-modal.component.html',
  styleUrls: ['./add-stock-modal.component.scss'],
  standalone: false,
})
export class AddStockModalComponent {
  @Output() stockAdded = new EventEmitter<PortfolioStock>();
  @Output() closed = new EventEmitter<void>();

  isOpen = false;
  isSubmitting = false;
  errorMessage = '';
  quoteLoading = false;
  quoteError = '';

  // Modelo do formulário
  form: Partial<PortfolioStock> = {
    ticker: '',
    company: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    quantity: undefined,
    purchasePrice: undefined,
  };

  constructor(private portfolioService: PortfolioService) {}

  open(): void {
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

  fetchPurchasePrice(): void {
    const ticker = this.form.ticker?.toUpperCase().trim();

    if (!ticker) {
      this.quoteError = 'Informe o ticker antes de buscar o preço.';
      return;
    }

    this.quoteLoading = true;
    this.quoteError = '';

    this.portfolioService.getQuote(ticker).subscribe((quote) => {
      this.quoteLoading = false;

      if (quote && quote.c > 0) {
        this.form.purchasePrice = Number(quote.c.toFixed(2));
        this.quoteError = '';
      } else {
        this.form.purchasePrice = undefined;
        this.quoteError = 'Não foi possível obter o preço da API para este ticker.';
      }
    }, () => {
      this.quoteLoading = false;
      this.form.purchasePrice = undefined;
      this.quoteError = 'Erro ao comunicar com a API. Tente novamente.';
    });
  }

  onSubmit(): void {
    // Validação simples
    if (!this.form.ticker || !this.form.company || !this.form.quantity || !this.form.purchasePrice) {
      this.errorMessage = 'Por favor, preenche todos os campos obrigatórios.';
      return;
    }

    if (this.form.quantity <= 0 || this.form.purchasePrice <= 0) {
      this.errorMessage = 'Quantidade e preço devem ser valores positivos.';
      return;
    }

    const newStock: PortfolioStock = {
      ticker: this.form.ticker!.toUpperCase().trim(),
      company: this.form.company!.trim(),
      purchaseDate: this.form.purchaseDate!,
      quantity: Number(this.form.quantity),
      purchasePrice: Number(this.form.purchasePrice),
    };

    this.stockAdded.emit(newStock);
    this.close();
  }

  private resetForm(): void {
    this.errorMessage = '';
    this.quoteError = '';
    this.quoteLoading = false;
    this.form = {
      ticker: '',
      company: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      quantity: undefined,
      purchasePrice: undefined,
    };
  }
}
