import { Component, Input } from '@angular/core';
import { PortfolioSummary } from '../../models/stock.model';

@Component({
  selector: 'app-portfolio-summary',
  templateUrl: './portfolio-summary.component.html',
  styleUrls: ['./portfolio-summary.component.scss'],
  standalone: false,
})
export class PortfolioSummaryComponent {
  @Input() summary!: PortfolioSummary;
  @Input() currency = 'USD';
  @Input() lastUpdated = '';
}
