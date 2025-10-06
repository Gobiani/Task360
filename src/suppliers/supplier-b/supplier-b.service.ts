import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SupplierBService {
  private readonly logger = new Logger(SupplierBService.name);

  getHotels(query: any) {
    this.logger.log(`Searching for hotels in ${query.destination}`);

    // Mock data - Note: "Grand Riverside" also exists in Supplier A (for deduplication testing)
    const response = {
      items: [
        {
          hotelCode: 'B-777',
          name: 'Grand Riverside',
          cityCode: query.destination || 'PRG',
          rating: 'FOUR',
          address: 'Narodni 12, Prague',
          images: ['https://supplier-b.com/images/grand-riverside-1.jpg'],
          offers: [
            {
              room: 'DLX-K',
              meal: 'B&B',
              cancellable: true,
              cancelUntil: '2025-11-01T23:59:59Z',
              amount: {
                cur: 'USD',
                net: 180.5,
                tax: 19.5,
                gross: 200.0,
              },
            },
          ],
        },
        {
          hotelCode: 'B-888',
          name: 'Modern Apartments',
          cityCode: query.destination || 'PRG',
          rating: 'THREE',
          address: 'Karlova 8, Prague',
          images: [
            'https://supplier-b.com/images/modern-apartments-1.jpg',
            'https://supplier-b.com/images/modern-apartments-2.jpg',
          ],
          offers: [
            {
              room: 'APT-2BR',
              meal: 'SC',
              cancellable: true,
              cancelUntil: '2025-10-30T23:59:59Z',
              amount: {
                cur: 'USD',
                net: 135.0,
                tax: 15.0,
                gross: 150.0,
              },
            },
          ],
        },
        {
          hotelCode: 'B-999',
          name: 'Luxury Palace',
          cityCode: query.destination || 'PRG',
          rating: 'FIVE',
          address: 'Pařížská 30, Prague',
          images: ['https://supplier-b.com/images/luxury-palace-1.jpg'],
          offers: [
            {
              room: 'ROYAL-SUI',
              meal: 'FB',
              cancellable: true,
              cancelUntil: '2025-11-10T23:59:59Z',
              amount: {
                cur: 'USD',
                net: 450.0,
                tax: 50.0,
                gross: 500.0,
              },
            },
          ],
        },
      ],
      trace: `B-${Date.now()}`,
    };

    return response;
  }
}
