import axios from 'axios';

/**
 * AnalyticsModule - Sample module for analytics and monitoring
 * Demonstrates wildcard event subscription and data aggregation
 */
export class AnalyticsModule {
  private moduleId?: string;
  private baseUrl: string;
  private heartbeatInterval?: NodeJS.Timeout;
  private eventCount: Map<string, number> = new Map();

  constructor(baseUrl: string = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
  }

  /**
   * Initialize and register the module
   */
  async initialize(): Promise<void> {
    try {
      console.log('[Analytics] Registering module...');

      const response = await axios.post(`${this.baseUrl}/api/modules/register`, {
        name: 'AnalyticsModule',
        description: 'Monitors system activity and generates insights from event patterns',
        capabilities: ['analytics', 'monitoring', 'pattern-detection', 'reporting'],
        metadata: {
          version: '1.0.0',
          type: 'analytics'
        }
      });

      this.moduleId = response.data.module.id;
      console.log(`[Analytics] Registered with ID: ${this.moduleId}`);

      // Subscribe to all events using wildcard
      await this.subscribeToEvents();

      // Start heartbeat
      this.startHeartbeat();

      // Start periodic analytics reporting
      this.startAnalyticsReporting();
    } catch (error: any) {
      console.error('[Analytics] Registration failed:', error.message);
      throw error;
    }
  }

  /**
   * Subscribe to events - using wildcard to monitor all events
   */
  private async subscribeToEvents(): Promise<void> {
    if (!this.moduleId) return;

    const eventTypes = [
      '*', // Wildcard to listen to all events
      'analytics.request'
    ];

    await axios.post(`${this.baseUrl}/api/modules/${this.moduleId}/subscribe`, {
      eventTypes
    });

    console.log(`[Analytics] Subscribed to all events (wildcard)`);
  }

  /**
   * Request analytics report
   */
  async requestAnalytics(): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[Analytics] Requesting analytics report...`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'analytics.request',
      payload: {
        requestedAt: new Date(),
        metrics: this.getMetrics()
      },
      priority: 'low'
    });

    const event = response.data.event;
    console.log(`[Analytics] Analytics request event published: ${event.id}`);

    // Get AI insight for analytics
    await this.getAIInsight(event.id);

    return event;
  }

  /**
   * Track event occurrence
   */
  trackEvent(eventType: string): void {
    const currentCount = this.eventCount.get(eventType) || 0;
    this.eventCount.set(eventType, currentCount + 1);
  }

  /**
   * Get current metrics
   */
  getMetrics(): any {
    const metrics = {
      totalEvents: Array.from(this.eventCount.values()).reduce((sum, count) => sum + count, 0),
      eventBreakdown: Object.fromEntries(this.eventCount),
      timestamp: new Date()
    };

    return metrics;
  }

  /**
   * Generate report
   */
  async generateReport(): Promise<void> {
    const metrics = this.getMetrics();

    console.log('\n[Analytics] ═══════════════════════════════════════');
    console.log('[Analytics] System Activity Report');
    console.log('[Analytics] ═══════════════════════════════════════');
    console.log(`[Analytics] Total Events Processed: ${metrics.totalEvents}`);
    console.log('[Analytics] Event Breakdown:');

    for (const [eventType, count] of Object.entries(metrics.eventBreakdown)) {
      console.log(`[Analytics]   - ${eventType}: ${count}`);
    }

    console.log('[Analytics] ═══════════════════════════════════════\n');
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

      console.log(`[Analytics] AI Insight received:`);
      console.log(`  - Type: ${aiResponse.payload.insight.insightType}`);
      console.log(`  - Content: ${aiResponse.payload.insight.content}`);
      console.log(`  - Confidence: ${aiResponse.payload.insight.confidence}`);
    } catch (error: any) {
      console.error('[Analytics] Failed to get AI insight:', error.message);
    }
  }

  /**
   * Start periodic analytics reporting
   */
  private startAnalyticsReporting(): void {
    setInterval(() => {
      if (this.getMetrics().totalEvents > 0) {
        this.generateReport();
      }
    }, 60000); // Every 60 seconds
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
          console.error('[Analytics] Heartbeat failed');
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

    // Generate final report
    await this.generateReport();

    if (this.moduleId) {
      try {
        await axios.delete(`${this.baseUrl}/api/modules/${this.moduleId}`);
        console.log('[Analytics] Module unregistered');
      } catch (error) {
        console.error('[Analytics] Failed to unregister');
      }
    }
  }

  getModuleId(): string | undefined {
    return this.moduleId;
  }
}
