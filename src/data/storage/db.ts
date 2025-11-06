import Dexie, { Table } from 'dexie'
import type {
  Task,
  TaskExecution,
  UserPattern,
  CalibrationMetric,
  CalendarAccount,
  CalendarEvent,
  CalendarEventMapping,
  MeetingImpact,
} from '@/types'

/**
 * TaskEstimationDB - IndexedDB schema using Dexie
 *
 * This provides local-first storage that will eventually sync
 * to a PostgreSQL backend via FastAPI.
 */
export class TaskEstimationDB extends Dexie {
  // Tables
  tasks!: Table<Task, string>
  taskExecutions!: Table<TaskExecution, string>
  userPatterns!: Table<UserPattern, string>
  calibrationMetrics!: Table<CalibrationMetric, string>
  calendarAccounts!: Table<CalendarAccount, string>
  calendarEvents!: Table<CalendarEvent, string>
  calendarEventMappings!: Table<CalendarEventMapping, string>
  meetingImpacts!: Table<MeetingImpact, string>

  constructor() {
    super('TaskEstimationDB')

    // Schema version 1
    this.version(1).stores({
      tasks: 'id, userId, taskType, status, scheduledStart, createdAt, *tags',
      taskExecutions: 'id, taskId, userId, actualStart, actualEnd',
      userPatterns: 'id, userId, patternType, lastUpdated',
      calibrationMetrics: 'id, userId, weekStart',
      calendarAccounts: 'id, userId, provider, email',
      calendarEvents: 'id, calendarAccountId, externalEventId, start, end',
      calendarEventMappings: 'id, calendarEventId, taskId',
      meetingImpacts: 'id, userId, date',
    })
  }
}

// Singleton instance
export const db = new TaskEstimationDB()

// Helper to ensure DB is ready
export async function initializeDB() {
  try {
    await db.open()
    console.log('Database initialized successfully')
    return true
  } catch (error) {
    console.error('Failed to initialize database:', error)
    return false
  }
}

// Export data as JSON (for backup/portability)
export async function exportData() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks: await db.tasks.toArray(),
    taskExecutions: await db.taskExecutions.toArray(),
    userPatterns: await db.userPatterns.toArray(),
    calibrationMetrics: await db.calibrationMetrics.toArray(),
    calendarAccounts: await db.calendarAccounts.toArray(),
    calendarEvents: await db.calendarEvents.toArray(),
    calendarEventMappings: await db.calendarEventMappings.toArray(),
    meetingImpacts: await db.meetingImpacts.toArray(),
  }
  return JSON.stringify(data, null, 2)
}

// Import data from JSON
export async function importData(jsonData: string) {
  try {
    const data = JSON.parse(jsonData)

    await db.transaction('rw', db.tables, async () => {
      // Clear existing data
      await Promise.all(db.tables.map(table => table.clear()))

      // Import new data
      if (data.tasks) await db.tasks.bulkAdd(data.tasks)
      if (data.taskExecutions) await db.taskExecutions.bulkAdd(data.taskExecutions)
      if (data.userPatterns) await db.userPatterns.bulkAdd(data.userPatterns)
      if (data.calibrationMetrics) await db.calibrationMetrics.bulkAdd(data.calibrationMetrics)
      if (data.calendarAccounts) await db.calendarAccounts.bulkAdd(data.calendarAccounts)
      if (data.calendarEvents) await db.calendarEvents.bulkAdd(data.calendarEvents)
      if (data.calendarEventMappings)
        await db.calendarEventMappings.bulkAdd(data.calendarEventMappings)
      if (data.meetingImpacts) await db.meetingImpacts.bulkAdd(data.meetingImpacts)
    })

    return { success: true }
  } catch (error) {
    console.error('Failed to import data:', error)
    return { success: false, error }
  }
}
