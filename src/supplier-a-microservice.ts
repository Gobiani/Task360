import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { SupplierAModule } from './suppliers/supplier-a/supplier-a.module';

async function bootstrap() {
  const logger = new Logger('SupplierA');
  const port = parseInt(process.env.SUPPLIER_A_PORT || '3001', 10) || 3001;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    SupplierAModule,
    {
      transport: Transport.TCP,
      options: {
        host: 'localhost',
        port,
      },
    },
  );

  await app.listen();
  logger.log(`Supplier A Microservice is listening on TCP port ${port}`);
}

bootstrap();
