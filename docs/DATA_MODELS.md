# Data Models

## Overview

This document describes the data models used in the Task Estimation system. These models are implemented in TypeScript and stored in IndexedDB (Dexie.js), with a future migration path to PostgreSQL.

---

## Core Models

### Task

The central entity representing a unit of work.

```typescript
interface Task {
  // Identity
  id: string                    // UUID
  userId: string                // For multi-tenancy

  // Description
  title: string
  description?: string
  taskType: TaskType            // Pre-defined or custom
  tags: string[]                // User-defined tags

  // Scheduling
  createdAt: Date
  scheduledStart?: Date         // When user plans to start
  scheduledDuration?: number    // In minutes

  // User estimates
  estimatedDuration?: number    // User's guess (minutes)
  estimatedDifficulty?: number  // 1-5 scale

  // System predictions
  predictedDuration?: number    // System's prediction (minutes)
  predictionConfidenceInterval?: [number, number]  // [min, max]

  // Status
  status: TaskStatus            // todo | in_progress | completed | cancelled

  // Metadata
  calendarEventId?: string      // If synced from calendar
  externalId?: string           // For future integrations

  // Tracking postponements (friction signal)
  postponementCount: number
  lastPostponedAt?: Date
}
```

**Indexes**:
- `id` (primary key)
- `userId`
- `taskType`
- `status`
- `scheduledStart`
- `createdAt`
- `tags` (multi-entry)

---

### TaskExecution

Record of actual task execution with context.

```typescript
interface TaskExecution {
  // Identity
  id: string
  taskId: string                // FK to Task
  userId: string

  // Actual timing
  actualStart: Date
  actualEnd: Date
  actualDuration: number        // In minutes (calculated)

  // Context
  contextSwitches: number       // Number of interruptions
  energyLevel?: number          // 1-5, optional user input

  // User feedback (the key learning signal!)
  userDifficultyRating?: DifficultyRating  // easier | as_expected | harder
  completionNotes?: string

  // Environmental factors
  timeOfDay: string             // 'morning' | 'afternoon' | 'evening'
  dayOfWeek: number             // 0-6
  hadMeetingsBefore: boolean    // Meetings in prior 2 hours?
  meetingCountBefore: number    // How many?
}
```

**Indexes**:
- `id` (primary key)
- `taskId`
- `userId`
- `actualStart`
- `actualEnd`

**Derived Fields**:
- `actualDuration = (actualEnd - actualStart) / 60000` (milliseconds to minutes)
- `timeOfDay` = derived from `actualStart` hour
- `dayOfWeek` = derived from `actualStart`

---

### UserPattern

Learned patterns about user behavior.

```typescript
interface UserPattern {
  // Identity
  id: string
  userId: string
  patternType: PatternType      // task_type | time_of_day | day_of_week | etc.

  // Description
  name: string                  // e.g., "Deep Work on Monday mornings"
  description: string

  // Statistical data
  avgActualDuration: number     // Minutes
  avgEstimatedDuration: number  // Minutes
  avgEstimateAccuracy: number   // Ratio: actual / estimated
  optimismRatio: number         // How much user over/underestimates

  confidenceInterval: [number, number]  // [min, max] duration
  standardDeviation: number
  sampleSize: number            // Number of tasks in this pattern

  // Context
  appliesTo: PatternContext

  // Timestamps
  lastUpdated: Date
  firstObserved: Date
}

interface PatternContext {
  taskType?: TaskType
  timeOfDay?: 'morning' | 'afternoon' | 'evening'
  dayOfWeek?: number
  tags?: string[]
  afterMeetings?: boolean
}

enum PatternType {
  TASK_TYPE = 'task_type',
  TIME_OF_DAY = 'time_of_day',
  DAY_OF_WEEK = 'day_of_week',
  AFTER_MEETINGS = 'after_meetings',
  TAG_BASED = 'tag_based',
}
```

**Indexes**:
- `id` (primary key)
- `userId`
- `patternType`
- `lastUpdated`

**Examples**:

