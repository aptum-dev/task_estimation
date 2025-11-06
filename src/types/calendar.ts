/**
 * Calendar provider types
 */
export enum CalendarProvider {
  GOOGLE = 'google',
  MICROSOFT = 'microsoft',
  APPLE = 'apple',
  ICAL = 'ical',
}

/**
 * Calendar account configuration
 */
export interface CalendarAccount {
  id: string
  userId: string
  provider: CalendarProvider
  email: string
  displayName?: string

  // OAuth tokens (encrypted in storage)
  accessToken: string
  refreshToken?: string
  tokenExpiresAt?: Date

  // Sync configuration
  syncEnabled: boolean
  selectedCalendars: string[] // Calendar IDs to sync
  lastSyncAt?: Date
  syncIntervalMinutes: number // Default: 15

  createdAt: Date
  updatedAt: Date
}

/**
 * Calendar event from external provider
 */
export interface CalendarEvent {
  id: string
  calendarAccountId: string
  externalEventId: string // Provider's event ID

  // Event details
  title: string
  description?: string
  location?: string

  // Timing
  start: Date
  end: Date
  duration: number // in minutes
  isAllDay: boolean

  // Attendees
  attendees: string[] // Email addresses
  attendeeCount: number
  isOrganizer: boolean

  // Event type detection
  isMeeting: boolean // Has attendees or is marked as meeting
  isFocusTime: boolean // Marked as focus/work block
  isOutOfOffice: boolean

  // Metadata
  url?: string
  recurrence?: string // Recurrence rule if applicable

  // Sync
  lastSyncedAt: Date
}

/**
 * Mapping between calendar events and tasks
 */
export interface CalendarEventMapping {
  id: string
  calendarEventId: string
  taskId: string

  // How was this mapped?
  mappingType: MappingType
  confidenceScore: number // 0-1, how confident is the mapping

  createdAt: Date
  lastUpdatedAt: Date
}

export enum MappingType {
  AUTO_CREATED = 'auto_created', // System auto-created task from event
  USER_LINKED = 'user_linked', // User manually linked
  TITLE_MATCH = 'title_match', // Matched by title similarity
  TIME_MATCH = 'time_match', // Matched by time overlap
}

/**
 * Meeting impact analysis data
 */
export interface MeetingImpact {
  id: string
  userId: string
  date: Date

  // Meeting density
  meetingCount: number
  totalMeetingDuration: number // in minutes
  longestMeetingDuration: number

  // Time distribution
  morningMeetings: number
  afternoonMeetings: number
  backToBackMeetings: number

  // Observed impact on capacity
  scheduledWorkHours: number
  actualWorkHours: number
  capacityReduction: number // Percentage

  calculatedAt: Date
}
