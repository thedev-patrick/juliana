# Architecture Documentation

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                           REST API Layer (Express)                          │
│                                                                             │
│  ┌────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐      │
│  │  Module    │  │   Event     │  │   System    │  │   Insights   │      │
│  │ Endpoints  │  │  Endpoints  │  │  Endpoints  │  │  Endpoints   │      │
│  └────────────┘  └─────────────┘  └─────────────┘  └──────────────┘      │
│         │                │                 │                  │            │
└─────────┼────────────────┼─────────────────┼──────────────────┼────────────┘
          │                │                 │                  │
          ▼                ▼                 ▼                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                      Core Intelligence Service                              │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                          Module Registry                            │   │
│  │                                                                     │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐     │   │
│  │  │  Module   │  │  Module   │  │  Module   │  │  Module   │     │   │
│  │  │  Record   │  │  Record   │  │  Record   │  │  Record   │ ... │   │
│  │  └───────────┘  └───────────┘  └───────────┘  └───────────┘     │   │
│  │                                                                     │   │
│  │  Features:                                                          │   │
│  │  • UUID-based identification                                       │   │
│  │  • Capability tracking                                             │   │
│  │  • Heartbeat monitoring                                            │   │
│  │  • Status management (active/inactive/error)                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                            Event Bus                                │   │
│  │                                                                     │   │
│  │  ┌──────────────┐         ┌──────────────┐                        │   │
│  │  │   Pub/Sub    │         │  Event Queue │                        │   │
│  │  │  Subscribers │◄────────┤              │                        │   │
│  │  └──────────────┘         └──────────────┘                        │   │
│  │         │                         │                                │   │
│  │         │   ┌─────────────────────┘                                │   │
│  │         │   │                                                      │   │
│  │         ▼   ▼                                                      │   │
│  │  ┌──────────────────────┐                                         │   │
│  │  │  Event History Store │                                         │   │
│  │  └──────────────────────┘                                         │   │
│  │                                                                     │   │
│  │  Features:                                                          │   │
│  │  • Priority-based queuing                                          │   │
│  │  • Retry logic                                                     │   │
│  │  • Wildcard subscriptions                                          │   │
│  │  • Event history tracking                                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                           AI Service                                │   │
│  │                                                                     │   │
│  │  ┌────────────────┐    ┌────────────────┐    ┌────────────────┐  │   │
│  │  │   Sentiment    │    │   Complexity   │    │   Pattern      │  │   │
│  │  │    Analysis    │    │   Estimation   │    │   Detection    │  │   │
│  │  └────────────────┘    └────────────────┘    └────────────────┘  │   │
│  │                                                                     │   │
│  │  ┌────────────────┐    ┌────────────────┐                         │   │
│  │  │ Recommendation │    │   Prediction   │                         │   │
│  │  │    Engine      │    │    Engine      │                         │   │
│  │  └────────────────┘    └────────────────┘                         │   │
│  │                                                                     │   │
│  │  Features:                                                          │   │
│  │  • Context-aware insights                                          │   │
│  │  • Confidence scoring                                              │   │
│  │  • Event-specific analysis                                         │   │
│  │  • Insight history tracking                                        │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
        ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
        │   Task Manager    │ │  Message Handler  │ │     Analytics     │
        │      Module       │ │      Module       │ │      Module       │
        ├───────────────────┤ ├───────────────────┤ ├───────────────────┤
        │                   │ │                   │ │                   │
        │ Capabilities:     │ │ Capabilities:     │ │ Capabilities:     │
        │ • Task Creation   │ │ • Message Proc.   │ │ • Monitoring      │
        │ • Task Updates    │ │ • Sentiment Anal. │ │ • Pattern Detect. │
        │ • Priority Mgmt   │ │ • Routing         │ │ • Reporting       │
        │ • Completion      │ │ • Broadcasting    │ │ • Aggregation     │
        │                   │ │                   │ │                   │
        │ Subscriptions:    │ │ Subscriptions:    │ │ Subscriptions:    │
        │ • task.*          │ │ • message.*       │ │ • * (wildcard)    │
        │ • message.*       │ │ • task.created    │ │ • analytics.*     │
        │                   │ │ • task.completed  │ │                   │
        └───────────────────┘ └───────────────────┘ └───────────────────┘
