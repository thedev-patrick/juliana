import axios from 'axios';

/**
 * MessageHandlerModule - Sample module for message processing
 * Demonstrates event-driven communication and AI integration
 */
export class MessageHandlerModule {
  private moduleId?: string;
  private baseUrl: string;
  private heartbeatInterval?: NodeJS.Timeout;

  constructor(baseUrl: string = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
  }

  /**
   * Initialize and register the module
   */
  async initialize(): Promise<void> {
    try {
      console.log('[MessageHandler] Registering module...');

      const response = await axios.post(`${this.baseUrl}/api/modules/register`, {
        name: 'MessageHandlerModule',
        description: 'Processes and routes incoming messages with sentiment analysis',
        capabilities: ['message-processing', 'sentiment-analysis', 'routing'],
        metadata: {
          version: '1.0.0',
          type: 'message-handler'
        }
      });

      this.moduleId = response.data.module.id;
      console.log(`[MessageHandler] Registered with ID: ${this.moduleId}`);

      // Subscribe to relevant events
      await this.subscribeToEvents();

      // Start heartbeat
      this.startHeartbeat();
    } catch (error: any) {
      console.error('[MessageHandler] Registration failed:', error.message);
      throw error;
    }
  }

  /**
   * Subscribe to events
   */
  private async subscribeToEvents(): Promise<void> {
    if (!this.moduleId) return;

    const eventTypes = [
      'message.received',
      'message.sent',
      'task.created', // React to task creation to send notifications
      'task.completed' // React to task completion
    ];

    await axios.post(`${this.baseUrl}/api/modules/${this.moduleId}/subscribe`, {
      eventTypes
    });

    console.log(`[MessageHandler] Subscribed to events: ${eventTypes.join(', ')}`);
  }

  /**
   * Process an incoming message
   */
  async processMessage(from: string, content: string, channel: string = 'default'): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[MessageHandler] Processing message from ${from}`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'message.received',
      payload: {
        from,
        content,
        channel,
        timestamp: new Date()
      },
      priority: 'medium'
    });

    const event = response.data.event;
    console.log(`[MessageHandler] Message event published: ${event.id}`);

    // Get AI insight for sentiment analysis
    await this.getAIInsight(event.id);

    return event;
  }

  /**
   * Send a message to another module
   */
  async sendMessage(
    targetModuleId: string,
    content: string,
    priority: string = 'medium'
  ): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[MessageHandler] Sending message to module ${targetModuleId}`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'message.sent',
      targetModuleId,
      payload: {
        content,
        timestamp: new Date()
      },
      priority: priority as any
    });

    return response.data.event;
  }

  /**
   * Broadcast notification about task status
   */
  async broadcastNotification(message: string, priority: string = 'low'): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[MessageHandler] Broadcasting notification: ${message}`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'notification.broadcast',
      payload: {
        message,
        timestamp: new Date()
      },
      priority: priority as any
    });

    return response.data.event;
  }

  /**
   * Get AI insight for an event
   */
  private async getAIInsight(eventId: string): Promise<void> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/events/${eventId}/ai-response`
      );
      const aiResponse = response.data;

      console.log(`[MessageHandler] AI Insight received:`);
      console.log(`  - Type: ${aiResponse.payload.insight.insightType}`);
      console.log(`  - Content: ${aiResponse.payload.insight.content}`);
      console.log(`  - Confidence: ${aiResponse.payload.insight.confidence}`);

      if (aiResponse.payload.insight.metadata) {
        console.log(`  - Metadata:`, aiResponse.payload.insight.metadata);
      }
    } catch (error: any) {
      console.error('[MessageHandler] Failed to get AI insight:', error.message);
    }
  }

  /**
   * Start heartbeat
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(async () => {
      if (this.moduleId) {
        try {
          await axios.post(`${this.baseUrl}/api/modules/${this.moduleId}/heartbeat`);
        } catch (error) {
          console.error('[MessageHandler] Heartbeat failed');
        }
      }
    }, 30000); // Every 30 seconds
  }

  /**
   * Shutdown module
   */
  async shutdown(): Promise<void> {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    if (this.moduleId) {
      try {
        await axios.delete(`${this.baseUrl}/api/modules/${this.moduleId}`);
        console.log('[MessageHandler] Module unregistered');
      } catch (error) {
        console.error('[MessageHandler] Failed to unregister');
      }
    }
  }

  getModuleId(): string | undefined {
    return this.moduleId;
  }
}
