/**
 * Core type definitions for the Modular Intelligence Orchestrator
 */

export interface Module {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  status: 'active' | 'inactive' | 'error';
  registeredAt: Date;
  lastHeartbeat?: Date;
  metadata?: Record<string, any>;
}

export interface Event {
  id: string;
  type: string;
  sourceModuleId: string;
  targetModuleId?: string; // Optional: for direct module-to-module events
  payload: any;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  metadata?: Record<string, any>;
}

export interface EventResponse {
  eventId: string;
  responseId: string;
  sourceModuleId: string;
  payload: any;
  timestamp: Date;
  processingTime: number;
}

export interface AIInsight {
  eventId: string;
  insightType: 'analysis' | 'recommendation' | 'prediction' | 'summary';
  content: string;
  confidence: number;
  metadata?: Record<string, any>;
}

export interface ModuleRegistration {
  name: string;
  description: string;
  capabilities: string[];
  metadata?: Record<string, any>;
}

export interface EventSubscription {
  moduleId: string;
  eventTypes: string[];
}

export type EventHandler = (event: Event) => Promise<EventResponse | void>;

export interface QueuedEvent {
  event: Event;
  retryCount: number;
  maxRetries: number;
  enqueuedAt: Date;
}
