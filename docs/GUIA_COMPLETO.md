# 📊 StockWatch — Guia Completo do Projeto

**Unidade Curricular:** Programação Web II  
**Tecnologias:** Angular 17 · TypeScript · Finnhub API · SCSS

---

## 🗂️ Estrutura de Ficheiros

```
stock-portfolio/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── portfolio-table/
│   │   │   │   ├── portfolio-table.component.ts    ← Lógica da tabela (sort, eventos)
│   │   │   │   ├── portfolio-table.component.html  ← Template da tabela com totais
│   │   │   │   └── portfolio-table.component.scss  ← Estilos da tabela
│   │   │   ├── portfolio-summary/
│   │   │   │   ├── portfolio-summary.component.ts  ← Cards de sumário
│   │   │   │   ├── portfolio-summary.component.html
│   │   │   │   └── portfolio-summary.component.scss
│   │   │   └── add-stock-modal/
│   │   │       ├── add-stock-modal.component.ts    ← Modal de adição de ação
│   │   │       ├── add-stock-modal.component.html
│   │   │       └── add-stock-modal.component.scss
│   │   ├── models/
│   │   │   └── stock.model.ts                      ← Interfaces TypeScript
│   │   ├── pipes/
│   │   │   └── variation.pipe.ts                   ← Pipes de formatação de variação
│   │   ├── services/
│   │   │   └── portfolio.service.ts                ← Serviço: JSON + API Finnhub
│   │   ├── app.component.ts                        ← Componente raiz (controlador)
│   │   ├── app.component.html
│   │   ├── app.component.scss
│   │   └── app.module.ts                           ← Módulo principal Angular
│   ├── assets/
│   │   └── data/
│   │       └── portfolio.json                      ← Carteira de ações (dados iniciais)
│   ├── environments/
│   │   ├── environment.ts                          ← Chave da API (desenvolvimento)
│   │   └── environment.prod.ts                     ← Chave da API (produção)
│   ├── styles.scss                                 ← Estilos globais + variáveis CSS
│   ├── main.ts
│   └── index.html
├── angular.json
├── package.json
├── tsconfig.json
└── tsconfig.app.json
```

---

## ⚙️ Como Correr o Projeto — Passo a Passo

### 1. Pré-requisitos

```bash
# Verifica se tens Node.js instalado (versão 18+ recomendada)
node --version

# Verifica se tens o Angular CLI
ng version

# Se não tiveres o Angular CLI:
npm install -g @angular/cli
```

### 2. Criar o projeto Angular

```bash
# Cria o projeto (escolhe SCSS quando perguntado)
ng new stock-portfolio --style=scss --routing=false

cd stock-portfolio
```

### 3. Substituir/criar os ficheiros

Copia todos os ficheiros fornecidos para as pastas correspondentes dentro de `src/`.

> **Nota:** Cria as pastas que não existam:
> ```bash
> mkdir -p src/app/components/portfolio-table
> mkdir -p src/app/components/portfolio-summary
> mkdir -p src/app/components/add-stock-modal
> mkdir -p src/app/models
> mkdir -p src/app/pipes
> mkdir -p src/app/services
> mkdir -p src/assets/data
> mkdir -p src/environments
> ```

### 4. Obter a chave da API Finnhub (GRATUITA)

