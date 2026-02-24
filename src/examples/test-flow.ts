import { TaskManagerModule } from '../modules/TaskManagerModule';
import { MessageHandlerModule } from '../modules/MessageHandlerModule';
import { AnalyticsModule } from '../modules/AnalyticsModule';

/**
 * Demonstration of inter-module communication flow
 * This script demonstrates the complete system functionality
 */

const BASE_URL = 'http://localhost:3000';
const DEMO_DELAY = 2000; // 2 seconds between operations for visibility

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runDemo() {
  console.log('\n╔═══════════════════════════════════════════════════════════════╗');
  console.log('║  Modular Intelligence Orchestrator - Demo Flow               ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  let taskManager: TaskManagerModule | null = null;
  let messageHandler: MessageHandlerModule | null = null;
  let analytics: AnalyticsModule | null = null;

  try {
    // Step 1: Initialize modules
    console.log('\n[Demo] ========== STEP 1: Module Initialization ==========\n');

    taskManager = new TaskManagerModule(BASE_URL);
    messageHandler = new MessageHandlerModule(BASE_URL);
    analytics = new AnalyticsModule(BASE_URL);

    await taskManager.initialize();
    await sleep(1000);

    await messageHandler.initialize();
    await sleep(1000);

    await analytics.initialize();
    await sleep(DEMO_DELAY);

    // Step 2: Create tasks (demonstrates task.created events)
    console.log('\n[Demo] ========== STEP 2: Task Creation ==========\n');

    await taskManager.createTask(
      'Implement authentication module',
      'Add JWT-based authentication with refresh tokens',
      'high'
    );
    await sleep(DEMO_DELAY);

    await taskManager.createTask(
      'Set up CI/CD pipeline',
      'Configure GitHub Actions for automated testing and deployment',
      'medium'
    );
    await sleep(DEMO_DELAY);

    await taskManager.createTask(
      'Write API documentation',
      'Create comprehensive API docs with examples',
      'low'
    );
    await sleep(DEMO_DELAY);

    // Step 3: Process messages (demonstrates message.received events)
    console.log('\n[Demo] ========== STEP 3: Message Processing ==========\n');

    await messageHandler.processMessage(
      'user@example.com',
      'Can you help me with the authentication implementation?',
      'support'
    );
    await sleep(DEMO_DELAY);

    await messageHandler.processMessage(
      'dev@example.com',
      'The CI/CD pipeline is now ready for testing',
      'development'
    );
    await sleep(DEMO_DELAY);

    // Step 4: Inter-module communication
    console.log('\n[Demo] ========== STEP 4: Inter-Module Communication ==========\n');

    const taskManagerId = taskManager.getModuleId();
    if (taskManagerId) {
      await messageHandler.sendMessage(
        taskManagerId,
        'New high-priority task assigned',
        'high'
      );
      await sleep(DEMO_DELAY);
    }

    // Step 5: Complete a task
    console.log('\n[Demo] ========== STEP 5: Task Completion ==========\n');

    await taskManager.completeTask(
      'task-001',
      'Authentication module implemented successfully with full test coverage'
    );
    await sleep(DEMO_DELAY);

    // Step 6: Broadcast notification
    console.log('\n[Demo] ========== STEP 6: Broadcast Notification ==========\n');

    await messageHandler.broadcastNotification(
      'Daily standup meeting in 15 minutes',
      'medium'
    );
    await sleep(DEMO_DELAY);

    // Step 7: Request analytics
    console.log('\n[Demo] ========== STEP 7: Analytics Request ==========\n');

    await analytics.requestAnalytics();
    await sleep(DEMO_DELAY);

    // Step 8: Generate final analytics report
    console.log('\n[Demo] ========== STEP 8: Final Analytics Report ==========\n');

    await analytics.generateReport();
    await sleep(2000);

    console.log('\n╔═══════════════════════════════════════════════════════════════╗');
    console.log('║  Demo Completed Successfully!                                 ║');
    console.log('║                                                               ║');
    console.log('║  Key Achievements:                                            ║');
    console.log('║  ✓ Three modules registered and communicating                 ║');
    console.log('║  ✓ Events published and processed through event bus           ║');
    console.log('║  ✓ AI insights generated for each event                       ║');
    console.log('║  ✓ Inter-module messaging demonstrated                        ║');
    console.log('║  ✓ Analytics collected and reported                           ║');
    console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  } catch (error: any) {
    console.error('\n[Demo] Error during demo:', error.message);
    console.error('[Demo] Stack trace:', error.stack);
  } finally {
    // Cleanup
    console.log('\n[Demo] Cleaning up modules...');

    if (taskManager) {
      await taskManager.shutdown();
    }
    if (messageHandler) {
      await messageHandler.shutdown();
    }
    if (analytics) {
      await analytics.shutdown();
    }

    console.log('[Demo] Cleanup complete\n');

    // Exit after a brief delay
    setTimeout(() => {
      process.exit(0);
    }, 2000);
  }
}

// Check if server is running
async function checkServer(): Promise<boolean> {
  try {
    const axios = require('axios');
    await axios.get(`${BASE_URL}/api/health`);
    return true;
  } catch (error) {
    return false;
  }
}

// Main execution
(async () => {
  const serverRunning = await checkServer();

  if (!serverRunning) {
    console.error('\n❌ Error: Server is not running!');
    console.error('Please start the server first with: npm run dev\n');
    process.exit(1);
  }

  await runDemo();
})();
