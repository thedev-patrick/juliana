import { Router, Request, Response } from 'express';
import { CoreIntelligenceService } from '../core/CoreIntelligenceService';
import { ModuleRegistration, EventSubscription } from '../types';

export function createRoutes(coreService: CoreIntelligenceService): Router {
  const router = Router();

  /**
   * Health check endpoint
   */
  router.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date(),
      uptime: process.uptime()
    });
  });

  /**
   * Get system status
   */
  router.get('/status', (req: Request, res: Response) => {
    const status = coreService.getSystemStatus();
    res.json(status);
  });

  /**
   * Register a new module
   */
  router.post('/modules/register', (req: Request, res: Response) => {
    try {
      const registration: ModuleRegistration = req.body;

      // Validate registration
      if (!registration.name || !registration.description || !registration.capabilities) {
        return res.status(400).json({
          error: 'Invalid registration',
          message: 'name, description, and capabilities are required'
        });
      }

      const module = coreService.registerModule(registration);
      res.status(201).json({
        success: true,
        module
      });
    } catch (error: any) {
      res.status(500).json({
        error: 'Registration failed',
        message: error.message
      });
    }
  });

  /**
   * Unregister a module
   */
  router.delete('/modules/:moduleId', (req: Request, res: Response) => {
    const { moduleId } = req.params;
    const success = coreService.unregisterModule(moduleId);

    if (success) {
      res.json({
        success: true,
        message: 'Module unregistered successfully'
      });
    } else {
      res.status(404).json({
        error: 'Module not found'
      });
    }
  });

  /**
   * Get all modules
   */
  router.get('/modules', (req: Request, res: Response) => {
    const modules = coreService.getAllModules();
    res.json({
      count: modules.length,
      modules
    });
  });

  /**
   * Get a specific module
   */
  router.get('/modules/:moduleId', (req: Request, res: Response) => {
    const { moduleId } = req.params;
    const module = coreService.getModule(moduleId);

    if (module) {
      res.json(module);
    } else {
      res.status(404).json({
        error: 'Module not found'
      });
    }
  });

  /**
   * Get modules by capability
   */
  router.get('/modules/capability/:capability', (req: Request, res: Response) => {
    const { capability } = req.params;
    const modules = coreService.getModulesByCapability(capability);
    res.json({
      capability,
      count: modules.length,
      modules
    });
  });

  /**
   * Search modules
   */
  router.get('/modules/search/:query', (req: Request, res: Response) => {
    const { query } = req.params;
    const modules = coreService.searchModules(query);
    res.json({
      query,
      count: modules.length,
      modules
    });
  });

  /**
   * Subscribe module to events
   */
  router.post('/modules/:moduleId/subscribe', (req: Request, res: Response) => {
    try {
      const { moduleId } = req.params;
      const { eventTypes } = req.body;

      if (!eventTypes || !Array.isArray(eventTypes) || eventTypes.length === 0) {
        return res.status(400).json({
          error: 'Invalid subscription',
          message: 'eventTypes array is required'
        });
      }

      const success = coreService.subscribeModule(moduleId, eventTypes);

      if (success) {
        res.json({
          success: true,
          message: 'Module subscribed successfully',
          eventTypes
        });
      } else {
        res.status(404).json({
          error: 'Module not found'
        });
      }
    } catch (error: any) {
      res.status(500).json({
        error: 'Subscription failed',
        message: error.message
      });
    }
  });

  /**
   * Get module subscriptions
   */
  router.get('/modules/:moduleId/subscriptions', (req: Request, res: Response) => {
    const { moduleId } = req.params;
    const module = coreService.getModule(moduleId);

    if (!module) {
      return res.status(404).json({
        error: 'Module not found'
      });
    }

    const subscriptions = coreService.getModuleSubscriptions(moduleId);
    res.json({
      moduleId,
      subscriptions
    });
  });

  /**
   * Module heartbeat
   */
  router.post('/modules/:moduleId/heartbeat', (req: Request, res: Response) => {
    const { moduleId } = req.params;
    const success = coreService.heartbeat(moduleId);

    if (success) {
      res.json({
        success: true,
        timestamp: new Date()
      });
    } else {
      res.status(404).json({
        error: 'Module not found'
      });
    }
  });

  /**
   * Publish an event
   */
  router.post('/events/publish', async (req: Request, res: Response) => {
    try {
      const { sourceModuleId, eventType, payload, priority, targetModuleId } = req.body;

      if (!sourceModuleId || !eventType || !payload) {
        return res.status(400).json({
          error: 'Invalid event',
          message: 'sourceModuleId, eventType, and payload are required'
        });
      }

      const event = await coreService.publishEvent(
        sourceModuleId,
        eventType,
        payload,
        priority || 'medium',
        targetModuleId
      );

      res.status(201).json({
        success: true,
        event
      });
    } catch (error: any) {
      res.status(500).json({
        error: 'Event publication failed',
        message: error.message
      });
    }
  });

  /**
   * Get event history
   */
  router.get('/events/history', (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const events = coreService.getEventHistory(limit);
    res.json({
      count: events.length,
      events
    });
  });

  /**
   * Get AI response for an event
   */
  router.post('/events/:eventId/ai-response', async (req: Request, res: Response) => {
    try {
      const { eventId } = req.params;
      const events = coreService.getEventHistory();
      const event = events.find(e => e.id === eventId);

      if (!event) {
        return res.status(404).json({
          error: 'Event not found'
        });
      }

      const response = await coreService.getAIResponse(event);
      res.json(response);
    } catch (error: any) {
      res.status(500).json({
        error: 'Failed to generate AI response',
        message: error.message
      });
    }
  });

  /**
   * Get AI insight history
   */
  router.get('/insights/history', (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const insights = coreService.getInsightHistory(limit);
    res.json({
      count: insights.length,
      insights
    });
  });

  return router;
}
