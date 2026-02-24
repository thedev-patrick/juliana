import { v4 as uuidv4 } from 'uuid';
import { EventBus } from './EventBus';
import { ModuleRegistry } from './ModuleRegistry';
import { AIService } from './AIService';
import {
  Module,
  Event,
  EventResponse,
  ModuleRegistration,
  EventSubscription,
  AIInsight
} from '../types';

/**
 * CoreIntelligenceService - Central orchestrator for module coordination
 * Integrates EventBus, ModuleRegistry, and AIService
 */
export class CoreIntelligenceService {
  private eventBus: EventBus;
  private moduleRegistry: ModuleRegistry;
  private aiService: AIService;
  private moduleEventHandlers: Map<string, Set<string>> = new Map(); // moduleId -> eventTypes

  constructor() {
    this.eventBus = new EventBus();
    this.moduleRegistry = new ModuleRegistry();
    this.aiService = new AIService();

    // Start periodic health checks
    this.startHealthChecks();
  }

  /**
   * Register a new module with the core service
   */
  registerModule(registration: ModuleRegistration): Module {
    const module = this.moduleRegistry.register(registration);

    // Emit module registered event
    this.emitSystemEvent('module.registered', {
      moduleId: module.id,
      moduleName: module.name,
      capabilities: module.capabilities
    });

    return module;
  }

  /**
   * Unregister a module
   */
  unregisterModule(moduleId: string): boolean {
    const module = this.moduleRegistry.getModule(moduleId);
    if (!module) {
      return false;
    }

    // Clean up event subscriptions
    this.moduleEventHandlers.delete(moduleId);

    // Unregister from registry
    const success = this.moduleRegistry.unregister(moduleId);

    if (success) {
      this.emitSystemEvent('module.unregistered', {
        moduleId,
        moduleName: module.name
      });
    }

    return success;
  }

  /**
   * Subscribe a module to event types
   */
  subscribeModule(moduleId: string, eventTypes: string[]): boolean {
    const module = this.moduleRegistry.getModule(moduleId);
    if (!module) {
      console.error(`[Core] Cannot subscribe: Module ${moduleId} not found`);
      return false;
    }

    // Track subscriptions
    if (!this.moduleEventHandlers.has(moduleId)) {
      this.moduleEventHandlers.set(moduleId, new Set());
    }

    eventTypes.forEach(eventType => {
      this.moduleEventHandlers.get(moduleId)!.add(eventType);
    });

    // Create event handler for this module
    const handler = async (event: Event) => {
      console.log(`[Core] Module ${module.name} received event: ${event.type}`);

      // Generate AI insight for the event
      const insight = await this.aiService.generateInsight(event);

      // Emit response event
      this.emitSystemEvent('event.processed', {
        originalEventId: event.id,
        processingModuleId: moduleId,
        insight
      });
    };

    // Subscribe to event bus
    this.eventBus.subscribe(eventTypes, handler);

    console.log(`[Core] Module ${module.name} subscribed to: ${eventTypes.join(', ')}`);
    return true;
  }

  /**
   * Publish an event from a module
   */
  async publishEvent(
    sourceModuleId: string,
    eventType: string,
    payload: any,
    priority: Event['priority'] = 'medium',
    targetModuleId?: string
  ): Promise<Event> {
    const module = this.moduleRegistry.getModule(sourceModuleId);
    if (!module) {
      throw new Error(`Module ${sourceModuleId} not found`);
    }

    const event: Event = {
      id: uuidv4(),
      type: eventType,
      sourceModuleId,
      targetModuleId,
      payload,
      timestamp: new Date(),
      priority,
      status: 'pending',
      metadata: {
        sourceModuleName: module.name
      }
    };

    // Publish to event bus
    await this.eventBus.publish(event);

    console.log(
      `[Core] Event published from ${module.name}: ${eventType} (priority: ${priority})`
    );

    return event;
  }

  /**
   * Get AI response for an event
   */
  async getAIResponse(event: Event): Promise<EventResponse> {
    return this.aiService.generateResponse(event);
  }

  /**
   * Get module by ID
   */
  getModule(moduleId: string): Module | undefined {
    return this.moduleRegistry.getModule(moduleId);
  }

  /**
   * Get all modules
   */
  getAllModules(): Module[] {
    return this.moduleRegistry.getAllModules();
  }

  /**
   * Get modules by capability
   */
  getModulesByCapability(capability: string): Module[] {
    return this.moduleRegistry.getModulesByCapability(capability);
  }

  /**
   * Update module heartbeat
   */
  heartbeat(moduleId: string): boolean {
    return this.moduleRegistry.heartbeat(moduleId);
  }

  /**
   * Get event history
   */
  getEventHistory(limit?: number): Event[] {
    return this.eventBus.getHistory(limit);
  }

  /**
   * Get AI insight history
   */
  getInsightHistory(limit?: number): AIInsight[] {
    return this.aiService.getInsightHistory(limit);
  }

  /**
   * Get system status
   */
  getSystemStatus() {
    return {
      modules: this.moduleRegistry.getStats(),
      eventBus: this.eventBus.getQueueStatus(),
      uptime: process.uptime(),
      timestamp: new Date()
    };
  }

  /**
   * Emit system-level event
   */
  private async emitSystemEvent(eventType: string, payload: any): Promise<void> {
    const event: Event = {
      id: uuidv4(),
      type: eventType,
      sourceModuleId: 'core-service',
      payload,
      timestamp: new Date(),
      priority: 'low',
      status: 'pending'
    };

    await this.eventBus.publish(event);
  }

  /**
   * Start periodic health checks
   */
  private startHealthChecks(): void {
    setInterval(() => {
      this.moduleRegistry.checkStaleModules();
    }, 30000); // Check every 30 seconds
  }

  /**
   * Get module subscriptions
   */
  getModuleSubscriptions(moduleId: string): string[] {
    return Array.from(this.moduleEventHandlers.get(moduleId) || []);
  }

  /**
   * Search modules
   */
  searchModules(query: string): Module[] {
    return this.moduleRegistry.search(query);
  }

  /**
   * Shutdown the core service
   */
  shutdown(): void {
    this.eventBus.stopProcessing();
    console.log('[Core] Core Intelligence Service shut down');
  }
}
