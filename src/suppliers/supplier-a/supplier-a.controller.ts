import { Controller, Logger } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { SupplierAService } from './supplier-a.service';

@Controller()
export class SupplierAController {
  private readonly logger = new Logger(SupplierAController.name);

  constructor(private readonly supplierAService: SupplierAService) {}

  @MessagePattern('/supplierA/search')
  async search(data: any) {
    this.logger.log(`Received search request: ${JSON.stringify(data)}`);

    // Simulate delay if requested
    if (data.delayMs) {
      this.logger.log(`Simulating delay of ${data.delayMs}ms`);
      await new Promise((resolve) => setTimeout(resolve, data.delayMs));
    }

    // Simulate failure if requested
    if (data.fail) {
      this.logger.error('Simulating failure');
      throw new Error('Simulated failure');
    }

    return this.supplierAService.search(data);
  }
}
