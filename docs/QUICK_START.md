# Quick Start Guide

Get the Modular Intelligence Orchestrator running in 5 minutes.

## Prerequisites

- Node.js 18 or higher
- npm or yarn

## Installation & Setup

### Step 1: Install Dependencies

```bash
npm install
```

This installs all required packages including Express, TypeScript, and dependencies.

### Step 2: Start the Server

```bash
npm run dev
```

You should see:
```
╔═══════════════════════════════════════════════════════════╗
║  Modular Intelligence Orchestrator                        ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:3000                 ║
║  API Documentation: http://localhost:3000/api-docs        ║
║  Status: http://localhost:3000/api/status                 ║
╚═══════════════════════════════════════════════════════════╝
```

### Step 3: Run the Demo

Open a **new terminal window** and run:

```bash
npm test
```

This will:
1. Initialize three sample modules
2. Demonstrate task creation
3. Process messages
4. Show inter-module communication
5. Generate AI insights
6. Produce analytics reports

## Verify Installation

### Check Health Endpoint

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 12.345
}
```

### Check System Status

```bash
curl http://localhost:3000/api/status
```

Expected response:
```json
{
  "modules": {
    "total": 0,
    "active": 0,
    "inactive": 0,
    "error": 0
  },
  "eventBus": {
    "queueLength": 0,
    "subscriberCount": 0,
    "historySize": 0
  },
  "uptime": 15.678,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Quick API Test

### 1. Register a Module

```bash
curl -X POST http://localhost:3000/api/modules/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TestModule",
    "description": "My test module",
    "capabilities": ["testing", "demo"]
  }'
```

Response:
```json
{
  "success": true,
  "module": {
    "id": "uuid-here",
    "name": "TestModule",
    "description": "My test module",
    "capabilities": ["testing", "demo"],
    "status": "active",
    "registeredAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 2. Subscribe to Events

Save the `id` from above, then:

```bash
MODULE_ID="your-module-id-here"

curl -X POST http://localhost:3000/api/modules/$MODULE_ID/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "eventTypes": ["task.created", "message.received"]
  }'
```

### 3. Publish an Event

```bash
curl -X POST http://localhost:3000/api/events/publish \
  -H "Content-Type: application/json" \
  -d '{
    "sourceModuleId": "'"$MODULE_ID"'",
    "eventType": "task.created",
    "payload": {
      "title": "Test Task",
      "description": "Testing the system"
    },
    "priority": "high"
  }'
```

### 4. Get Event History

```bash
curl http://localhost:3000/api/events/history?limit=10
```

### 5. Get All Modules

```bash
curl http://localhost:3000/api/modules
```

## Explore API Documentation

Visit http://localhost:3000/api-docs in your browser for interactive API documentation.

## Docker Quick Start

### Using Docker

```bash
# Build image
docker build -t modular-intelligence-orchestrator .

# Run container
docker run -p 3000:3000 modular-intelligence-orchestrator
```

### Using Docker Compose

```bash
# Start service
docker-compose up

# Start in background
docker-compose up -d

# Stop service
docker-compose down
```

## Troubleshooting

### Port Already in Use

If port 3000 is busy:

```bash
# Use a different port
PORT=3001 npm run dev
```

Update the BASE_URL in test scripts to match.

### Module Not Found Errors

Make sure TypeScript is compiled:

```bash
npm run build
```

### Server Won't Start

Check Node.js version:

```bash
node --version
```

Should be v18 or higher.

## Next Steps

1. **Read the Architecture**: See [ARCHITECTURE.md](ARCHITECTURE.md) for system design
2. **Explore Code**: Check [src/modules/](../src/modules/) for sample implementations
3. **API Reference**: Full docs at [openapi.yaml](openapi.yaml)
4. **Build Your Module**: Use sample modules as templates

## Example Use Cases

### Use Case 1: Task Automation System
- Register task executor modules
- Publish task events
- AI suggests optimal execution strategies

### Use Case 2: Message Routing Platform
- Register message handler modules
- Route messages based on content
- AI provides sentiment analysis

### Use Case 3: Monitoring Dashboard
- Register analytics modules with wildcard subscriptions
- Collect metrics from all events
- AI detects anomalies and patterns

## Support

- API Documentation: http://localhost:3000/api-docs
- System Status: http://localhost:3000/api/status
- Example Code: [src/examples/](../src/examples/)

---

**Ready to build?** Start by copying one of the sample modules and customizing it for your use case!