```json
{
  "id": "pattern-1",
  "userId": "user-123",
  "patternType": "task_type",
  "name": "Deep Work Pattern",
  "avgActualDuration": 135,
  "avgEstimatedDuration": 90,
  "optimismRatio": 1.5,
  "confidenceInterval": [90, 180],
  "sampleSize": 47,
  "appliesTo": {
    "taskType": "deep_work"
  }
}
```

---

### CalibrationMetric

Weekly metrics showing user's estimation accuracy.

```typescript
interface CalibrationMetric {
  // Identity
  id: string
  userId: string

  // Time period
  weekStart: Date
  weekEnd: Date

  // Planned vs actual
  plannedHours: number
  completedHours: number
  completedTaskCount: number

  // Accuracy
  optimismRatio: number         // plannedHours / completedHours
  accuracyScore: number         // 0-100, closeness of estimates

  // By task type
  taskTypeBreakdown: TaskTypeMetric[]

  // Insights
  mostAccurateTaskType?: TaskType
  leastAccurateTaskType?: TaskType
  bestDayOfWeek?: number
  worstDayOfWeek?: number
}

interface TaskTypeMetric {
  taskType: TaskType
  count: number
  avgEstimateAccuracy: number
  totalDuration: number
}
```

**Indexes**:
- `id` (primary key)
- `userId`
- `weekStart`

---

## Calendar Models

### CalendarAccount

Configuration for connected calendar providers.

```typescript
interface CalendarAccount {
  // Identity
  id: string
  userId: string

  // Provider
  provider: CalendarProvider    // google | microsoft | apple | ical
  email: string
  displayName?: string

  // OAuth tokens (encrypted in storage)
  accessToken: string
  refreshToken?: string
  tokenExpiresAt?: Date

  // Sync configuration
  syncEnabled: boolean
  selectedCalendars: string[]   // Calendar IDs to sync
  lastSyncAt?: Date
  syncIntervalMinutes: number   // Default: 15

  // Timestamps
  createdAt: Date
  updatedAt: Date
}
```

**Indexes**:
- `id` (primary key)
- `userId`
- `provider`
- `email`

---

### CalendarEvent

Calendar events synced from external providers.

```typescript
interface CalendarEvent {
  // Identity
  id: string
  calendarAccountId: string     // FK to CalendarAccount
  externalEventId: string       // Provider's event ID

  // Event details
  title: string
  description?: string
  location?: string

  // Timing
  start: Date
  end: Date
  duration: number              // In minutes
  isAllDay: boolean

  // Attendees
  attendees: string[]           // Email addresses
  attendeeCount: number
  isOrganizer: boolean

  // Event type detection
  isMeeting: boolean            // Has attendees or marked as meeting
  isFocusTime: boolean          // Marked as focus/work block
  isOutOfOffice: boolean

  // Metadata
  url?: string
  recurrence?: string           // Recurrence rule

  // Sync
  lastSyncedAt: Date
}
```

**Indexes**:
- `id` (primary key)
- `calendarAccountId`
- `externalEventId`
- `start`
- `end`

---

### CalendarEventMapping

Links calendar events to tasks.

```typescript
interface CalendarEventMapping {
  // Identity
  id: string
  calendarEventId: string       // FK to CalendarEvent
  taskId: string                // FK to Task

  // Mapping info
  mappingType: MappingType
  confidenceScore: number       // 0-1, confidence in mapping

  // Timestamps
  createdAt: Date
  lastUpdatedAt: Date
}

enum MappingType {
  AUTO_CREATED = 'auto_created',   // System auto-created task
  USER_LINKED = 'user_linked',     // User manually linked
  TITLE_MATCH = 'title_match',     // Matched by title
  TIME_MATCH = 'time_match',       // Matched by time overlap
}
```

**Indexes**:
- `id` (primary key)
- `calendarEventId`
- `taskId`

---

### MeetingImpact

Analysis of meeting density impact on productivity.

```typescript
interface MeetingImpact {
  // Identity
  id: string
  userId: string
  date: Date                    // The day being analyzed

  // Meeting density
  meetingCount: number
  totalMeetingDuration: number  // In minutes
  longestMeetingDuration: number

  // Time distribution
  morningMeetings: number
  afternoonMeetings: number
  backToBackMeetings: number

  // Observed impact on capacity
  scheduledWorkHours: number
  actualWorkHours: number
  capacityReduction: number     // Percentage

  // Metadata
  calculatedAt: Date
}
```

