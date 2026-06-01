/**
 * Representa uma ação da carteira carregada do ficheiro JSON
 */
export interface PortfolioStock {
  ticker: string;       // Ex: "AAPL"
  company: string;      // Ex: "Apple Inc."
  purchaseDate: string; // Ex: "2024-01-15"
  quantity: number;     // Quantidade de ações
  purchasePrice: number;// Preço unitário de compra (€ ou $)
}

/**
 * Representa uma ação com os dados calculados e a cotação atual
 */
export interface EnrichedStock extends PortfolioStock {
  currentPrice: number;       // Cotação atual (via API)
  totalInvested: number;      // quantity × purchasePrice
  currentValue: number;       // quantity × currentPrice
  variationPercent: number;   // (currentValue / totalInvested) - 1
  isLoading: boolean;         // Estado de carregamento da API
  hasError: boolean;          // Erro ao obter cotação
}

/**
 * Sumário total da carteira
 */
export interface PortfolioSummary {
  totalInvested: number;
  totalCurrentValue: number;
  totalVariationPercent: number;
  totalVariationAbsolute: number;
}

/**
 * Resposta da API Finnhub para cotação
 */
export interface FinnhubQuote {
  c: number;  // Current price
  d: number;  // Change
  dp: number; // Percent change
  h: number;  // High price of the day
  l: number;  // Low price of the day
  o: number;  // Open price of the day
  pc: number; // Previous close price
  t: number;  // Timestamp
}

/**
 * Estrutura do ficheiro JSON da carteira
 */
export interface PortfolioData {
  portfolio: PortfolioStock[];
  currency: string;
  lastUpdated: string;
}
