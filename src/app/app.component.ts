import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PortfolioService } from './services/portfolio.service';
import { AuthService } from './services/auth.service';
import {
  EnrichedStock,
  PortfolioStock,
  PortfolioSummary,
} from './models/stock.model';
import { AddStockModalComponent } from './components/add-stock-modal/add-stock-modal.component';
import { SellStockModalComponent, SellOperation } from './components/sell-stock-modal/sell-stock-modal.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  @ViewChild('addStockModal') addStockModal!: AddStockModalComponent;
  @ViewChild('sellStockModal') sellStockModal!: SellStockModalComponent;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  title = 'StockWatch';
  stocks: EnrichedStock[] = [];
  rawStocks: PortfolioStock[] = [];
  summary: PortfolioSummary = {
    totalInvested: 0,
    totalCurrentValue: 0,
    totalVariationPercent: 0,
    totalVariationAbsolute: 0,
  };
  currency = 'USD';
  isLoading = false;
  hasError = false;
  errorMessage = '';
  lastUpdated = '';
  isDarkMode = false;

  isAuthenticated = false;
  loginEmail = '';
  loginPassword = '';
  loginError = '';
  loginExampleEmail = '';
  loginExamplePassword = '';
  importMessage = '';
  importError = '';

  constructor(
    private portfolioService: PortfolioService,
    private authService: AuthService
  ) {
    this.loginExampleEmail = this.authService.exampleEmail;
    this.loginExamplePassword = this.authService.examplePassword;
  }

  ngOnInit(): void {
    this.loadThemePreference();
    this.authService.authentication$.subscribe((authenticated) => {
      this.isAuthenticated = authenticated;
      if (authenticated && this.stocks.length === 0) {
        this.loadPortfolio();
      }
    });
  }

  login(): void {
    this.loginError = '';
    const success = this.authService.login(this.loginEmail, this.loginPassword);

    if (!success) {
      this.loginError = 'Email ou senha inválidos. Tente novamente.';
      return;
    }

    this.loginEmail = '';
    this.loginPassword = '';
  }

  logout(): void {
    this.authService.logout();
    this.rawStocks = [];
    this.stocks = [];
    this.summary = {
      totalInvested: 0,
      totalCurrentValue: 0,
      totalVariationPercent: 0,
      totalVariationAbsolute: 0,
    };
    this.hasError = false;
    this.errorMessage = '';
    this.importMessage = '';
    this.importError = '';
    this.lastUpdated = '';
  }

  /**
   * Carrega a carteira: primeiro tenta LocalStorage, depois o JSON
   */
  loadPortfolio(): void {
    this.isLoading = true;
    this.hasError = false;

    const savedStocks = this.portfolioService.loadPortfolioFromLocalStorage();

    if (savedStocks && savedStocks.length > 0) {
      this.rawStocks = savedStocks;
      this.fetchQuotes();
    } else {
      this.portfolioService.loadPortfolio().subscribe({
        next: (data) => {
          this.currency = data.currency;
          this.rawStocks = data.portfolio;
          this.fetchQuotes();
        },
        error: (err) => {
          console.error('Erro ao carregar portfolio.json:', err);
          this.isLoading = false;
          this.hasError = true;
          this.errorMessage = 'Não foi possível carregar o ficheiro de carteira.';
        },
      });
    }
  }

  /**
   * Obtém cotações atuais para todas as ações via API
   */
  fetchQuotes(): void {
    this.isLoading = true;

    this.portfolioService.enrichPortfolio(this.rawStocks).subscribe({
      next: (enrichedStocks) => {
        this.stocks = enrichedStocks;
        this.calculateSummary();
        this.isLoading = false;
        this.lastUpdated = new Date().toLocaleString('pt-PT');
        this.portfolioService.savePortfolioToLocalStorage(this.rawStocks);
      },
      error: (err) => {
        console.error('Erro ao enriquecer ações:', err);
        this.isLoading = false;
        this.hasError = true;
        this.errorMessage = 'Erro ao comunicar com a API de cotações.';
      },
    });
  }

  /**
   * Calcula os totais da carteira
   */
  calculateSummary(): void {
    const validStocks = this.stocks.filter((s) => !s.hasError);

    const totalInvested = validStocks.reduce(
      (sum, s) => sum + s.totalInvested,
      0
    );
    const totalCurrentValue = validStocks.reduce(
      (sum, s) => sum + s.currentValue,
      0
    );
    const totalVariationAbsolute = totalCurrentValue - totalInvested;
    const totalVariationPercent =
      totalInvested > 0
        ? ((totalCurrentValue / totalInvested) - 1) * 100
        : 0;

    this.summary = {
      totalInvested,
      totalCurrentValue,
      totalVariationPercent,
      totalVariationAbsolute,
    };
  }

  /**
   * Adiciona uma nova ação à carteira
   */
  onStockAdded(newStock: PortfolioStock): void {
    const exists = this.rawStocks.some((s) => s.ticker === newStock.ticker);
    if (exists) {
      alert(`A ação ${newStock.ticker} já existe na carteira.`);
      return;
    }

    this.rawStocks = [...this.rawStocks, newStock];
    this.portfolioService.savePortfolioToLocalStorage(this.rawStocks);
    this.fetchQuotes();
  }

  /**
   * Remove uma ação da carteira pelo ticker
   */
  onRemoveStock(ticker: string): void {
    const confirmed = confirm(
      `Tens a certeza que queres remover ${ticker} da carteira?`
    );
    if (!confirmed) return;

    this.rawStocks = this.rawStocks.filter((s) => s.ticker !== ticker);
    this.stocks = this.stocks.filter((s) => s.ticker !== ticker);
    this.portfolioService.savePortfolioToLocalStorage(this.rawStocks);
    this.calculateSummary();
  }

  /**
   * Repõe a carteira original do JSON (limpa LocalStorage)
   */
  resetToDefault(): void {
    const confirmed = confirm(
      'Repor a carteira original? Perderás as alterações guardadas.'
    );
    if (!confirmed) return;

    this.portfolioService.clearLocalStorage();
    this.loadPortfolio();
  }

  /**
   * Exporta a carteira atual em JSON
   */
  exportPortfolio(): void {
    const payload = {
      portfolio: this.rawStocks,
      currency: this.currency,
      lastUpdated: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `stockwatch-portfolio-${date}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  triggerImport(): void {
    this.importMessage = '';
    this.importError = '';
    this.fileInput.nativeElement.value = '';
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.importPortfolioFile(file);
  }

  private importPortfolioFile(file: File): void {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const raw = reader.result as string;
        const parsed = JSON.parse(raw);
        const portfolio = Array.isArray(parsed)
          ? parsed
          : parsed?.portfolio;
        const currency = parsed?.currency;

        if (!this.isValidPortfolioStockArray(portfolio)) {
          throw new Error('Formato inválido de carteira.');
        }

        this.rawStocks = portfolio.map((stock) => ({
          ...stock,
          ticker: stock.ticker.toUpperCase().trim(),
        }));

        if (typeof currency === 'string' && currency.trim()) {
          this.currency = currency;
        }

        this.portfolioService.savePortfolioToLocalStorage(this.rawStocks);
        this.fetchQuotes();
        this.importMessage = `Importação concluída com ${this.rawStocks.length} ação(ões).`;
        this.importError = '';
      } catch (error) {
        console.error('Erro ao importar JSON:', error);
        this.importMessage = '';
        this.importError = 'Erro ao importar o ficheiro JSON. Verifique o formato e tente novamente.';
      }
    };

    reader.onerror = () => {
      this.importMessage = '';
      this.importError = 'Não foi possível ler o ficheiro. Tente novamente.';
    };

    reader.readAsText(file);
  }

  private isValidPortfolioStockArray(value: any): value is PortfolioStock[] {
    return (
      Array.isArray(value) &&
      value.every(
        (item) =>
          item &&
          typeof item.ticker === 'string' &&
          item.ticker.trim().length > 0 &&
          typeof item.company === 'string' &&
          item.company.trim().length > 0 &&
          typeof item.purchaseDate === 'string' &&
          item.purchaseDate.trim().length > 0 &&
          typeof item.quantity === 'number' &&
          Number.isFinite(item.quantity) &&
          item.quantity > 0 &&
          typeof item.purchasePrice === 'number' &&
          Number.isFinite(item.purchasePrice) &&
          item.purchasePrice > 0
      )
    );
  }

  /**
   * Abre o modal de adição de ação
   */
  openAddModal(): void {
    this.addStockModal.open();
  }

  /**
   * Abre o modal de venda para uma ação específica
   */
  openSellModal(stock: EnrichedStock): void {
    this.sellStockModal.open(stock);
  }

  /**
   * Processa a venda de ações
   */
  onStockSold(sellOp: SellOperation): void {
    const stockIndex = this.rawStocks.findIndex((s) => s.ticker === sellOp.ticker);
    if (stockIndex === -1) return;

    const stock = this.rawStocks[stockIndex];
    const quantitySold = sellOp.quantity;
    const quantityRemaining = stock.quantity - quantitySold;

    if (quantityRemaining <= 0) {
      // Remover completamente a ação
      this.rawStocks.splice(stockIndex, 1);
      this.stocks = this.stocks.filter((s) => s.ticker !== sellOp.ticker);
    } else {
      // Atualizar a quantidade restante
      this.rawStocks[stockIndex].quantity = quantityRemaining;
      const enrichedIndex = this.stocks.findIndex((s) => s.ticker === sellOp.ticker);
      if (enrichedIndex !== -1) {
        this.stocks[enrichedIndex].quantity = quantityRemaining;
        // Recalcular valores
        this.stocks[enrichedIndex].totalInvested =
          quantityRemaining * this.stocks[enrichedIndex].purchasePrice;
        this.stocks[enrichedIndex].currentValue =
          quantityRemaining * this.stocks[enrichedIndex].currentPrice;
        this.stocks[enrichedIndex].variationPercent =
          this.stocks[enrichedIndex].totalInvested > 0
            ? (this.stocks[enrichedIndex].currentValue / this.stocks[enrichedIndex].totalInvested - 1) * 100
            : 0;
      }
    }

    this.portfolioService.savePortfolioToLocalStorage(this.rawStocks);
    this.calculateSummary();

    // Notificar sucesso
    alert(`✓ Venda de ${quantitySold} ação(ões) ${sellOp.ticker} realizada com sucesso!`);
  }

  /**
   * Alterna entre modo claro e escuro
   */
  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.setAttribute(
      'data-theme',
      this.isDarkMode ? 'dark' : 'light'
    );
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  private loadThemePreference(): void {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      this.isDarkMode = true;
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }
}
