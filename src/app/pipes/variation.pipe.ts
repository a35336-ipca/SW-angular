import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe que retorna a classe CSS consoante a variação percentual
 * Uso no template: {{ variation | variationColor }}
 */
@Pipe({
  name: 'variationColor',
  standalone: false,
})
export class VariationColorPipe implements PipeTransform {
  transform(value: number): string {
    if (value > 0) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  }
}

/**
 * Pipe que formata a variação percentual com sinal + ou -
 * Uso no template: {{ variation | variationFormat }}
 */
@Pipe({
  name: 'variationFormat',
  standalone: false,
})
export class VariationFormatPipe implements PipeTransform {
  transform(value: number, decimals: number = 2): string {
    const prefix = value > 0 ? '+' : '';
    return `${prefix}${value.toFixed(decimals)}%`;
  }
}