**Indexes**:
- `id` (primary key)
- `userId`
- `date`

---

## Estimation Models

### EstimationRequest

Input to the estimation engine.

```typescript
interface EstimationRequest {
  taskType: TaskType
  title: string
  description?: string
  tags: string[]

  // Context
  scheduledStart?: Date
  userEstimate?: number         // User's guess, if provided

  // Historical context
  similarTaskIds?: string[]     // IDs of similar past tasks
}
```

---

### EstimationResult

Output from the estimation engine.

```typescript
interface EstimationResult {
  // Primary prediction
  predictedDuration: number     // In minutes
  confidenceInterval: [number, number]

  // Breakdown
  components: EstimationComponent[]

  // Comparison with user
  userEstimate?: number
  estimateDifference?: number   // predictedDuration - userEstimate
  shouldNudgeUser: boolean

  // Context
  influencingFactors: InfluencingFactor[]

  // Similar tasks
  similarTasks: SimilarTaskReference[]

  // Metadata
  modelVersion: string
  calculatedAt: Date
}

interface EstimationComponent {
  name: string
  description: string
  value: number                 // Duration contribution in minutes
  weight: number                // Influence weight (0-1)
}

interface InfluencingFactor {
  factor: string
  impact: 'positive' | 'negative' | 'neutral'
  description: string
  magnitude: number             // Impact in minutes
}

interface SimilarTaskReference {
  taskId: string
  title: string
  actualDuration: number
  similarity: number            // 0-1 similarity score
  reasonForSimilarity: string
}
```

---

## Enums

### TaskType

```typescript
enum TaskType {
  DEEP_WORK = 'deep_work',
  REVIEW = 'review',
  MEETING = 'meeting',
  ADMIN = 'admin',
  LEARNING = 'learning',
  QUICK_TASK = 'quick_task',
  CUSTOM = 'custom',
}
```

### TaskStatus

```typescript
enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}
```

### DifficultyRating

```typescript
enum DifficultyRating {
  EASIER = 'easier',
  AS_EXPECTED = 'as_expected',
  HARDER = 'harder',
}
```

### CalendarProvider

```typescript
enum CalendarProvider {
  GOOGLE = 'google',
  MICROSOFT = 'microsoft',
  APPLE = 'apple',
  ICAL = 'ical',
}
```

---

## Relationships

```
User (implicit)
  ├─ Tasks (1:N)
  │   └─ TaskExecutions (1:N)
  ├─ UserPatterns (1:N)
  ├─ CalibrationMetrics (1:N)
  ├─ CalendarAccounts (1:N)
  │   └─ CalendarEvents (1:N)
  │       └─ CalendarEventMappings (1:1 with Task)
  └─ MeetingImpacts (1:N)
```

---

## Future PostgreSQL Schema

When migrating to PostgreSQL:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  task_type VARCHAR(50) NOT NULL,
  tags TEXT[],
  status VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  scheduled_start TIMESTAMP,
  scheduled_duration INTEGER,
  estimated_duration INTEGER,
  estimated_difficulty INTEGER,
  predicted_duration INTEGER,
  prediction_confidence_min INTEGER,
  prediction_confidence_max INTEGER,
  calendar_event_id VARCHAR(255),
  external_id VARCHAR(255),
  postponement_count INTEGER DEFAULT 0,
  last_postponed_at TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_task_type (task_type),
  INDEX idx_status (status),
  INDEX idx_scheduled_start (scheduled_start),
  INDEX idx_tags (tags) USING GIN
);

-- TaskExecutions table
CREATE TABLE task_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  actual_start TIMESTAMP NOT NULL,
  actual_end TIMESTAMP NOT NULL,
  actual_duration INTEGER NOT NULL,
  context_switches INTEGER DEFAULT 0,
  energy_level INTEGER,
  user_difficulty_rating VARCHAR(50),
  completion_notes TEXT,
  time_of_day VARCHAR(20),
  day_of_week INTEGER,
  had_meetings_before BOOLEAN,
  meeting_count_before INTEGER,
  INDEX idx_task_id (task_id),
  INDEX idx_user_id (user_id),
  INDEX idx_actual_start (actual_start),
  INDEX idx_actual_end (actual_end)
);

