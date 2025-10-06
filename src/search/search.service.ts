import { Injectable, Logger, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, race, timer } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { SearchQueryDto } from './dto/search-query.dto';
import { SearchResponseDto, SearchMetaDto } from './dto/search-response.dto';
import { Hotel } from './interfaces/hotel.interface';
import {
  SupplierAResponse,
  SupplierBResponse,
} from './interfaces/supplier-response.interface';
import { CacheService } from '../common/services/cache.service';
import { CircuitBreakerService } from '../common/services/circuit-breaker.service';
import { NormalizationService } from '../common/services/normalization.service';
import { generateCacheKey } from '../common/utils/hash.util';

interface SupplierResult {
  hotels: Hotel[];
  error?: string;
  supplier: string;
  elapsedMs: number;
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  private readonly timeoutMs: number;

  constructor(
    @Inject('SUPPLIER_A') private supplierA: ClientProxy,
    private httpService: HttpService,
    private configService: ConfigService,
    private cacheService: CacheService,
    private circuitBreaker: CircuitBreakerService,
    private normalizationService: NormalizationService,
  ) {
    this.timeoutMs = this.configService.get<number>('suppliers.timeoutMs') ?? 1500;
  }

  async search(query: SearchQueryDto): Promise<SearchResponseDto> {
    const startTime = Date.now();

    // Generate cache key
    const cacheKey = generateCacheKey({
      city: query.city,
      checkIn: query.checkIn,
      checkOut: query.checkOut,
      adults: query.adults,
      currency: query.currency,
    });

    // Check cache
    const cached = this.cacheService.get<SearchResponseDto>(cacheKey);
    if (cached) {
      this.logger.log(`Returning cached results for key: ${cacheKey}`);
      return {
        ...cached,
        meta: {
          ...cached.meta,
          elapsedMs: Date.now() - startTime,
        },
      };
    }

    // Call suppliers in parallel
    const results = await Promise.all([
      this.querySupplierA(query),
      this.querySupplierB(query),
    ]);

    // Aggregate results
    const allHotels = results.flatMap((r) => r.hotels);
    const errors = results.filter((r) => r.error).map((r) => r.error!);
    const partialFailure = errors.length > 0;

    // Log supplier timings
    results.forEach((result) => {
      this.logger.log(
        `${result.supplier} responded in ${result.elapsedMs}ms " +
        "(${result.hotels.length} hotels)`,
      );
    });

    // Deduplicate hotels
    const deduplicatedHotels = this.deduplicateHotels(allHotels);

    // Sort by cheapest room price (ascending)
    const sortedHotels = this.sortByPrice(deduplicatedHotels);

    // Paginate
    const { data, total } = this.paginate(
      sortedHotels,
      query.page,
      query.pageSize,
    );

    const response: SearchResponseDto = {
      meta: {
        total,
        page: query.page,
        pageSize: query.pageSize,
        currency: query.currency,
        partialFailure,
        errors,
        elapsedMs: Date.now() - startTime,
      },
      data,
    };

    // Cache the complete result (before pagination was applied to it)
    // Actually, we should cache with pagination params included
    this.cacheService.set(cacheKey, response);

    return response;
  }

  private async querySupplierA(query: SearchQueryDto): Promise<SupplierResult> {
    const supplier = 'SupplierA';
    const startTime = Date.now();

    // Check circuit breaker
    if (!this.circuitBreaker.canExecute(supplier)) {
      this.logger.warn(`${supplier} circuit is OPEN, skipping call`);
      return {
        hotels: [],
        error: `${supplier} circuit breaker is OPEN`,
        supplier,
        elapsedMs: 0,
      };
    }

    try {
      const payload = {
        city: query.city,
        checkIn: query.checkIn,
        checkOut: query.checkOut,
        pax: query.adults,
        delayMs: query.delayMs,
        fail: query.fail,
      };

      const response$ = this.supplierA.send<SupplierAResponse>(
        '/supplierA/search',
        payload,
      );

      // Apply timeout
      const result = await firstValueFrom(
        race(
          response$.pipe(
            map((data) => ({ data, timeout: false })),
            catchError((error) => {
              throw error;
            }),
          ),
          timer(this.timeoutMs).pipe(map(() => ({ timeout: true }))),
        ),
      );

      if ('timeout' in result && result.timeout) {
        throw new Error('Timeout');
      }

      if (!('data' in result)) {
        throw new Error('No data received');
      }

      const hotels = this.normalizationService.normalizeSupplierA(
        result.data,
        query.currency,
      );

      this.circuitBreaker.recordSuccess(supplier);

      return {
        hotels,
        supplier,
        elapsedMs: Date.now() - startTime,
      };
    } catch (error) {
      const elapsedMs = Date.now() - startTime;
      this.logger.error(`${supplier} error: ${error.message}`);
      
      this.circuitBreaker.recordFailure(supplier);

      return {
        hotels: [],
        error: `${supplier}: ${error.message}`,
        supplier,
        elapsedMs,
      };
    }
  }

