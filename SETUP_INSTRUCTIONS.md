# Setup Instructions

Complete setup guide for the Modular Intelligence Orchestrator.

## Prerequisites

Ensure you have the following installed:

- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher (comes with Node.js)
- **Git**: For version control (optional)
- **Docker**: For containerized deployment (optional)

### Verify Prerequisites

```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show v9.x.x or higher
docker --version  # Optional: Should show version if installed
```

---

## Installation Steps

### Step 1: Navigate to Project Directory

```bash
cd /Users/patrick/Desktop/juliana
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- express (REST API framework)
- typescript (Type checking)
- uuid (Module identification)
- axios (HTTP client)
- cors (CORS support)
- swagger-ui-express (API documentation)
- And development dependencies

**Expected output:**
```
added XXX packages in XXs
```

### Step 3: Build TypeScript (Optional)

For production builds:

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

---

## Running the Application

### Development Mode (Recommended for Testing)

Start the server with hot reload:

```bash
npm run dev
```

**Expected output:**
```
╔═══════════════════════════════════════════════════════════╗
║  Modular Intelligence Orchestrator                        ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:3000                 ║
║  API Documentation: http://localhost:3000/api-docs        ║
║  Status: http://localhost:3000/api/status                 ║
╚═══════════════════════════════════════════════════════════╝
```

The server will automatically restart when you make code changes.

### Production Mode

First, build the project:

```bash
npm run build
```

Then start the production server:

```bash
npm start
```

---

## Running the Demo

**Important**: The server must be running before executing the demo.

### Terminal 1: Start Server
```bash
npm run dev
```

### Terminal 2: Run Demo
```bash
npm test
```

The demo will:
1. Register three sample modules (TaskManager, MessageHandler, Analytics)
2. Create and process various events
3. Demonstrate inter-module communication
4. Generate AI insights
5. Produce analytics reports

**Demo Duration**: ~30-45 seconds

---

## Docker Deployment

### Option 1: Using Docker Compose (Recommended)

```bash
# Start services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 2: Using Docker Directly

```bash
# Build image
docker build -t modular-intelligence-orchestrator .

# Run container
docker run -p 3000:3000 modular-intelligence-orchestrator

# Run in background
docker run -d -p 3000:3000 --name orchestrator modular-intelligence-orchestrator

# View logs
docker logs -f orchestrator

# Stop container
docker stop orchestrator
```

---

## Verification Steps

### 1. Health Check

```bash
curl http://localhost:3000/health
```

**Expected response:**
```json
{
  "status": "ok",
  "timestamp": "2024-02-24T12:00:00.000Z",
  "uptime": 10.123
}
```

### 2. System Status

```bash
curl http://localhost:3000/api/status
```

**Expected response:**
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
  "uptime": 12.345,
  "timestamp": "2024-02-24T12:00:00.000Z"
}
```

### 3. API Documentation

Open in browser:
```
http://localhost:3000/api-docs
```

You should see interactive Swagger documentation.

---

## Quick API Test

### Register a Module

```bash
curl -X POST http://localhost:3000/api/modules/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TestModule",
    "description": "My first module",
    "capabilities": ["testing"]
  }'
```

Save the returned `module.id` for the next steps.

### Subscribe to Events

```bash
# Replace <MODULE_ID> with the actual ID from previous step
curl -X POST http://localhost:3000/api/modules/<MODULE_ID>/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "eventTypes": ["task.created"]
  }'
```

### Publish an Event

```bash
curl -X POST http://localhost:3000/api/events/publish \
  -H "Content-Type: application/json" \
  -d '{
    "sourceModuleId": "<MODULE_ID>",
    "eventType": "task.created",
    "payload": {
      "title": "Test Task"
    },
    "priority": "medium"
  }'
```

### Get Event History

```bash
curl http://localhost:3000/api/events/history?limit=5
```

---

## Troubleshooting

### Issue: Port 3000 Already in Use

**Solution 1**: Use a different port
```bash
PORT=3001 npm run dev
```

**Solution 2**: Find and kill the process using port 3000
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue: Module Not Found Errors

**Solution**: Install dependencies
```bash
npm install
```

### Issue: TypeScript Compilation Errors

**Solution**: Clean and rebuild
```bash
rm -rf dist node_modules
npm install
npm run build
```

### Issue: Cannot Connect to Server

**Checklist**:
1. Is the server running? Check Terminal 1
2. Is it on the correct port? Default is 3000
3. Is there a firewall blocking the connection?
4. Check server logs for errors

### Issue: Demo Fails with Connection Refused

**Solution**: Ensure server is running first
```bash
# Terminal 1
npm run dev

