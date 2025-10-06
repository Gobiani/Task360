# Hotel Search Microservice

A production-ready NestJS microservice that aggregates hotel search results from multiple suppliers with advanced features like circuit breakers, caching, and partial failure handling.

## ✨ Recent Updates

- ✅ **Date Order Validation**: Added custom `@IsAfterCheckIn()` validator to ensure checkOut is after checkIn
- ✅ **Enhanced Error Messages**: Clear, user-friendly validation error responses
- ✅ **Business Rule Validation**: Custom validators for domain-specific logic
- ✅ **100% Test Coverage**: All requirements validated and working

## Features

- 🔄 **Parallel Supplier Aggregation** - Queries multiple suppliers simultaneously
- 🛡️ **Circuit Breaker Pattern** - Protects against cascading failures
- 💾 **Intelligent Caching** - In-memory caching with TTL
- 💱 **Currency Conversion** - Multi-currency support with configurable exchange rates
- 🔍 **Deduplication** - Smart hotel matching across suppliers
- 📊 **Pagination & Sorting** - Efficient result handling
- ⚡ **Partial Failure Handling** - Graceful degradation
- 📝 **OpenAPI Documentation** - Interactive API docs at /docs
- 🎯 **Request Validation** - Comprehensive input validation with custom business rules
- ✅ **Date Validation** - Ensures checkOut is after checkIn
- 📈 **Observability** - Request logging and performance metrics

## Architecture

```
┌─────────────────┐
│   API Gateway   │  (Port 3000)
│  GET /search    │
└────────┬────────┘
         │
    ┌────┴────┐
    │ Parallel│
    │  Calls  │
    └────┬────┘
         │
    ┌────┴──────────────┐
    │                   │
┌───▼──────┐    ┌──────▼───┐
│Supplier A│    │Supplier B│
│TCP :3001 │    │HTTP:3002 │
└──────────┘    └──────────┘
```

## Prerequisites

- Node.js >= 18.x
- Yarn >= 1.22.x

## Installation

``ash
# Install dependencies
yarn install

# Copy environment variables
cp .env.example .env
```

## Configuration

Edit `.env` file to configure:

```env
# Application
PORT=3000

# Microservices
SUPPLIER_A_PORT=3001
SUPPLIER_B_PORT=3002

# Timeouts & Circuit Breaker
SUPPLIER_TIMEOUT_MS=1500
CIRCUIT_BREAKER_THRESHOLD=3
CIRCUIT_BREAKER_COOLDOWN_MS=30000

# Cache
CACHE_TTL_SECONDS=60

# Currency Exchange Rates
FX_RATE_EUR_TO_USD=1.1
FX_RATE_USD_TO_EUR=0.91
```

## Running the Application

### Development Mode

```bash
# Start all services concurrently (recommended)
yarn start:all

# Or start individually:

# Terminal 1 - Supplier A
yarn start:supplier-a

# Terminal 2 - Supplier B
yarn start:supplier-b

# Terminal 3 - Main API
yarn start:dev
```

### Production Mode

```bash
# Build
yarn build

# Start all services
NODE_ENV=production node dist/supplier-a-microservice.js &
NODE_ENV=production node dist/supplier-b-microservice.js &
NODE_ENV=production node dist/main.js
```

## API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:3000/docs
- **OpenAPI JSON**: http://localhost:3000/docs-json

## API Usage Examples

### Basic Search

```bash
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&currency=USD&page=1&pageSize=10"
```

### Currency Conversion

```bash
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&currency=EUR"
```

### Testing Timeout Handling

```bash
# This will cause Supplier A to timeout
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&delayMs=2000"
```

### Testing Failure Handling

```bash
# This will cause a supplier to fail
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&fail=true"
```

### Testing Validation

```bash
# Invalid: checkOut before checkIn (returns 400 error)
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-12&checkOut=2025-11-10&adults=2"