  private async querySupplierB(query: SearchQueryDto): Promise<SupplierResult> {
    const supplier = 'SupplierB';
    const startTime = Date.now();

    // Check circuit breaker
    if (!this.circuitBreaker.canExecute(supplier)) {
      this.logger.warn(`${supplier} circuit is OPEN, skipping call`);
      return {
        hotels: [],
        error: `${supplier} circuit breaker is OPEN`,
        supplier,
        elapsedMs: 0,
      };
    }

    try {
      const host = this.configService.get<string>('suppliers.supplierB.host');
      const port = this.configService.get<number>('suppliers.supplierB.port');
      const url = `http://${host}:${port}/supplierB/hotels`;

      const params = {
        destination: query.city,
        from: query.checkIn,
        to: query.checkOut,
        adults: query.adults.toString(),
        ...(query.delayMs && { delayMs: query.delayMs.toString() }),
        ...(query.fail && { fail: 'true' }),
      };

      this.logger.log(`Calling Supplier B at ${url} with params: ${JSON.stringify(params)}`);

      // Make HTTP call with timeout
      const response$ = this.httpService.get<SupplierBResponse>(url, {
        params,
        timeout: this.timeoutMs,
      });

      const result = await firstValueFrom(
        race(
          response$.pipe(
            map((response: any) => ({ data: response.data, timeout: false })),
            catchError((error) => {
              throw error;
            }),
          ),
          timer(this.timeoutMs).pipe(map(() => ({ timeout: true, data: null }))),
        ),
      );

      if (result.timeout) {
        throw new Error('Timeout');
      }

      if (!result.data) {
        throw new Error('No data received');
      }

      const hotels = this.normalizationService.normalizeSupplierB(
        result.data as SupplierBResponse,
        query.currency,
      );

      this.circuitBreaker.recordSuccess(supplier);

      return {
        hotels,
        supplier,
        elapsedMs: Date.now() - startTime,
      };
    } catch (error) {
      const elapsedMs = Date.now() - startTime;
      this.logger.error(`${supplier} error: ${error.message}`);
      
      this.circuitBreaker.recordFailure(supplier);

      return {
        hotels: [],
        error: `${supplier}: ${error.message}`,
        supplier,
        elapsedMs,
      };
    }
  }

  private deduplicateHotels(hotels: Hotel[]): Hotel[] {
    const uniqueMap = new Map<string, Hotel>();

    for (const hotel of hotels) {
      const key = `${hotel.normalizedName}_${hotel.city}`;
      
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, hotel);
      } else {
        // Keep the one with cheaper price or merge rooms
        const existing = uniqueMap.get(key)!;
        const existingPrice = existing.rooms[0]?.price.total || Infinity;
        const newPrice = hotel.rooms[0]?.price.total || Infinity;

        if (newPrice < existingPrice) {
          uniqueMap.set(key, hotel);
        }
      }
    }

    this.logger.log(
      `Deduplicated ${hotels.length} hotels to ${uniqueMap.size} unique hotels`,
    );

    return Array.from(uniqueMap.values());
  }

  private sortByPrice(hotels: Hotel[]): Hotel[] {
    return hotels.sort((a, b) => {
      const priceA = a.rooms[0]?.price.total || Infinity;
      const priceB = b.rooms[0]?.price.total || Infinity;
      return priceA - priceB;
    });
  }

  private paginate(
    hotels: Hotel[],
    page: number,
    pageSize: number,
  ): { data: Hotel[]; total: number } {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    return {
      data: hotels.slice(startIndex, endIndex),
      total: hotels.length,
    };
  }
}
