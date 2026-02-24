import { v4 as uuidv4 } from 'uuid';
import { Event, EventHandler, EventSubscription, QueuedEvent } from '../types';

/**
 * EventBus - Central event routing and pub/sub system
 * Handles event distribution, subscriptions, and queuing
 */
export class EventBus {
  private subscribers: Map<string, Set<EventHandler>> = new Map();
  private eventQueue: QueuedEvent[] = [];
  private eventHistory: Event[] = [];
  private maxHistorySize: number = 1000;
  private processingInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startProcessing();
  }

  /**
   * Subscribe a module to specific event types
   */
  subscribe(eventTypes: string[], handler: EventHandler): void {
    eventTypes.forEach(eventType => {
      if (!this.subscribers.has(eventType)) {
        this.subscribers.set(eventType, new Set());
      }
      this.subscribers.get(eventType)!.add(handler);
    });
  }

  /**
   * Unsubscribe from event types
   */
  unsubscribe(eventTypes: string[], handler: EventHandler): void {
    eventTypes.forEach(eventType => {
      const handlers = this.subscribers.get(eventType);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.subscribers.delete(eventType);
        }
      }
    });
  }

  /**
   * Publish an event to the bus
   */
  async publish(event: Event): Promise<void> {
    // Add to history
    this.addToHistory(event);

    // Add to queue for processing
    this.eventQueue.push({
      event,
      retryCount: 0,
      maxRetries: 3,
      enqueuedAt: new Date()
    });

    console.log(`[EventBus] Event published: ${event.type} (${event.id})`);
  }

  /**
   * Get all subscribers for an event type
   */
  getSubscribers(eventType: string): EventHandler[] {
    return Array.from(this.subscribers.get(eventType) || []);
  }

  /**
   * Process queued events
   */
  private async processQueue(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    const queuedEvent = this.eventQueue.shift()!;
    const { event } = queuedEvent;

    try {
      event.status = 'processing';

      const handlers = this.getSubscribers(event.type);
      const wildcardHandlers = this.getSubscribers('*'); // Support wildcard subscriptions

      const allHandlers = [...handlers, ...wildcardHandlers];

      if (allHandlers.length === 0) {
        console.log(`[EventBus] No subscribers for event type: ${event.type}`);
        event.status = 'completed';
        return;
      }

      // Execute all handlers in parallel
      await Promise.all(
        allHandlers.map(handler =>
          handler(event).catch(error => {
            console.error(`[EventBus] Handler error for event ${event.id}:`, error);
            throw error;
          })
        )
      );

      event.status = 'completed';
      console.log(`[EventBus] Event processed successfully: ${event.id}`);
    } catch (error) {
      console.error(`[EventBus] Error processing event ${event.id}:`, error);

      // Retry logic
      if (queuedEvent.retryCount < queuedEvent.maxRetries) {
        queuedEvent.retryCount++;
        this.eventQueue.push(queuedEvent);
        console.log(`[EventBus] Retrying event ${event.id} (attempt ${queuedEvent.retryCount})`);
      } else {
        event.status = 'failed';
        console.error(`[EventBus] Event failed after ${queuedEvent.maxRetries} retries: ${event.id}`);
      }
    }
  }

  /**
   * Start background processing of event queue
   */
  private startProcessing(): void {
    this.processingInterval = setInterval(() => {
      this.processQueue();
    }, 100); // Process every 100ms
  }

  /**
   * Stop background processing
   */
  stopProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
  }

  /**
   * Add event to history
   */
  private addToHistory(event: Event): void {
    this.eventHistory.push(event);

    // Maintain max history size
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }
  }

  /**
   * Get event history
   */
  getHistory(limit?: number): Event[] {
    if (limit) {
      return this.eventHistory.slice(-limit);
    }
    return [...this.eventHistory];
  }

  /**
   * Get queue status
   */
  getQueueStatus() {
    return {
      queueLength: this.eventQueue.length,
      subscriberCount: this.subscribers.size,
      historySize: this.eventHistory.length
    };
  }

  /**
   * Clear event history
   */
  clearHistory(): void {
    this.eventHistory = [];
  }
}
