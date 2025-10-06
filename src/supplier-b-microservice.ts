import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { SupplierBModule } from './suppliers/supplier-b/supplier-b.module';

async function bootstrap() {
  const logger = new Logger('SupplierB');
  const port = parseInt(process.env.SUPPLIER_B_PORT || '3002', 10) || 3002;

  try {
    const app = await NestFactory.create(SupplierBModule, {
      logger: ['log', 'error', 'warn', 'debug', 'verbose'],
    });
    
    // Enable CORS if needed
    app.enableCors();
    
    await app.listen(port, '0.0.0.0');
    logger.log(`Supplier B HTTP Service is listening on http://0.0.0.0:${port}`);
    
    // Keep process alive
    process.on('SIGTERM', () => {
      logger.log('SIGTERM received, closing application');
      app.close();
    });
    
  } catch (error) {
    logger.error(`Failed to start Supplier B: ${error.message}`, error.stack);
    process.exit(1);
  }
}

bootstrap().catch((error) => {
  console.error('Fatal error during bootstrap:', error);
  process.exit(1);
});