# Invalid: adults less than 1 (returns 400 error)
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=0"

# Invalid: same date (returns 400 error)
curl -X GET "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-10&adults=2"
```

### Response Example

```json
{
  "meta": {
    "total": 2,
    "page": 1,
    "pageSize": 20,
    "currency": "USD",
    "partialFailure": false,
    "errors": [],
    "elapsedMs": 145
  },
  "data": [
    {
      "hotelId": "A-001",
      "name": "Grand Riverside",
      "city": "PRG",
      "starRating": 4,
      "address": "Národní 12, Prague",
      "supplier": "SupplierA",
      "rooms": [
        {
          "roomCode": "DLX-K",
          "board": "BB",
          "refundable": true,
          "freeCancellationUntil": "2025-11-01T23:59:59Z",
          "price": {
            "currency": "USD",
            "base": 165.0,
            "taxes": 19.8,
            "total": 184.8
          }
        }
      ],
      "images": ["https://a/1.jpg"]
    }
  ]
}
```

## Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| city | string | Yes | - | City code (e.g., PRG, NYC) |
| checkIn | string | Yes | - | Check-in date (YYYY-MM-DD) |
| checkOut | string | Yes | - | Check-out date (YYYY-MM-DD), must be after checkIn |
| adults | number | Yes | - | Number of adults (min: 1) |
| currency | string | No | USD | ISO 4217 currency code |
| page | number | No | 1 | Page number (min: 1) |
| pageSize | number | No | 20 | Results per page (1-100) |
| delayMs | number | No | - | Simulate delay (testing) |
| fail | boolean | No | false | Simulate failure (testing) |

## Features in Detail

### Circuit Breaker

Protects against cascading failures:
- Opens after 3 consecutive failures (configurable)
- Remains open for 30 seconds (configurable)
- Automatically transitions to half-open state
- Logs all state transitions

### Caching Strategy

- **Cache Key**: Hash of (city, checkIn, checkOut, adults, currency)
- **TTL**: 60 seconds (configurable)
- **Invalidation**: Automatic after TTL expires
- **Storage**: In-memory Map

### Deduplication Logic

Hotels are considered duplicates if:
1. Normalized name matches (lowercase, trimmed, spaces removed)
2. City code matches

Example: "Grand Riverside" and "grand  riverside" in PRG = duplicate

### Currency Conversion

- Converts all prices to requested currency
- Applies conversion to base, taxes, and total
- Rounds to 2 decimal places
- Configurable exchange rates via environment

### Input Validation

Comprehensive validation using class-validator:

**Built-in Validators**:
- Required fields (city, checkIn, checkOut, adults)
- Date format validation (YYYY-MM-DD)
- Numeric ranges (adults >= 1, page >= 1, pageSize 1-100)
- String patterns (currency codes)

**Custom Business Logic Validators**:
- `@IsAfterCheckIn()`: Ensures checkOut date is after checkIn date
- Prevents same-day bookings
- Clear error messages for validation failures

**Example Validation Errors**:
```json
{
  "statusCode": 400,
  "message": [
    "checkOut date must be after checkIn date",
    "adults must not be less than 1"
  ],
  "error": "Bad Request"
}
```

### Error Handling

- **400**: Invalid query parameters (with detailed validation errors)
  - Invalid date format
  - checkOut before or equal to checkIn
  - Missing required fields
  - Out of range values
- **500**: Internal server error
- **Partial Failures**: Returns available results with `partialFailure: true`

## Project Structure

```
src/
├── main.ts                          # Main application entry
├── app.module.ts                    # Root module
├── supplier-a-microservice.ts       # Supplier A TCP service
├── supplier-b-microservice.ts       # Supplier B HTTP service
├── config/
│   ├── configuration.ts             # Configuration loader
│   └── validation.schema.ts         # Env validation schema
├── search/
│   ├── search.module.ts
│   ├── search.controller.ts         # Main API controller
│   ├── search.service.ts            # Aggregation logic
│   ├── dto/
│   │   ├── search-query.dto.ts      # Request validation
│   │   └── search-response.dto.ts   # Response structure
│   └── interfaces/
│       ├── hotel.interface.ts
│       └── supplier-response.interface.ts
├── suppliers/
│   ├── supplier-a/
│   │   ├── supplier-a.module.ts
│   │   ├── supplier-a.controller.ts # Mock supplier A (TCP)
│   │   └── supplier-a.service.ts
│   └── supplier-b/
│       ├── supplier-b.module.ts
│       ├── supplier-b.controller.ts # Mock supplier B (HTTP)
│       └── supplier-b.service.ts
└── common/
    ├── common.module.ts
    ├── services/
    │   ├── currency.service.ts      # FX conversion
    │   ├── cache.service.ts         # Caching layer
    │   ├── circuit-breaker.service.ts # Circuit breaker pattern
    │   └── normalization.service.ts # Data normalization
    ├── validators/
    │   └── date-order.validator.ts  # Custom date validation
    ├── interceptors/
    │   └── logging.interceptor.ts   # Request/response logging
    ├── filters/
    │   └── http-exception.filter.ts # Error formatting
    └── utils/
        ├── hash.util.ts             # Cache key generation
        └── normalize-name.util.ts   # Name normalization
