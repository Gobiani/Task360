import { Injectable, Logger } from '@nestjs/common';
import { normalizeHotelName } from '../utils/normalize-name.util';
import { Hotel, Room } from '../../search/interfaces/hotel.interface';
import {
  SupplierAResponse,
  SupplierBResponse,
} from '../../search/interfaces/supplier-response.interface';
import { CurrencyService, Price } from './currency.service';

@Injectable()
export class NormalizationService {
  private readonly logger = new Logger(NormalizationService.name);

  constructor(private currencyService: CurrencyService) {}

  /**
   * Normalize Supplier A response to common Hotel interface
   */
  normalizeSupplierA(response: SupplierAResponse, targetCurrency: string): Hotel[] {
    if (!response?.hotels || !Array.isArray(response.hotels)) {
      this.logger.warn('Invalid Supplier A response structure');
      return [];
    }

    return response.hotels.map((hotel) => ({
      hotelId: hotel.id,
      name: hotel.title.trim(),
      normalizedName: normalizeHotelName(hotel.title),
      city: hotel.city,
      starRating: hotel.stars,
      address: hotel.addr,
      supplier: 'SupplierA',
      rooms: this.normalizeSupplierARooms(hotel.rooms || [], targetCurrency),
      images: hotel.gallery || [],
    }));
  }

  /**
   * Normalize Supplier B response to common Hotel interface
   */
  normalizeSupplierB(response: SupplierBResponse, targetCurrency: string): Hotel[] {
    if (!response?.items || !Array.isArray(response.items)) {
      this.logger.warn('Invalid Supplier B response structure');
      return [];
    }

    return response.items.map((item) => ({
      hotelId: item.hotelCode,
      name: item.name.trim(),
      normalizedName: normalizeHotelName(item.name),
      city: item.cityCode,
      starRating: this.convertRating(item.rating),
      address: item.address,
      supplier: 'SupplierB',
      rooms: this.normalizeSupplierBRooms(item.offers || [], targetCurrency),
      images: item.images || [],
    }));
  }

  private normalizeSupplierARooms(rooms: any[], targetCurrency: string): Room[] {
    return rooms.map((room) => {
      const price: Price = {
        currency: room.price.currency,
        base: room.price.base,
        taxes: room.price.taxes,
        total: room.price.total,
      };

      const convertedPrice = this.currencyService.convertPrice(price, targetCurrency);

      return {
        roomCode: room.code,
        board: room.board,
        refundable: room.ref,
        freeCancellationUntil: room.freeCancelUntil,
        price: convertedPrice,
      };
    });
  }

  private normalizeSupplierBRooms(offers: any[], targetCurrency: string): Room[] {
    return offers.map((offer) => {
      const price: Price = {
        currency: offer.amount.cur,
        base: offer.amount.net,
        taxes: offer.amount.tax,
        total: offer.amount.gross,
      };

      const convertedPrice = this.currencyService.convertPrice(price, targetCurrency);

      return {
        roomCode: offer.room,
        board: offer.meal,
        refundable: offer.cancellable,
        freeCancellationUntil: offer.cancelUntil,
        price: convertedPrice,
      };
    });
  }

  private convertRating(rating: string): number {
    const ratingMap: Record<string, number> = {
      ONE: 1,
      TWO: 2,
      THREE: 3,
      FOUR: 4,
      FIVE: 5,
    };

    return ratingMap[rating] || 0;
  }
}
