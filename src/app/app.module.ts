import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';

import { AppComponent } from './app.component';
import { PortfolioTableComponent } from './components/portfolio-table/portfolio-table.component';
import { PortfolioSummaryComponent } from './components/portfolio-summary/portfolio-summary.component';
import { AddStockModalComponent } from './components/add-stock-modal/add-stock-modal.component';
import { SellStockModalComponent } from './components/sell-stock-modal/sell-stock-modal.component';
import { VariationColorPipe, VariationFormatPipe } from './pipes/variation.pipe';

@NgModule({
  declarations: [
    AppComponent,
    PortfolioTableComponent,
    PortfolioSummaryComponent,
    AddStockModalComponent,
    SellStockModalComponent,
    VariationColorPipe,
    VariationFormatPipe,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    FormsModule,
  ],
  providers: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
