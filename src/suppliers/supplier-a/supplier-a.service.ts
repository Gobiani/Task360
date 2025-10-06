import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SupplierAService {
  private readonly logger = new Logger(SupplierAService.name);

  search(query: any) {
    this.logger.log(`Searching for hotels in ${query.city}`);

    // Mock data
    const response = {
      hotels: [
        {
          id: 'A-001',
          title: 'Grand Riverside',
          city: query.city || 'PRG',
          stars: 4,
          addr: 'Národní 12, Prague',
          gallery: ['https://supplier-a.com/images/grand-riverside-1.jpg'],
          rooms: [
            {
              code: 'DLX-K',
              board: 'BB',
              ref: true,
              freeCancelUntil: '2025-11-01T23:59:59Z',
              price: {
                currency: 'EUR',
                base: 150.0,
                taxes: 18.0,
                total: 168.0,
              },
            },
            {
              code: 'STD-Q',
              board: 'RO',
              ref: false,
              freeCancelUntil: null,
              price: {
                currency: 'EUR',
                base: 120.0,
                taxes: 14.0,
                total: 134.0,
              },
            },
          ],
        },
        {
          id: 'A-002',
          title: 'Boutique Hotel Central',
          city: query.city || 'PRG',
          stars: 5,
          addr: 'Václavské náměstí 1, Prague',
          gallery: [
            'https://supplier-a.com/images/boutique-central-1.jpg',
            'https://supplier-a.com/images/boutique-central-2.jpg',
          ],
          rooms: [
            {
              code: 'SUI-K',
              board: 'HB',
              ref: true,
              freeCancelUntil: '2025-11-05T23:59:59Z',
              price: {
                currency: 'EUR',
                base: 280.0,
                taxes: 32.0,
                total: 312.0,
              },
            },
          ],
        },
        {
          id: 'A-003',
          title: 'Budget Inn',
          city: query.city || 'PRG',
          stars: 2,
          addr: 'Žitná 45, Prague',
          gallery: ['https://supplier-a.com/images/budget-inn-1.jpg'],
          rooms: [
            {
              code: 'ECO-T',
              board: 'RO',
              ref: false,
              freeCancelUntil: null,
              price: {
                currency: 'EUR',
                base: 45.0,
                taxes: 5.0,
                total: 50.0,
              },
            },
          ],
        },
      ],
      requestId: `A-${Date.now()}`,
    };

    return response;
  }
}
