# Architecture Documentation

## Overview

Task Estimation is a self-calibrating task estimation system built with a **local-first** architecture using IndexedDB, designed to eventually sync with a Python/FastAPI backend.

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         React UI                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Planning   │  │  Execution   │  │   Learning   │     │
│  │  Components  │  │  Components  │  │  Components  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    State Management (Zustand)                │
└─────────────────────────────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Estimation  │  │   Feedback   │  │   Calendar   │
│    Engine    │  │     Loop     │  │     Sync     │
└──────────────┘  └──────────────┘  └──────────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      Repositories                            │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐           │
│  │    Task    │  │  Pattern   │  │  Calendar  │           │
│  │ Repository │  │ Repository │  │ Repository │           │
│  └────────────┘  └────────────┘  └────────────┘           │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    IndexedDB (Dexie.js)                      │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│  │ Tasks  │ │ Execs  │ │Pattern│ │Calib.  │ │Calendar│  │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Core Layers

### 1. Presentation Layer (React Components)

**Location**: `src/components/`

Components are organized by function:

- **Planning** (`planning/`): Task creation, weekly planner, capacity gauge
- **Execution** (`execution/`): Task list, timer, completion dialog
- **Learning** (`learning/`): Calibration dashboard, pattern insights, nudges
- **Shared** (`shared/`): Reusable UI components

**Key Design Principles**:
- Components are **presentational** - business logic lives in hooks/stores
- Use Tailwind CSS for styling
- shadcn/ui for complex components
- All forms use controlled components with validation

### 2. State Management Layer (Zustand)

**Location**: `src/store/`

Zustand stores manage application state:

- `taskStore.ts`: Task state, CRUD operations
- `estimationStore.ts`: Estimation results, predictions
- `calendarStore.ts`: Calendar accounts, sync status
- `insightsStore.ts`: Calibration metrics, patterns

**Why Zustand**:
- Minimal boilerplate
- No providers needed
- Easy to test
- TypeScript-friendly
- Good dev tools

### 3. Business Logic Layer

#### Estimation Engine

**Location**: `src/engine/`

The core estimation algorithms:

```
engine/
├── statistical/
│   ├── historicalAverage.ts      # Simple moving averages
│   ├── taskTypeRegression.ts     # Linear regression by type
│   ├── timeOfDayPatterns.ts      # Energy curve analysis
│   ├── difficultyCalibration.ts  # Difficulty adjustment
│   └── confidenceInterval.ts     # Uncertainty quantification
├── predictors/
│   ├── DurationPredictor.ts      # Main estimation logic
│   ├── CapacityPredictor.ts      # Daily/weekly capacity
│   └── DifficultyPredictor.ts    # Task difficulty
├── learning/
│   ├── PatternExtractor.ts       # Extract patterns from history
│   ├── CalibrationCalculator.ts  # Compute user accuracy
│   └── FeedbackLoop.ts           # Update models with actuals
└── hooks/
    ├── mlIntegration.ts          # Future ML model hooks
    └── nlpIntegration.ts         # Future NLP hooks
```

**Estimation Algorithm (MVP)**:

```typescript
function estimateDuration(request: EstimationRequest): EstimationResult {
  // 1. Get historical average for task type
  const baseEstimate = getHistoricalAverage(request.taskType)

  // 2. Adjust for time of day
  const energyMultiplier = getEnergyMultiplier(request.scheduledStart)

  // 3. Apply user's optimism ratio
  const optimismAdjusted = baseEstimate * user.optimismRatio

  // 4. Add context switching overhead
  const contextOverhead = calculateContextOverhead(request.scheduledStart)

  // 5. Calculate confidence interval
  const stdDev = getStandardDeviation(request.taskType)
  const confidenceInterval = [
    optimismAdjusted - stdDev,
    optimismAdjusted + stdDev
  ]

  return {
    predictedDuration: optimismAdjusted + contextOverhead,
    confidenceInterval,
    // ... other fields
  }
}
```

#### Feedback Loop

**Location**: `src/feedback/`

Implements the self-correcting learning cycle:

```
User completes task
    ↓
Capture: TaskExecution record created
    ↓
Compare: Estimated vs. Actual duration
    ↓
Extract: Update patterns (by type, time, day)
    ↓
Learn: Recalculate user's optimism ratio
    ↓
Improve: Next prediction uses updated patterns
    ↓
Nudge: Show user insights about their patterns
```

#### Calendar Sync

**Location**: `src/calendar/`

Multi-calendar integration:

- **OAuth**: Handle OAuth 2.0 flows for Google, Microsoft
- **Sync Engine**: Periodic sync (every 15 min)
- **Event Mapper**: Convert calendar events → tasks
- **Impact Analyzer**: Measure meeting density impact on capacity

### 4. Data Access Layer (Repositories)

**Location**: `src/data/repositories/`

Repository pattern abstracts data access:

```typescript
class TaskRepository {
  async create(data: Omit<Task, 'id'>): Promise<Task>
  async getById(id: string): Promise<Task | undefined>
  async getAllByUser(userId: string): Promise<Task[]>
  async getByStatus(userId: string, status: TaskStatus): Promise<Task[]>
  async update(id: string, updates: Partial<Task>): Promise<Task>
  async delete(id: string): Promise<void>
  async getSimilarTasks(userId: string, type: TaskType, tags: string[]): Promise<Task[]>
}
```

**Benefits**:
- Easy to mock for testing
- Clean migration path to REST API
- Consistent error handling
- Business logic stays out of components

### 5. Storage Layer (IndexedDB)

**Location**: `src/data/storage/db.ts`

Uses Dexie.js for IndexedDB:

```typescript
class TaskEstimationDB extends Dexie {
  tasks!: Table<Task, string>
  taskExecutions!: Table<TaskExecution, string>
  userPatterns!: Table<UserPattern, string>
  calibrationMetrics!: Table<CalibrationMetric, string>
  calendarAccounts!: Table<CalendarAccount, string>
  calendarEvents!: Table<CalendarEvent, string>
  // ...
}
```

**Schema Design**:
- All tables have `userId` for future multi-tenancy
- Indexes on frequently queried fields
- Date fields for time-based queries
- Support for export/import

## Data Flow

### Creating a Task

```
User fills form
    ↓
Component calls taskStore.createTask()
    ↓
Store calls EstimationEngine.predict()
    ↓
Engine queries TaskRepository.getSimilarTasks()
    ↓
Engine returns prediction with confidence
    ↓
Store calls TaskRepository.create()
    ↓
Task saved to IndexedDB
    ↓
UI updates via Zustand subscription
```

### Completing a Task

```
User clicks "Complete" + provides difficulty rating
    ↓
Store calls TaskRepository.update(status: 'completed')
    ↓
Store creates TaskExecution record
    ↓
FeedbackLoop.processCompletion() triggered
    ↓
PatternExtractor updates relevant patterns
    ↓
CalibrationCalculator updates weekly metrics
    ↓
NudgeEngine checks for insights to show
    ↓
UI shows completion confirmation + any nudges
```

### Calendar Sync

```
Every 15 minutes (or manual trigger)
    ↓
CalendarSync.sync() for each connected account
    ↓
Fetch events from provider API
    ↓
EventMapper converts events to tasks
    ↓
ConflictResolver merges with existing tasks
    ↓
MeetingImpactAnalyzer updates capacity predictions
    ↓
UI refreshes to show new/updated tasks
```

## Key Design Decisions

### 1. Local-First Architecture

**Why**:
- Instant responsiveness (no network latency)
- Works offline
- Data privacy (user controls data)
- Easy to prototype without backend

**Migration Path**:
- Repositories abstract storage
- Add `sync` layer between repos and IndexedDB
- Implement conflict resolution (CRDTs or last-write-wins)
- Backend becomes source of truth, local is cache

### 2. Repository Pattern

**Why**:
- Clean separation of concerns
- Easy to test (mock repositories)
- Smooth migration to REST API
- Consistent error handling

**Example Migration**:

```typescript
// Before (IndexedDB)
class TaskRepository {
  async create(task: Task) {
    return await db.tasks.add(task)
  }
}

// After (REST API)
class TaskRepository {
  async create(task: Task) {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(task)
    })
    return await response.json()
  }
}
```

### 3. Statistical Models First

**Why**:
- Simpler to implement and debug
- Explainable to users
- No training data required initially
- Can upgrade to ML later without API changes

**Future ML Integration**:
- Add Python backend with FastAPI
- Train models on aggregated user data
- Expose prediction endpoint
- Frontend calls API, falls back to local stats if offline

### 4. Pre-defined Task Types

**Why**:
- Easier to collect training data
- Better default estimates
- Simpler UI (dropdown vs. free text)
- Patterns more actionable

**Flexibility**:
- Still allow custom types
- Use NLP to suggest type from title/description
- User can override suggestions

### 5. One-Tap Feedback

**Why**:
- Minimal user friction
- High completion rate
- Sufficient signal for learning
- Gamifies the experience

**Data Collected**:
- Easier/As Expected/Harder
- Timestamp (when they provide feedback)
- Context (time of day, day of week)

## Security Considerations

### Current (Local-Only)

- All data stored in IndexedDB (browser-scoped)
- OAuth tokens encrypted with Web Crypto API
- No server to attack
- Export/import uses JSON (user can inspect)

### Future (With Backend)

- HTTPS only
- JWT authentication
- OAuth tokens stored server-side
- Rate limiting on API endpoints
- SQL injection prevention (parameterized queries)
- CORS properly configured

## Performance Considerations

### IndexedDB Performance

- Indexes on frequently queried fields
- Batch operations where possible
- Pagination for large result sets
- Lazy loading of related data

### React Performance

- Code splitting by route
- Memoization for expensive calculations
- Virtual scrolling for long lists
- Debounced search inputs

### Calendar Sync Performance

- Incremental sync (only fetch new/changed events)
- Batch API requests
- Cache responses (15 min TTL)
- Background sync (Web Workers)

## Testing Strategy

### Unit Tests

- Repository methods
- Estimation algorithms
- Pattern extraction logic
- Calibration calculations

### Integration Tests

- Full estimation flow
- Task creation → execution → feedback
- Calendar sync flow

### E2E Tests

- Critical user journeys
- Task CRUD operations
- Calendar connection
- Weekly calibration report

## Future Backend Architecture

```
                    ┌─────────────────┐
                    │   React Client  │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   REST API      │
                    │   (FastAPI)     │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│   PostgreSQL   │  │   Redis Cache   │  │   ML Service   │
│  (Source of    │  │   (Sessions,    │  │   (Prediction  │
│   Truth)       │  │    Fast Access) │  │    Models)     │
└────────────────┘  └─────────────────┘  └────────────────┘
```

### API Endpoints (Future)

```
POST   /api/tasks              # Create task
GET    /api/tasks              # List tasks
GET    /api/tasks/:id          # Get task
PATCH  /api/tasks/:id          # Update task
DELETE /api/tasks/:id          # Delete task

POST   /api/tasks/:id/complete # Mark complete + provide feedback

GET    /api/predictions        # Get estimate for new task
GET    /api/capacity           # Get capacity prediction

GET    /api/patterns           # Get user patterns
GET    /api/calibration        # Get weekly calibration

POST   /api/calendar/connect   # OAuth flow
GET    /api/calendar/events    # Sync events
```

---

**Last Updated**: 2025-01-06