# Wait for server to start (see the banner), then in Terminal 2
npm test
```

### Issue: Docker Container Won't Start

**Solution**: Check Docker logs
```bash
docker logs orchestrator
```

Common issues:
- Port conflict: Another service using port 3000
- Build error: Run `docker build` again
- Permissions: Run Docker with appropriate permissions

---

## Environment Variables

You can customize the server using environment variables:

```bash
# Port (default: 3000)
PORT=3001 npm run dev

# Node environment (default: development)
NODE_ENV=production npm start
```

Create a `.env` file for persistent settings:

```bash
PORT=3000
NODE_ENV=development
```

---

## File Permissions

If you encounter permission errors:

```bash
# Give execute permissions to scripts
chmod +x node_modules/.bin/*

# Fix ownership (if needed)
sudo chown -R $(whoami) node_modules
```

---

## Updating Dependencies

To update to the latest versions:

```bash
# Check for updates
npm outdated

# Update all dependencies
npm update

# Update to latest major versions (use with caution)
npm install <package>@latest
```

---

## Development Tools

### VSCode Extensions (Recommended)

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **TypeScript**: Enhanced TypeScript support
- **REST Client**: Test APIs from VSCode
- **Docker**: Docker support

### Postman

Import the Postman collection:
```
File → Import → docs/postman_collection.json
```

---

## Performance Optimization

### Development Mode
- Hot reload enabled
- Source maps included
- No minification

### Production Mode
- Compiled JavaScript
- No source maps
- Optimized for performance
- Smaller bundle size

---

## Logs and Debugging

### View Server Logs

Logs are printed to console by default:
```bash
npm run dev    # Watch in real-time
```

### Enable Debug Mode

```bash
DEBUG=* npm run dev
```

### Log Levels

The application logs:
- **[ModuleRegistry]**: Module operations
- **[EventBus]**: Event processing
- **[AIService]**: AI insight generation
- **[Core]**: Core service operations
- **[Module Name]**: Module-specific logs

---

## Testing Endpoints

### Using cURL

See examples above in "Quick API Test" section.

### Using Postman

1. Import collection: `docs/postman_collection.json`
2. Set base URL: `http://localhost:3000`
3. Run requests in order:
   - Health Check
   - Register Module
   - Subscribe to Events
   - Publish Event

### Using Swagger UI

1. Navigate to: http://localhost:3000/api-docs
2. Click on any endpoint
3. Click "Try it out"
4. Fill in parameters
5. Click "Execute"

---

## Next Steps

After successful setup:

1. **Explore the API**: Use Swagger UI or Postman
2. **Read the Architecture**: See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
3. **Review Sample Modules**: Check [src/modules/](src/modules/)
4. **Build Your Module**: Use samples as templates
5. **Customize**: Modify to fit your needs

---

## Additional Resources

- **Main Documentation**: [README.md](README.md)
- **Architecture Details**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **Quick Start**: [docs/QUICK_START.md](docs/QUICK_START.md)
- **API Specification**: [docs/openapi.yaml](docs/openapi.yaml)
- **Video Guide**: [docs/VIDEO_SCRIPT.md](docs/VIDEO_SCRIPT.md)

---

## Support

If you encounter issues not covered here:

1. Check the [troubleshooting section](#troubleshooting)
2. Review server logs for error messages
3. Verify all prerequisites are met
4. Ensure dependencies are installed correctly

---

## Clean Uninstall

To completely remove the project:

```bash
# Stop any running servers (Ctrl+C)

# Remove dependencies
rm -rf node_modules

# Remove build artifacts
rm -rf dist

# Remove Docker containers (if used)
docker-compose down
docker rmi modular-intelligence-orchestrator
```

---

**Installation Complete!** 🎉

You're now ready to explore the Modular Intelligence Orchestrator.

Start with: `npm run dev` followed by `npm test` in a separate terminal.