-- UserPatterns table
CREATE TABLE user_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  pattern_type VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  avg_actual_duration DECIMAL(10, 2),
  avg_estimated_duration DECIMAL(10, 2),
  avg_estimate_accuracy DECIMAL(10, 4),
  optimism_ratio DECIMAL(10, 4),
  confidence_min DECIMAL(10, 2),
  confidence_max DECIMAL(10, 2),
  standard_deviation DECIMAL(10, 2),
  sample_size INTEGER,
  applies_to JSONB,
  last_updated TIMESTAMP DEFAULT NOW(),
  first_observed TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_id (user_id),
  INDEX idx_pattern_type (pattern_type),
  INDEX idx_last_updated (last_updated)
);

-- CalibrationMetrics table
CREATE TABLE calibration_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  planned_hours DECIMAL(10, 2),
  completed_hours DECIMAL(10, 2),
  completed_task_count INTEGER,
  optimism_ratio DECIMAL(10, 4),
  accuracy_score DECIMAL(5, 2),
  task_type_breakdown JSONB,
  most_accurate_task_type VARCHAR(50),
  least_accurate_task_type VARCHAR(50),
  best_day_of_week INTEGER,
  worst_day_of_week INTEGER,
  INDEX idx_user_id (user_id),
  INDEX idx_week_start (week_start)
);

-- CalendarAccounts table
CREATE TABLE calendar_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  access_token TEXT NOT NULL,  -- Encrypted
  refresh_token TEXT,          -- Encrypted
  token_expires_at TIMESTAMP,
  sync_enabled BOOLEAN DEFAULT TRUE,
  selected_calendars TEXT[],
  last_sync_at TIMESTAMP,
  sync_interval_minutes INTEGER DEFAULT 15,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_id (user_id),
  INDEX idx_provider (provider),
  INDEX idx_email (email)
);

-- CalendarEvents table
CREATE TABLE calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  calendar_account_id UUID REFERENCES calendar_accounts(id) ON DELETE CASCADE,
  external_event_id VARCHAR(255) NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  location VARCHAR(500),
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  duration INTEGER NOT NULL,
  is_all_day BOOLEAN DEFAULT FALSE,
  attendees TEXT[],
  attendee_count INTEGER DEFAULT 0,
  is_organizer BOOLEAN DEFAULT FALSE,
  is_meeting BOOLEAN DEFAULT FALSE,
  is_focus_time BOOLEAN DEFAULT FALSE,
  is_out_of_office BOOLEAN DEFAULT FALSE,
  url VARCHAR(1000),
  recurrence VARCHAR(500),
  last_synced_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_calendar_account_id (calendar_account_id),
  INDEX idx_external_event_id (external_event_id),
  INDEX idx_start_time (start_time),
  INDEX idx_end_time (end_time),
  UNIQUE (calendar_account_id, external_event_id)
);

-- CalendarEventMappings table
CREATE TABLE calendar_event_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  calendar_event_id UUID REFERENCES calendar_events(id) ON DELETE CASCADE,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  mapping_type VARCHAR(50) NOT NULL,
  confidence_score DECIMAL(3, 2),
  created_at TIMESTAMP DEFAULT NOW(),
  last_updated_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_calendar_event_id (calendar_event_id),
  INDEX idx_task_id (task_id),
  UNIQUE (calendar_event_id, task_id)
);

-- MeetingImpacts table
CREATE TABLE meeting_impacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meeting_count INTEGER DEFAULT 0,
  total_meeting_duration INTEGER DEFAULT 0,
  longest_meeting_duration INTEGER DEFAULT 0,
  morning_meetings INTEGER DEFAULT 0,
  afternoon_meetings INTEGER DEFAULT 0,
  back_to_back_meetings INTEGER DEFAULT 0,
  scheduled_work_hours DECIMAL(5, 2),
  actual_work_hours DECIMAL(5, 2),
  capacity_reduction DECIMAL(5, 2),
  calculated_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_id (user_id),
  INDEX idx_date (date),
  UNIQUE (user_id, date)
);
```

---

**Last Updated**: 2025-01-06
