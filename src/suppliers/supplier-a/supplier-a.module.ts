import { Module } from '@nestjs/common';
import { SupplierAController } from './supplier-a.controller';
import { SupplierAService } from './supplier-a.service';

@Module({
  controllers: [SupplierAController],
  providers: [SupplierAService],
})
export class SupplierAModule {}
