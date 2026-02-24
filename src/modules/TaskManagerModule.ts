import axios from 'axios';

/**
 * TaskManagerModule - Sample module for task management
 * Demonstrates module registration and event handling
 */
export class TaskManagerModule {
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
      console.log('[TaskManager] Registering module...');

      const response = await axios.post(`${this.baseUrl}/api/modules/register`, {
        name: 'TaskManagerModule',
        description: 'Manages task creation, updates, and completion',
        capabilities: ['task-management', 'task-tracking', 'priority-handling'],
        metadata: {
          version: '1.0.0',
          type: 'task-manager'
        }
      });

      this.moduleId = response.data.module.id;
      console.log(`[TaskManager] Registered with ID: ${this.moduleId}`);

      // Subscribe to relevant events
      await this.subscribeToEvents();

      // Start heartbeat
      this.startHeartbeat();
    } catch (error: any) {
      console.error('[TaskManager] Registration failed:', error.message);
      throw error;
    }
  }

  /**
   * Subscribe to events
   */
  private async subscribeToEvents(): Promise<void> {
    if (!this.moduleId) return;

    const eventTypes = [
      'task.created',
      'task.updated',
      'task.completed',
      'task.deleted',
      'message.received' // Also listen to messages for task-related queries
    ];

    await axios.post(`${this.baseUrl}/api/modules/${this.moduleId}/subscribe`, {
      eventTypes
    });

    console.log(`[TaskManager] Subscribed to events: ${eventTypes.join(', ')}`);
  }

  /**
   * Create a new task
   */
  async createTask(title: string, description: string, priority: string = 'medium'): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[TaskManager] Creating task: ${title}`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'task.created',
      payload: {
        title,
        description,
        priority,
        status: 'pending',
        createdAt: new Date()
      },
      priority: priority as any
    });

    const event = response.data.event;
    console.log(`[TaskManager] Task created event published: ${event.id}`);

    // Get AI insight for this task
    await this.getAIInsight(event.id);

    return event;
  }

  /**
   * Update a task
   */
  async updateTask(taskId: string, updates: any): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[TaskManager] Updating task: ${taskId}`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'task.updated',
      payload: {
        taskId,
        updates,
        updatedAt: new Date()
      },
      priority: 'medium'
    });

    return response.data.event;
  }

  /**
   * Complete a task
   */
  async completeTask(taskId: string, outcome: string): Promise<any> {
    if (!this.moduleId) throw new Error('Module not initialized');

    console.log(`[TaskManager] Completing task: ${taskId}`);

    const response = await axios.post(`${this.baseUrl}/api/events/publish`, {
      sourceModuleId: this.moduleId,
      eventType: 'task.completed',
      payload: {
        taskId,
        outcome,
        completedAt: new Date()
      },
      priority: 'high'
    });

    const event = response.data.event;
    await this.getAIInsight(event.id);

    return event;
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

      console.log(`[TaskManager] AI Insight received:`);
      console.log(`  - Type: ${aiResponse.payload.insight.insightType}`);
      console.log(`  - Content: ${aiResponse.payload.insight.content}`);
      console.log(`  - Confidence: ${aiResponse.payload.insight.confidence}`);
    } catch (error: any) {
      console.error('[TaskManager] Failed to get AI insight:', error.message);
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
          console.error('[TaskManager] Heartbeat failed');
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
        console.log('[TaskManager] Module unregistered');
      } catch (error) {
        console.error('[TaskManager] Failed to unregister');
      }
    }
  }

  getModuleId(): string | undefined {
    return this.moduleId;
  }
}
