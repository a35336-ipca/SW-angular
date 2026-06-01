import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
  PortfolioStock,
  PortfolioData,
  FinnhubQuote,
  EnrichedStock,
} from '../models/stock.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PortfolioService {
  private readonly PORTFOLIO_URL = 'assets/data/portfolio.json';
  private readonly FINNHUB_BASE = 'https://finnhub.io/api/v1';

  constructor(private http: HttpClient) {}

  /**
   * Carrega a carteira a partir do ficheiro JSON local
   */
  loadPortfolio(): Observable<PortfolioData> {
    return this.http.get<PortfolioData>(this.PORTFOLIO_URL);
  }

  /**
   * Obtém a cotação atual de um ticker via API Finnhub
   */
  getQuote(ticker: string): Observable<FinnhubQuote | null> {
    const params = new HttpParams()
      .set('symbol', ticker)
      .set('token', environment.finnhubApiKey);

    return this.http
      .get<FinnhubQuote>(`${this.FINNHUB_BASE}/quote`, { params })
      .pipe(
        catchError((err) => {
          console.error(`Erro ao obter cotação de ${ticker}:`, err);
          return of(null);
        })
      );
  }

  /**
   * Enriquece a lista de ações com cotações atuais e cálculos
   * Usa forkJoin para fazer todas as chamadas à API em paralelo
   */
  enrichPortfolio(stocks: PortfolioStock[]): Observable<EnrichedStock[]> {
    const quoteRequests = stocks.map((stock) => this.getQuote(stock.ticker));

    return forkJoin(quoteRequests).pipe(
      map((quotes) =>
        stocks.map((stock, index) => {
          const quote = quotes[index];
          const currentPrice = quote?.c ?? 0;
          const totalInvested = stock.quantity * stock.purchasePrice;
          const currentValue = stock.quantity * currentPrice;

          // Variação: (valor atual / valor investido) - 1
          const variationPercent =
            totalInvested > 0 ? (currentValue / totalInvested - 1) * 100 : 0;

          return {
            ...stock,
            currentPrice,
            totalInvested,
            currentValue,
            variationPercent,
            isLoading: false,
            hasError: quote === null,
          } as EnrichedStock;
        })
      )
    );
  }

  /**
   * Guarda a carteira no LocalStorage (funcionalidade extra)
   */
  savePortfolioToLocalStorage(stocks: PortfolioStock[]): void {
    localStorage.setItem('portfolio', JSON.stringify(stocks));
  }

  /**
   * Carrega a carteira do LocalStorage (se existir)
   */
  loadPortfolioFromLocalStorage(): PortfolioStock[] | null {
    const data = localStorage.getItem('portfolio');
    return data ? JSON.parse(data) : null;
  }

  /**
   * Remove a carteira do LocalStorage
   */
  clearLocalStorage(): void {
    localStorage.removeItem('portfolio');
  }
}