```

## Data Flow Diagrams

### 1. Module Registration Flow

```
┌──────────┐                                 ┌──────────────────┐
│  Module  │                                 │  Core Service    │
└────┬─────┘                                 └────────┬─────────┘
     │                                                 │
     │  POST /api/modules/register                    │
     │  {name, description, capabilities}             │
     ├────────────────────────────────────────────────►
     │                                                 │
     │                                          ┌──────▼──────┐
     │                                          │   Generate  │
     │                                          │     UUID    │
     │                                          └──────┬──────┘
     │                                                 │
     │                                          ┌──────▼──────┐
     │                                          │   Module    │
     │                                          │   Registry  │
     │                                          │    Store    │
     │                                          └──────┬──────┘
     │                                                 │
     │                                          ┌──────▼──────┐
     │                                          │ Emit System │
     │                                          │    Event    │
     │                                          └──────┬──────┘
     │                                                 │
     │  Response: {success, module: {...}}            │
     │◄────────────────────────────────────────────────┤
     │                                                 │
```

### 2. Event Publication and Processing Flow

```
┌──────────┐                ┌───────────────┐              ┌──────────┐
│ Module A │                │ Core Service  │              │ Module B │
└────┬─────┘                └───────┬───────┘              └────┬─────┘
     │                              │                           │
     │  Publish Event               │                           │
     │  (task.created)              │                           │
     ├──────────────────────────────►                           │
     │                              │                           │
     │                        ┌─────▼─────┐                    │
     │                        │  Validate │                    │
     │                        │   Event   │                    │
     │                        └─────┬─────┘                    │
     │                              │                           │
     │                        ┌─────▼─────┐                    │
     │                        │ Event Bus │                    │
     │                        │   Queue   │                    │
     │                        └─────┬─────┘                    │
     │                              │                           │
     │                        ┌─────▼─────┐                    │
     │                        │   Route   │                    │
     │                        │    to     │                    │
     │                        │Subscribers│                    │
     │                        └─────┬─────┘                    │
     │                              │                           │
     │                              │  Event Delivery          │
     │                              ├──────────────────────────►
     │                              │                           │
     │                              │                      ┌────▼────┐
     │                              │                      │ Process │
     │                              │                      │  Event  │
     │                              │                      └────┬────┘
     │                              │                           │
     │                        ┌─────▼─────┐                    │
     │                        │    AI     │                    │
     │                        │  Service  │                    │
     │                        │  Generate │                    │
     │                        │  Insight  │                    │
     │                        └─────┬─────┘                    │
     │                              │                           │
     │                        ┌─────▼─────┐                    │
     │                        │   Emit    │                    │
     │                        │ Processed │                    │
     │                        │   Event   │                    │
     │                        └───────────┘                    │
     │                                                          │
```

### 3. Inter-Module Communication Flow

```
┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│   Message    │          │     Core     │          │     Task     │
│   Handler    │          │   Service    │          │   Manager    │
└──────┬───────┘          └──────┬───────┘          └──────┬───────┘
       │                         │                         │
       │ Send Targeted Message   │                         │
       │ to Task Manager         │                         │
       ├────────────────────────►│                         │
       │                         │                         │
       │                    ┌────▼────┐                    │
       │                    │ Lookup  │                    │
       │                    │ Target  │                    │
       │                    │ Module  │                    │
       │                    └────┬────┘                    │
       │                         │                         │
       │                    ┌────▼────┐                    │
       │                    │ Create  │                    │
       │                    │ Event   │                    │
       │                    └────┬────┘                    │
       │                         │                         │
       │                         │  Deliver Event          │
       │                         ├────────────────────────►│
       │                         │                         │
       │                         │                    ┌────▼────┐
       │                         │                    │ Process │
       │                         │                    │ Message │
       │                         │                    └────┬────┘
       │                         │                         │
       │                         │  Acknowledgment         │
       │                         │◄────────────────────────┤
       │                         │                         │
```

### 4. AI Insight Generation Flow

```
┌───────────┐              ┌────────────┐              ┌──────────┐
│   Event   │              │    AI      │              │  Module  │
│           │              │  Service   │              │          │
└─────┬─────┘              └─────┬──────┘              └────┬─────┘
      │                          │                          │
      │  Event Received          │                          │
      ├─────────────────────────►│                          │
      │                          │                          │
      │                    ┌─────▼─────┐                   │
      │                    │  Analyze  │                   │
      │                    │   Event   │                   │
      │                    │   Type    │                   │
      │                    └─────┬─────┘                   │
      │                          │                          │
      │                    ┌─────▼─────┐                   │
      │                    │  Extract  │                   │
      │                    │  Context  │                   │
      │                    └─────┬─────┘                   │
      │                          │                          │
      │                    ┌─────▼─────┐                   │
      │                    │ Generate  │                   │
      │                    │  Insight  │                   │
      │                    │  Based on │                   │
      │                    │  Context  │                   │
      │                    └─────┬─────┘                   │
      │                          │                          │
      │                    ┌─────▼─────┐                   │
      │                    │ Calculate │                   │
      │                    │Confidence │                   │
      │                    └─────┬─────┘                   │
      │                          │                          │
      │                    ┌─────▼─────┐                   │
      │                    │   Store   │                   │
      │                    │  Insight  │                   │
      │                    │  History  │                   │
      │                    └─────┬─────┘                   │
      │                          │                          │
      │  Return Insight          │                          │
      │◄─────────────────────────┤                          │
      │                          │                          │
      │                          │    Notify Module         │
      │                          ├─────────────────────────►│
      │                          │                          │
