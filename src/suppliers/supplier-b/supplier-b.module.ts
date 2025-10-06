import { Module } from '@nestjs/common';
import { SupplierBController } from './supplier-b.controller';
import { SupplierBService } from './supplier-b.service';

@Module({
  controllers: [SupplierBController],
  providers: [SupplierBService],
})
export class SupplierBModule {}
