'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import 'swagger-ui-react/swagger-ui.css';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false });

export default function ApiDocs() {
  const [spec] = useState(() => {
    return {
      openapi: '3.0.0',
      info: {
        title: 'TaxGEO Tracker API',
        version: '1.0.0',
        description: 'Brand Visibility Monitor API with tiered access control',
      },
      servers: [
        {
          url: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
          description: 'Current server',
        },
      ],
      tags: [
        { name: 'Public', description: 'Public endpoints' },
        { name: 'Admin', description: 'Admin-only endpoints' },
      ],
      paths: {
        '/api/analyze': {
          post: {
            tags: ['Public'],
            summary: 'Analyze brand visibility',
            description: '**Rate Limit:** 10 req/15min | **Free Tier:** 3 requests\n\nAnalyze brand visibility in simulated search results.',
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
                        example: 'best tax consultants Johannesburg',
                        description: 'Search query (3-200 chars)',
                      },
                      brands: {
                        type: 'array',
                        items: { type: 'string' },
                        example: ['PwC', 'Deloitte', 'KPMG'],
                        description: 'Brands to track (1-50)',
                      },
                      accessCode: {
                        type: 'string',
                        description: 'Optional: Premium access code',
                      },
                    },
                  },
                },
              },
            },
            responses: {
              '200': { description: 'Success' },
              '403': { description: 'Access code required' },
              '429': { description: 'Rate limit exceeded' },
            },
          },
        },
        '/api/validate-code': {
          post: {
            tags: ['Public'],
            summary: 'Validate access code',
            description: 'Activate premium tier with an access code',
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
                      },
                    },
                  },
                },
              },
            },
            responses: {
              '200': { description: 'Valid code' },
              '403': { description: 'Invalid/expired code' },
            },
          },
        },
        '/api/admin/grant-access': {
          post: {
            tags: ['Admin'],
            summary: '🔐 Generate access code',
            description: '**Admin Only** | Generate codes for users\n\n**Tiers:**\n- `basic`: 5 requests\n- `lifetime`: Unlimited',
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
                        example: 'your-admin-secret',
                        description: 'From .env: ADMIN_SECRET_KEY',
                      },
                      tier: {
                        type: 'string',
                        enum: ['basic', 'lifetime'],
                        default: 'basic',
                        description: 'Access tier',
                      },
                      expiresInDays: {
                        type: 'number',
                        default: 30,
                        description: 'Days until expiration',
                      },
                    },
                  },
                  examples: {
                    basic: {
                      summary: 'Basic tier (5 requests)',
                      value: {
                        adminKey: 'your-admin-secret',
                        tier: 'basic',
                        expiresInDays: 30,
                      },
                    },
                    lifetime: {
                      summary: 'Lifetime tier (unlimited)',
                      value: {
                        adminKey: 'your-admin-secret',
                        tier: 'lifetime',
                      },
                    },
                  },
                },
              },
            },
            responses: {
              '200': {
                description: 'Code generated',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        success: { type: 'boolean' },
                        accessCode: {
                          type: 'string',
                          example: 'abc123xyz789',
                          description: '⭐ Give this to users',
                        },
                        tier: { type: 'string' },
                        usesLimit: { type: 'string' },
                        expiresInDays: { type: 'string' },
                      },
                    },
                  },
                },
              },
              '401': { description: 'Unauthorized' },
            },
          },
          get: {
            tags: ['Admin'],
            summary: '🔐 View statistics',
            description: '**Admin Only** | View access code stats',
            parameters: [
              {
                name: 'x-admin-key',
                in: 'header',
                required: true,
                schema: { type: 'string' },
                example: 'your-admin-secret',
                description: 'From .env: ADMIN_SECRET_KEY',
              },
            ],
            responses: {
              '200': { description: 'Stats retrieved' },
              '401': { description: 'Unauthorized' },
            },
          },
        },
      },
    };
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">TaxGEO Tracker API Documentation</h1>
          <p className="text-blue-100">Interactive API testing and documentation</p>
          <div className="mt-4 flex gap-4 text-sm">
            <div className="bg-white/10 rounded px-3 py-1.5">
              <span className="font-semibold">Free:</span> 3 requests
            </div>
            <div className="bg-white/10 rounded px-3 py-1.5">
              <span className="font-semibold">Basic:</span> 5 requests
            </div>
            <div className="bg-white/10 rounded px-3 py-1.5">
              <span className="font-semibold">Lifetime:</span> Unlimited
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">🔑 Admin Access</h3>
          <p className="text-sm text-blue-800">
            Use the admin endpoints below to generate access codes. Your <code>ADMIN_SECRET_KEY</code> from <code>.env.local</code> is: <strong>KamAIEngineer2025</strong>
          </p>
        </div>

        <SwaggerUI spec={spec} />
      </div>
    </div>
  );
}
