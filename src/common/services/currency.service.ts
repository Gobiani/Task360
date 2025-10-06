import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface Price {
  currency: string;
  base: number;
  taxes: number;
  total: number;
}

@Injectable()
export class CurrencyService {
  private readonly logger = new Logger(CurrencyService.name);
  private readonly fxRates: Map<string, number>;

  constructor(private configService: ConfigService) {
    this.fxRates = new Map();
    this.initializeFxRates();
  }

  private initializeFxRates() {
    const rates = this.configService.get('fxRates');
    
    // To USD
    this.fxRates.set('EUR_USD', rates.EUR_TO_USD);
    this.fxRates.set('GBP_USD', rates.GBP_TO_USD);
    this.fxRates.set('USD_USD', 1.0);
    
    // To EUR
    this.fxRates.set('USD_EUR', rates.USD_TO_EUR);
    this.fxRates.set('EUR_EUR', 1.0);
    this.fxRates.set('GBP_EUR', rates.GBP_TO_USD * rates.USD_TO_EUR);
    
    // To GBP
    this.fxRates.set('USD_GBP', rates.USD_TO_GBP);
    this.fxRates.set('EUR_GBP', rates.EUR_TO_USD * rates.USD_TO_GBP);
    this.fxRates.set('GBP_GBP', 1.0);

    this.logger.log(`Initialized FX rates: ${this.fxRates.size} currency pairs`);
  }

  /**
   * Convert price from one currency to another
   */
  convertPrice(price: Price, targetCurrency: string): Price {
    if (price.currency === targetCurrency) {
      return price;
    }

    const rateKey = `${price.currency}_${targetCurrency}`;
    const rate = this.fxRates.get(rateKey);

    if (!rate) {
      this.logger.warn(
        `Exchange rate not found for ${rateKey}, returning original price`,
      );
      return price;
    }

    const convertedBase = this.round(price.base * rate);
    const convertedTaxes = this.round(price.taxes * rate);
    const convertedTotal = this.round(price.total * rate);

    this.logger.debug(
      `Converted ${price.currency} to ${targetCurrency} using rate ${rate}: ${price.total} -> ${convertedTotal}`,
    );

    return {
      currency: targetCurrency,
      base: convertedBase,
      taxes: convertedTaxes,
      total: convertedTotal,
    };
  }

  /**
   * Round to 2 decimal places
   */
  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }

  /**
   * Get exchange rate between two currencies
   */
  getRate(from: string, to: string): number | undefined {
    return this.fxRates.get(`${from}_${to}`);
  }

  /**
   * Check if currency is supported
   */
  isSupportedCurrency(currency: string): boolean {
    return ['USD', 'EUR', 'GBP'].includes(currency.toUpperCase());
  }
}
