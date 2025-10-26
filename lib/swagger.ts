export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'TaxGEO Tracker API',
    version: '1.0.0',
    description: 'Brand Visibility Monitor API with tiered access control',
    contact: {
      name: 'Kamva',
      url: 'https://github.com/Kamvacodes2',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
    {
      url: 'https://your-domain.vercel.app',
      description: 'Production server',
    },
  ],
  tags: [
    {
      name: 'Public',
      description: 'Public endpoints available to all users',
    },
    {
      name: 'Admin',
      description: 'Admin-only endpoints (requires ADMIN_SECRET_KEY)',
    },
  ],
  paths: {
    '/api/analyze': {
      post: {
        tags: ['Public'],
        summary: 'Analyze brand visibility in search results',
        description: 'Simulates search results and analyzes brand visibility. Rate limited to 10 requests per 15 minutes. Free tier: 3 requests.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['query', 'brands'],
                properties: {
                  query: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 200,
                    example: 'best tax consultants Johannesburg',
                    description: 'Search query to analyze',
                  },
                  brands: {
                    type: 'array',
                    items: { type: 'string' },
                    minItems: 1,
                    maxItems: 50,
                    example: ['PwC', 'Deloitte', 'KPMG', 'EY', 'BDO'],
                    description: 'Brands to track in results',
                  },
                  accessCode: {
                    type: 'string',
                    example: 'abc123xyz789',
                    description: 'Optional: Access code for premium tiers',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Successful analysis',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    query: { type: 'string' },
                    timestamp: { type: 'string', format: 'date-time' },
                    searchResults: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          position: { type: 'number' },
                          title: { type: 'string' },
                          snippet: { type: 'string' },
                          brand: { type: 'string', nullable: true },
                          isTracked: { type: 'boolean' },
                        },
                      },
                    },
                    brandSummary: {
                      type: 'object',
                      additionalProperties: {
                        type: 'object',
                        properties: {
                          position: { type: 'number', nullable: true },
                          visible: { type: 'boolean' },
                          mentions: { type: 'number' },
                        },
                      },
                    },
                    insights: { type: 'string' },
                    meta: {
                      type: 'object',
                      properties: {
                        requestsRemaining: { type: 'number', nullable: true },
                        tier: { type: 'string', enum: ['free', 'basic', 'lifetime'] },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid request',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string', example: 'Query must be at least 3 characters' },
                  },
                },
              },
            },
          },
          '403': {
            description: 'Access code required',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string', example: 'Free tier limit of 3 requests reached' },
                    reason: { type: 'string', example: 'free_tier_exceeded' },
                    limit: { type: 'number', example: 3 },
                    requiresAccessCode: { type: 'boolean', example: true },
                  },
                },
              },
            },
          },
          '429': {
            description: 'Rate limit exceeded',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string' },
                    reason: { type: 'string', example: 'rate_limit' },
                    resetTime: { type: 'number', description: 'Unix timestamp' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/validate-code': {
      post: {
        tags: ['Public'],
        summary: 'Validate and activate an access code',
        description: 'Validates an access code and activates premium tier for the user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['accessCode'],
                properties: {
                  accessCode: {
                    type: 'string',
                    example: 'abc123xyz789',
                    description: 'Access code to validate',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Valid access code',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    valid: { type: 'boolean', example: true },
                    type: { type: 'string', enum: ['basic', 'lifetime'] },
                    message: { type: 'string', example: 'Basic access activated - 5 requests' },
                  },
                },
              },
            },
          },
          '403': {
            description: 'Invalid or expired code',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    valid: { type: 'boolean', example: false },
                    reason: { type: 'string', enum: ['invalid', 'expired', 'depleted'] },
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/grant-access': {
      post: {
        tags: ['Admin'],
        summary: 'Generate a new access code',
        description: 'Admin-only endpoint to generate access codes for users. Requires ADMIN_SECRET_KEY.',
        security: [{ adminKey: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['adminKey'],
                properties: {
                  adminKey: {
                    type: 'string',
                    example: 'your-admin-secret-key',
                    description: 'Admin secret key from .env',
                  },
                  tier: {
                    type: 'string',
                    enum: ['basic', 'lifetime'],
                    default: 'basic',
                    description: 'Access tier: basic (5 requests) or lifetime (unlimited)',
                  },
                  expiresInDays: {
                    type: 'number',
                    default: 30,
                    example: 30,
                    description: 'Code expiration in days (ignored for lifetime tier)',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Access code generated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    accessCode: { type: 'string', example: 'abc123xyz789defghi' },
                    tier: { type: 'string', example: 'basic' },
                    usesLimit: { type: 'string', example: '5' },
                    expiresInDays: { type: 'string', example: '30' },
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Unauthorized - invalid admin key',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string', example: 'Unauthorized' },
                  },
                },
              },
            },
          },
        },
      },
      get: {
        tags: ['Admin'],
        summary: 'Get access statistics',
        description: 'Admin-only endpoint to view access code statistics. Requires ADMIN_SECRET_KEY in header.',
        security: [{ adminKeyHeader: [] }],
        parameters: [
          {
            name: 'x-admin-key',
            in: 'header',
            required: true,
            schema: { type: 'string' },
            example: 'your-admin-secret-key',
            description: 'Admin secret key from .env',
          },
        ],
        responses: {
          '200': {
            description: 'Statistics retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    stats: {
                      type: 'object',
                      properties: {
                        totalAccessCodes: { type: 'number' },
                        approvedIPs: { type: 'number' },
                        premiumUsers: { type: 'number' },
                        tiers: {
                          type: 'object',
                          properties: {
                            free: { type: 'number', example: 3 },
                            basic: { type: 'number', example: 5 },
                            lifetime: { type: 'string', example: 'Unlimited' },
                          },
                        },
                        activeCodes: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              code: { type: 'string', example: 'abc123***' },
                              tier: { type: 'string' },
                              usesRemaining: { type: 'string' },
                              expiresAt: { type: 'string' },
                              usedByCount: { type: 'number' },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Unauthorized',
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      adminKey: {
        type: 'apiKey',
        in: 'body',
        name: 'adminKey',
        description: 'Admin secret key from environment variables',
      },
      adminKeyHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'x-admin-key',
        description: 'Admin secret key from environment variables',
      },
    },
  },
};