1. Vai a [https://finnhub.io/register](https://finnhub.io/register)
2. Cria uma conta gratuita
3. Copia a tua **API Key** do dashboard
4. Cola-a em `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  finnhubApiKey: 'SUA_CHAVE_AQUI',  // ← aqui
};
```

> ⚠️ O plano gratuito do Finnhub permite **60 chamadas/minuto**, mais que suficiente para uso académico.

### 5. Instalar dependências e arrancar

```bash
npm install
ng serve
```

Abre o browser em: **http://localhost:4200**

---

## 📐 Arquitetura e Decisões Técnicas

### Fluxo de dados

```
portfolio.json
      │
      ▼
PortfolioService.loadPortfolio()     ← HttpClient GET (assets)
      │
      ▼
PortfolioService.enrichPortfolio()   ← forkJoin([getQuote(ticker), ...])
      │                                  Chamadas paralelas à API Finnhub
      ▼
AppComponent                         ← Calcula summary, guarda no LocalStorage
      │
      ├─▶ PortfolioSummaryComponent  ← Exibe os 4 cards de totais
      └─▶ PortfolioTableComponent    ← Exibe a tabela com sort e remoção
```

### Padrões Angular utilizados

| Padrão | Onde | Porquê |
|--------|------|--------|
| `@Input()` / `@Output()` | Todos os componentes filho | Comunicação unidirecional pai → filho |
| `EventEmitter` | portfolio-table, add-modal | Filho notifica pai (remoção, adição) |
| `forkJoin` | PortfolioService | Chamadas paralelas à API (mais eficiente) |
| `HttpClient` | PortfolioService | Consumo de API REST e JSON local |
| `Pipe` personalizado | variation.pipe.ts | Formatação reutilizável de variação |
| `trackBy` | portfolio-table | Performance no `*ngFor` |
| `@ViewChild` | AppComponent | Referência ao modal para o abrir |

---

## 🧮 Cálculos — Explicação Detalhada

### Por ação (linha a linha):

```typescript
totalInvested    = quantity × purchasePrice
currentValue     = quantity × currentPrice        // currentPrice vem da API
variationPercent = (currentValue / totalInvested - 1) × 100
```

**Exemplo (AAPL):**
- Quantidade: 15 ações
- Preço de compra: $148.50
- Cotação atual: $192.35 (hipotético)

```
totalInvested    = 15 × 148.50 = $2,227.50
currentValue     = 15 × 192.35 = $2,885.25
variationPercent = (2885.25 / 2227.50 - 1) × 100 = +29.53%
```

### Para o total da carteira:

```typescript
totalInvested        = Σ(totalInvested de cada ação)
totalCurrentValue    = Σ(currentValue de cada ação)
totalVariationAbs    = totalCurrentValue - totalInvested
totalVariationPct    = (totalCurrentValue / totalInvested - 1) × 100
```

---

## 🎨 Sistema de Design

### Variáveis CSS (modo claro/escuro automático)

O sistema de temas usa variáveis CSS nativas — sem dependências externas:

```scss
:root {
  --positive-color: #16a34a;   /* Verde para ganhos */
  --negative-color: #dc2626;   /* Vermelho para perdas */
  --accent-color:   #3b82f6;   /* Azul primário */
  /* ... */
}

[data-theme="dark"] {
  --positive-color: #4ade80;
  --negative-color: #f87171;
  /* ... */
}
```

### Pipe de cor de variação

```typescript
// variation.pipe.ts
transform(value: number): string {
  if (value > 0) return 'positive';  // CSS: color: var(--positive-color)
  if (value < 0) return 'negative';  // CSS: color: var(--negative-color)
  return 'neutral';                  // CSS: color: var(--neutral-color)
}
```

Usado no template assim:
```html
<span [ngClass]="stock.variationPercent | variationColor">
  {{ stock.variationPercent | variationFormat }}
</span>
```

---

## 💾 LocalStorage — Persistência de Dados

A carteira é automaticamente guardada no LocalStorage sempre que há alterações:

```typescript
// Guardar
localStorage.setItem('portfolio', JSON.stringify(stocks));

// Carregar (prioritário sobre o JSON)
const saved = localStorage.getItem('portfolio');
return saved ? JSON.parse(saved) : null;

// Repor carteira original
localStorage.removeItem('portfolio');
```

**Fluxo:**
1. App abre → verifica LocalStorage
2. Se existir → usa dados guardados
3. Se não existir → carrega `portfolio.json`
4. Qualquer adição/remoção → guarda automaticamente no LocalStorage
5. Botão 🔄 repõe o `portfolio.json` original

---

## ⭐ Sugestões para Melhorar a Nota

### Funcionalidades extra (impacto alto)

| Funcionalidade | Complexidade | Impacto |
|----------------|:---:|:---:|
| Gráfico de evolução do portfólio (Chart.js ou ngx-charts) | Média | ⭐⭐⭐ |
| Filtro/pesquisa por empresa ou ticker | Baixa | ⭐⭐ |
| Exportar carteira para CSV | Baixa | ⭐⭐ |
| Paginação da tabela | Média | ⭐⭐ |
| Auto-refresh de cotações (timer RxJS) | Baixa | ⭐⭐⭐ |
| Histórico de transações por ação | Alta | ⭐⭐⭐ |
| Backend Node.js + Express como proxy da API | Alta | ⭐⭐⭐⭐ |
| Testes unitários com Jasmine/Karma | Alta | ⭐⭐⭐⭐ |

### Auto-refresh com RxJS (exemplo simples)

```typescript
// No AppComponent, após o ngOnInit:
import { interval } from 'rxjs';
import { switchMap } from 'rxjs/operators';

// Atualiza cotações a cada 60 segundos
interval(60_000)
  .pipe(takeUntil(this.destroy$))
  .subscribe(() => this.fetchQuotes());
```

### Gráfico com ngx-charts (exemplo)

```bash
npm install @swimlane/ngx-charts
```

```typescript
// Dados para gráfico de pizza (peso de cada ação na carteira)
get chartData() {
  return this.stocks.map(s => ({
    name: s.ticker,
    value: s.currentValue
  }));
}
```

---

## 🔒 Segurança da API Key

> **Nunca** exponhas a API key num repositório público (GitHub, GitLab, etc.)

Opções para proteger a chave:

1. **Proxy local** (recomendado para académico): cria um servidor Node.js que faz as chamadas à API e retorna os dados ao frontend — a chave fica no backend.

2. **`.gitignore`**: adiciona `src/environments/environment.ts` ao `.gitignore` e cria um `environment.example.ts` sem a chave real.

3. **Variáveis de ambiente do sistema**: para deploy em produção, usa serviços como Vercel/Netlify com variáveis de ambiente.

---

## 🐛 Resolução de Problemas Comuns

| Problema | Causa | Solução |
|----------|-------|---------|
| `N/D` em todas as cotações | API key inválida ou em falta | Verifica `environment.ts` |
| `CORS error` na consola | Finnhub bloqueou o pedido | Usa um proxy Angular (`proxy.conf.json`) |
| Estilos não carregam | SCSS não configurado | Verifica `angular.json` → `styles` |
| `Cannot find module` | Importação errada | Confirma os caminhos em `app.module.ts` |
| LocalStorage com dados antigos | Cache do browser | Clica em 🔄 "Repor carteira original" |

---

## 🌐 API Alternativas (caso Finnhub não funcione)

| API | Plano Gratuito | Notas |
|-----|:-:|-------|
| [Finnhub](https://finnhub.io) | ✅ 60 req/min | Recomendada |
| [Alpha Vantage](https://www.alphavantage.co) | ✅ 25 req/dia | Mais lento |
| [Marketstack](https://marketstack.com) | ✅ 100 req/mês | Dados EOD apenas |
| [Yahoo Finance (unofficial)](https://github.com/gadicc/node-yahoo-finance2) | ✅ | Não oficial, pode falhar |

---

*Gerado para Programação Web II — StockWatch v1.0*
