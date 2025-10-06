import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  
  SUPPLIER_A_PORT: Joi.number().default(3001),
  SUPPLIER_B_PORT: Joi.number().default(3002),
  SUPPLIER_TIMEOUT_MS: Joi.number().default(1500),
  
  CIRCUIT_BREAKER_THRESHOLD: Joi.number().default(3),
  CIRCUIT_BREAKER_COOLDOWN_MS: Joi.number().default(30000),
  
  CACHE_TTL_SECONDS: Joi.number().default(60),
  
  DEFAULT_CURRENCY: Joi.string().default('USD'),
  DEFAULT_PAGE: Joi.number().default(1),
  DEFAULT_PAGE_SIZE: Joi.number().default(20),
  
  FX_RATE_EUR_TO_USD: Joi.number().default(1.1),
  FX_RATE_USD_TO_EUR: Joi.number().default(0.91),
  FX_RATE_GBP_TO_USD: Joi.number().default(1.27),
  FX_RATE_USD_TO_GBP: Joi.number().default(0.79),
  
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'log', 'debug', 'verbose')
    .default('debug'),
});