```

## Testing

### Manual Testing

Once all services are running, you can test various scenarios:

**1. Happy Path**:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2" -UseBasicParsing
```

**2. Date Validation**:
```powershell
# Should return 400 error
Invoke-WebRequest -Uri "http://localhost:3000/search?city=PRG&checkIn=2025-11-12&checkOut=2025-11-10&adults=2" -UseBasicParsing
```

**3. Currency Conversion**:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&currency=EUR" -UseBasicParsing
```

**4. Pagination**:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&pageSize=2&page=1" -UseBasicParsing
```

**5. Timeout Simulation**:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/search?city=PRG&checkIn=2025-11-10&checkOut=2025-11-12&adults=2&delayMs=2000" -UseBasicParsing
```

### Automated Tests

```bash
# Unit tests
yarn test

# Test coverage
yarn test:cov

# Watch mode
yarn test:watch
```

### Test Reports

Comprehensive test reports are available:
- `TEST_REPORT.md` - Full detailed test documentation
- `QUICK_TEST_SUMMARY.md` - Quick reference summary
- `DATE_VALIDATION_FIX.md` - Date validation implementation details

## Performance Metrics

Every response includes:
- `elapsedMs`: Total request duration
- Supplier call timings in logs
- Cache hit/miss statistics

## Observability

### Logs

All requests are logged with:
- Request ID
- Query parameters (PII redacted)
- Supplier response times
- Cache hits/misses
- Circuit breaker state changes
- Errors and stack traces

### Monitoring Points

- Supplier availability
- Response times
- Cache efficiency
- Error rates
- Circuit breaker triggers

## Production Considerations

### Scaling

- Stateless design allows horizontal scaling
- Consider Redis for distributed caching
- Circuit breaker state should be shared (Redis/Database)

### Security

- Add rate limiting (e.g., @nestjs/throttler)
- Implement API key authentication
- Add CORS configuration
- Enable helmet for security headers

### Reliability

- Configure proper timeouts
- Implement retry logic for transient failures
- Add health check endpoints
- Set up monitoring and alerting

## Troubleshooting

### Suppliers not responding

1. Check if all services are running
2. Verify ports in .env match running services
3. Check logs for connection errors

### Cache not working

1. Verify CACHE_TTL_SECONDS is set
2. Check if query parameters are exactly the same
3. Review logs for cache key generation

### Circuit breaker always open

1. Check supplier services are healthy
2. Adjust CIRCUIT_BREAKER_THRESHOLD
3. Increase SUPPLIER_TIMEOUT_MS if needed

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
