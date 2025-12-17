import { env } from '../config/env.js';

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'CBR Currency API',
    version: '1.0.0',
    description: 'Курсы валют ЦБ РФ + история запросов'
  },
  servers: [{ url: env.SWAGGER_SERVER_URL }],
  paths: {
    '/api/v1/currency': {
      get: {
        summary: 'Get rates for current published day and previous published day',
        parameters: [
          { in: 'header', name: 'x-client-id', required: false, schema: { type: 'string' } }
        ],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CurrencyResponse' }
              }
            }
          },
          '503': {
            description: 'CBR unavailable',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
          }
        }
      }
    },
    '/api/v1/history': {
      get: {
        summary: 'Last 10 requests history',
        parameters: [{ in: 'header', name: 'x-client-id', required: false, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'OK',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/HistoryResponse' } } }
          }
        }
      }
    },
    '/api/v1/currencies': {
      get: {
        summary: 'Catalog of currencies from CBR (code + name)',
        responses: {
          '200': {
            description: 'OK',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CurrenciesResponse' } } }
          }
        }
      }
    },
    '/api/v1/preferences': {
      get: {
        summary: 'Get selected currency codes for current client',
        parameters: [{ in: 'header', name: 'x-client-id', required: false, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'OK',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/PreferencesResponse' } } }
          }
        }
      },
      put: {
        summary: 'Replace selected currency codes for current client',
        parameters: [{ in: 'header', name: 'x-client-id', required: false, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { currencies: { type: 'array', items: { type: 'string', example: 'USD' } } }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'OK',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/PreferencesResponse' } } }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      CurrencyResponse: {
        type: 'object',
        properties: {
          date: { type: 'string', example: '28/11/2025' },
          rates: {
            type: 'object',
            additionalProperties: { type: 'number', nullable: true },
            example: { USD: 92.45, EUR: 101.2, CNY: 12.67 }
          },
          previous: {
            type: 'object',
            properties: {
              date: { type: 'string', example: '27/11/2025' },
              rates: {
                type: 'object',
                additionalProperties: { type: 'number', nullable: true },
                example: { USD: 92.1, EUR: 100.95, CNY: 12.65 }
              }
            }
          }
        }
      },
      HistoryResponse: {
        type: 'object',
        properties: {
          clientId: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                timestamp: { type: 'string', format: 'date-time' },
                ip: { type: 'string', example: '192.168.1.1' },
                rates: {
                  type: 'object',
                  additionalProperties: { type: 'number' },
                  example: { USD: 92.45, EUR: 101.2, CNY: 12.67 }
                }
              }
            }
          }
        }
      },
      PreferencesResponse: {
        type: 'object',
        properties: {
          clientId: { type: 'string' },
          currencies: { type: 'array', items: { type: 'string' }, example: ['USD', 'EUR', 'CNY'] }
        }
      },
      CurrenciesResponse: {
        type: 'object',
        properties: {
          date: { type: 'string', example: '28/11/2025' },
          currencies: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                code: { type: 'string', example: 'USD' },
                name: { type: 'string', example: 'Доллар США' },
                nominal: { type: 'number', example: 1 }
              }
            }
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          details: { type: 'object', nullable: true }
        }
      }
    }
  }
};
