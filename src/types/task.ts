/**
 * Pre-defined task types with default characteristics
 */
export enum TaskType {
  DEEP_WORK = 'deep_work',
  REVIEW = 'review',
  MEETING = 'meeting',
  ADMIN = 'admin',
  LEARNING = 'learning',
  QUICK_TASK = 'quick_task',
  CUSTOM = 'custom',
}

/**
 * Task difficulty rating provided by user at completion
 */
export enum DifficultyRating {
  EASIER = 'easier',
  AS_EXPECTED = 'as_expected',
  HARDER = 'harder',
}

/**
 * Task status throughout its lifecycle
 */
export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

/**
 * Core Task entity
 */
export interface Task {
  id: string
  userId: string // For future multi-tenancy
  title: string
  description?: string
  taskType: TaskType
  tags: string[]

  // Scheduling
  createdAt: Date
  scheduledStart?: Date
  scheduledDuration?: number // in minutes

  // User estimates
  estimatedDuration?: number // in minutes, user's guess
  estimatedDifficulty?: number // 1-5 scale

  // System predictions
  predictedDuration?: number // in minutes, system's prediction
  predictionConfidenceInterval?: [number, number] // [min, max] in minutes

  // Status
  status: TaskStatus

  // Metadata
  calendarEventId?: string // If synced from calendar
  externalId?: string // For future integrations (Jira, Linear, etc.)

  // Tracking postponements (friction signal)
  postponementCount: number
  lastPostponedAt?: Date
}

/**
 * Record of actual task execution
 */
export interface TaskExecution {
  id: string
  taskId: string
  userId: string

  // Actual timing
  actualStart: Date
  actualEnd: Date
  actualDuration: number // in minutes

  // Context
  contextSwitches: number // Number of times user switched away
  energyLevel?: number // 1-5, optional user input

  // User feedback (the key learning signal!)
  userDifficultyRating?: DifficultyRating // One-tap feedback
  completionNotes?: string

  // Environmental factors
  timeOfDay: string // 'morning' | 'afternoon' | 'evening'
  dayOfWeek: number // 0-6
  hadMeetingsBefore: boolean // Were there meetings in the prior 2 hours?
  meetingCountBefore: number // How many?
}

/**
 * Learned patterns about user's estimation behavior
 */
export interface UserPattern {
  id: string
  userId: string

  patternType: PatternType

  // Descriptive
  name: string // e.g., "Deep Work on Monday mornings"
  description: string

  // Statistical data
  avgActualDuration: number // in minutes
  avgEstimatedDuration: number // in minutes
  avgEstimateAccuracy: number // ratio: actual / estimated
  optimismRatio: number // how much user over/underestimates

  confidenceInterval: [number, number] // [min, max] duration
  standardDeviation: number
  sampleSize: number // Number of tasks this pattern is based on

  // Context
  appliesTo: PatternContext

  // Timestamps
  lastUpdated: Date
  firstObserved: Date
}

export enum PatternType {
  TASK_TYPE = 'task_type', // Pattern for specific task types
  TIME_OF_DAY = 'time_of_day', // Morning vs afternoon vs evening
  DAY_OF_WEEK = 'day_of_week', // Monday vs Friday, etc.
  AFTER_MEETINGS = 'after_meetings', // Energy depletion after meetings
  TAG_BASED = 'tag_based', // Based on task tags
}

export interface PatternContext {
  taskType?: TaskType
  timeOfDay?: 'morning' | 'afternoon' | 'evening'
  dayOfWeek?: number
  tags?: string[]
  afterMeetings?: boolean
}

/**
 * Weekly calibration metrics for user feedback
 */
export interface CalibrationMetric {
  id: string
  userId: string

  weekStart: Date
  weekEnd: Date

  // Planned vs actual
  plannedHours: number
  completedHours: number
  completedTaskCount: number

  // Accuracy
  optimismRatio: number // plannedHours / completedHours
  accuracyScore: number // 0-100, how close estimates were to actuals

  // By task type
  taskTypeBreakdown: TaskTypeMetric[]

  // Insights
  mostAccurateTaskType?: TaskType
  leastAccurateTaskType?: TaskType
  bestDayOfWeek?: number
  worstDayOfWeek?: number
}

export interface TaskTypeMetric {
  taskType: TaskType
  count: number
  avgEstimateAccuracy: number
  totalDuration: number
}
