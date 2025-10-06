import { Module, Global } from '@nestjs/common';
import { CurrencyService } from './services/currency.service';
import { CacheService } from './services/cache.service';
import { CircuitBreakerService } from './services/circuit-breaker.service';
import { NormalizationService } from './services/normalization.service';

@Global()
@Module({
  providers: [
    CurrencyService,
    CacheService,
    CircuitBreakerService,
    NormalizationService,
  ],
  exports: [
    CurrencyService,
    CacheService,
    CircuitBreakerService,
    NormalizationService,
  ],
})
export class CommonModule {}