```

## Component Interactions

### Module Lifecycle

```
┌─────────┐
│ CREATED │
└────┬────┘
     │ register()
     ▼
┌─────────┐        heartbeat()         ┌──────────┐
│ ACTIVE  │◄───────────────────────────┤  ACTIVE  │
└────┬────┘                            └──────────┘
     │                                       ▲
     │ timeout                               │
     ▼                                       │
┌──────────┐       heartbeat()              │
│ INACTIVE ├───────────────────────────────►│
└────┬─────┘                                │
     │                                       │
     │ unregister()                          │
     ▼                                       │
┌──────────┐                                │
│ REMOVED  │                                │
└──────────┘                                │
                                             │
┌───────┐        error + recovery           │
│ ERROR ├────────────────────────────────────┘
└───────┘
```

### Event Lifecycle

```
┌─────────┐
│ CREATED │
└────┬────┘
     │ publish()
     ▼
┌──────────┐
│ PENDING  │
└────┬─────┘
     │ queue.process()
     ▼
┌────────────┐         retry logic       ┌────────────┐
│ PROCESSING ├───────────────────────────┤ PROCESSING │
└────┬───────┘                           └────────────┘
     │                                          │
     │ success                       failure    │
     ▼                                          ▼
┌───────────┐                          ┌──────────┐
│ COMPLETED │                          │  FAILED  │
└───────────┘                          └──────────┘
```

## Scalability Architecture

### Current Architecture (Single Instance)
```
┌─────────────────────────────────────┐
│         Node.js Process             │
│                                     │
│  ┌──────────────────────────────┐  │
│  │    Express Server            │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────────────────────────────┐  │
│  │  In-Memory Event Bus         │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────────────────────────────┐  │
│  │  In-Memory Registry          │  │
│  └──────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

### Scaled Architecture (Distributed)
```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Node.js   │     │    Node.js   │     │    Node.js   │
│   Instance   │     │   Instance   │     │   Instance   │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       └────────────────────┼────────────────────┘
                            │
                   ┌────────▼────────┐
                   │  Load Balancer  │
                   └────────┬────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────▼────┐         ┌────▼────┐        ┌────▼────┐
   │  Redis  │         │  Rabbit │        │  Postgres│
   │ Pub/Sub │         │   MQ    │        │   DB    │
   └─────────┘         └─────────┘        └─────────┘
```

## Security Considerations

### Authentication Flow (Future Enhancement)
```
┌────────┐                           ┌────────────┐
│ Module │                           │    Core    │
└───┬────┘                           └──────┬─────┘
    │                                       │
    │  POST /auth/register                  │
    │  {credentials}                        │
    ├──────────────────────────────────────►│
    │                                       │
    │                                 ┌─────▼─────┐
    │                                 │  Validate │
    │                                 │   & Hash  │
    │                                 └─────┬─────┘
    │                                       │
    │  {apiKey}                             │
    │◄──────────────────────────────────────┤
    │                                       │
    │  POST /api/modules/register           │
    │  Header: X-API-Key: {apiKey}          │
    ├──────────────────────────────────────►│
    │                                       │
    │                                 ┌─────▼─────┐
    │                                 │  Verify   │
    │                                 │  API Key  │
    │                                 └─────┬─────┘
    │                                       │
    │  {success, module}                    │
    │◄──────────────────────────────────────┤
    │                                       │
```

## Monitoring and Observability

### Metrics Collection Points
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│  ┌────────────────┐        ┌───────────────────┐  │
│  │  API Metrics   │        │  Event Metrics    │  │
│  ├────────────────┤        ├───────────────────┤  │
│  │ • Request rate │        │ • Event rate      │  │
│  │ • Latency      │        │ • Queue depth     │  │
│  │ • Error rate   │        │ • Processing time │  │
│  └────────────────┘        └───────────────────┘  │
│                                                     │
│  ┌────────────────┐        ┌───────────────────┐  │
│  │ Module Metrics │        │  System Metrics   │  │
│  ├────────────────┤        ├───────────────────┤  │
│  │ • Active count │        │ • CPU usage       │  │
│  │ • Heartbeat    │        │ • Memory usage    │  │
│  │ • Status dist. │        │ • Uptime          │  │
│  └────────────────┘        └───────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

This architecture demonstrates production-ready patterns while maintaining simplicity for educational purposes. The system is designed to scale from a single instance to a distributed microservices architecture.
