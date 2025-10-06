import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, query } = request;
    const startTime = Date.now();

    const sanitizedQuery = this.sanitizeQuery(query);

    this.logger.log(`➡️  ${method} ${url} - Query: ${JSON.stringify(sanitizedQuery)}`);

    return next.handle().pipe(
      tap({
        next: () => {
          const elapsedMs = Date.now() - startTime;
          this.logger.log(`⬅️  ${method} ${url} - ${elapsedMs}ms`);
        },
        error: (error) => {
          const elapsedMs = Date.now() - startTime;
          this.logger.error(
            `❌ ${method} ${url} - ${elapsedMs}ms - Error: ${error.message}`,
          );
        },
      }),
    );
  }

  private sanitizeQuery(query: any): any {
    // Redact sensitive information if needed
    const sanitized = { ...query };
    
    // Example: redact credit card or personal info
    // This is a placeholder - adjust based on your PII requirements
    if (sanitized.creditCard) {
      sanitized.creditCard = '****';
    }
    
    return sanitized;
  }
}
