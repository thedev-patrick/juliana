import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import { CoreIntelligenceService } from './core/CoreIntelligenceService';
import { createRoutes } from './api/routes';

const PORT = process.env.PORT || 3000;

// Initialize core service
const coreService = new CoreIntelligenceService();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// API routes
app.use('/api', createRoutes(coreService));

// Swagger documentation
try {
  const swaggerDocument = YAML.load(path.join(__dirname, '../docs/openapi.yaml'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (error) {
  console.warn('[Server] Swagger documentation not available');
}

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Modular Intelligence Orchestrator',
    version: '1.0.0',
    description: 'Lightweight backend service for modular intelligence orchestration',
    endpoints: {
      health: '/api/health',
      status: '/api/status',
      modules: '/api/modules',
      events: '/api/events',
      documentation: '/api-docs'
    }
  });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Server] Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    timestamp: new Date()
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║  Modular Intelligence Orchestrator                        ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}              ║
║  API Documentation: http://localhost:${PORT}/api-docs     ║
║  Status: http://localhost:${PORT}/api/status              ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, shutting down gracefully...');
  server.close(() => {
    coreService.shutdown();
    console.log('[Server] Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[Server] SIGINT received, shutting down gracefully...');
  server.close(() => {
    coreService.shutdown();
    console.log('[Server] Server closed');
    process.exit(0);
  });
});

export { app, coreService };
