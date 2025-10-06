export default () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10) || 3000,
  
  suppliers: {
    supplierA: {
      host: 'localhost',
      port: parseInt(process.env.SUPPLIER_A_PORT || '3001', 10) || 3001,
    },
    supplierB: {
      host: 'localhost',
      port: parseInt(process.env.SUPPLIER_B_PORT || '3002', 10) || 3002,
    },
    timeoutMs: parseInt(process.env.SUPPLIER_TIMEOUT_MS || '1500', 10) || 1500,
  },

  circuitBreaker: {
    threshold: parseInt(process.env.CIRCUIT_BREAKER_THRESHOLD || '3', 10) || 3,
    cooldownMs: parseInt(process.env.CIRCUIT_BREAKER_COOLDOWN_MS || '30000', 10) || 30000,
  },

  cache: {
    ttlSeconds: parseInt(process.env.CACHE_TTL_SECONDS || '60', 10) || 60,
  },

  defaults: {
    currency: process.env.DEFAULT_CURRENCY || 'USD',
    page: parseInt(process.env.DEFAULT_PAGE || '1', 10) || 1,
    pageSize: parseInt(process.env.DEFAULT_PAGE_SIZE || '20', 10) || 20,
  },

  fxRates: {
    EUR_TO_USD: parseFloat(process.env.FX_RATE_EUR_TO_USD || '1.1') || 1.1,
    USD_TO_EUR: parseFloat(process.env.FX_RATE_USD_TO_EUR || '0.91') || 0.91,
    GBP_TO_USD: parseFloat(process.env.FX_RATE_GBP_TO_USD || '1.27') || 1.27,
    USD_TO_GBP: parseFloat(process.env.FX_RATE_USD_TO_GBP || '0.79') || 0.79,
  },

  logging: {
    level: process.env.LOG_LEVEL || 'debug',
  },
});
