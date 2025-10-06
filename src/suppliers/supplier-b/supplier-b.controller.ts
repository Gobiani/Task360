import { Controller, Get, Query, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { SupplierBService } from './supplier-b.service';

@Controller('supplierB')
export class SupplierBController {
  private readonly logger = new Logger(SupplierBController.name);

  constructor(private readonly supplierBService: SupplierBService) {}

  @Get('hotels')
  async getHotels(
    @Query('destination') destination?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('adults') adults?: string,
    @Query('delayMs') delayMs?: string,
    @Query('fail') fail?: string,
  ) {
    const queryData = {
      destination,
      from,
      to,
      adults: adults ? parseInt(adults, 10) : undefined,
      delayMs: delayMs ? parseInt(delayMs, 10) : undefined,
      fail: fail === 'true',
    };

    this.logger.log(`Received hotels request: ${JSON.stringify(queryData)}`);

    // Simulate delay if requested
    if (queryData.delayMs) {
      this.logger.log(`Simulating delay of ${queryData.delayMs}ms`);
      await new Promise((resolve) => setTimeout(resolve, queryData.delayMs));
    }

    // Simulate failure if requested
    if (queryData.fail) {
      this.logger.error('Simulating failure');
      throw new HttpException('Simulated failure', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return this.supplierBService.getHotels(queryData);
  }
}
