import { TaskType } from './task'

/**
 * Prediction request for the estimation engine
 */
export interface EstimationRequest {
  taskType: TaskType
  title: string
  description?: string
  tags: string[]

  // Context
  scheduledStart?: Date
  userEstimate?: number // User's guess, if provided

  // Historical context
  similarTaskIds?: string[] // IDs of similar past tasks
}

/**
 * Prediction result from the estimation engine
 */
export interface EstimationResult {
  // Primary prediction
  predictedDuration: number // in minutes
  confidenceInterval: [number, number] // [min, max]

  // Breakdown of how prediction was made
  components: EstimationComponent[]

  // Comparison with user's estimate
  userEstimate?: number
  estimateDifference?: number // predictedDuration - userEstimate
  shouldNudgeUser: boolean // If difference is significant

  // Context that influenced prediction
  influencingFactors: InfluencingFactor[]

  // Similar tasks used for prediction
  similarTasks: SimilarTaskReference[]

  // Metadata
  modelVersion: string
  calculatedAt: Date
}

/**
 * Components that contribute to the final estimate
 */
export interface EstimationComponent {
  name: string
  description: string
  value: number // Duration in minutes
  weight: number // How much this component influenced final result (0-1)
}

/**
 * Factors that influenced the prediction
 */
export interface InfluencingFactor {
  factor: string
  impact: 'positive' | 'negative' | 'neutral'
  description: string
  magnitude: number // How much it changed the estimate (in minutes)
}

/**
 * Reference to similar past tasks
 */
export interface SimilarTaskReference {
  taskId: string
  title: string
  actualDuration: number
  similarity: number // 0-1 similarity score
  reasonForSimilarity: string
}

/**
 * Capacity prediction for a time period
 */
export interface CapacityPrediction {
  date: Date
  timeOfDay?: 'morning' | 'afternoon' | 'evening'

  // Predicted capacity
  predictedAvailableHours: number
  confidenceInterval: [number, number]

  // Factors reducing capacity
  scheduledMeetingHours: number
  estimatedContextSwitchingOverhead: number // in hours
  energyAdjustment: number // Multiplier based on time of day (0-1)

  // Historical comparison
  historicalAverageForContext: number
  userOptimismAdjustment: number // Based on user's typical over-estimation

  // Warnings
  warnings: CapacityWarning[]
}

export interface CapacityWarning {
  severity: 'info' | 'warning' | 'error'
  message: string
  suggestion?: string
}

/**
 * Nudge to show user when their estimate seems off
 */
export interface EstimationNudge {
  id: string
  type: NudgeType
  severity: 'info' | 'warning'
  message: string
  data: Record<string, unknown>

  // Should this nudge be shown?
  shouldShow: boolean
  dismissible: boolean

  createdAt: Date
}

export enum NudgeType {
  OVER_OPTIMISTIC = 'over_optimistic', // User estimate is much lower than prediction
  OVER_CAPACITY = 'over_capacity', // User scheduled more than they can do
  POOR_TIMING = 'poor_timing', // Task scheduled at bad time based on patterns
  MISSING_CONTEXT = 'missing_context', // Not accounting for meetings, etc.
  PATTERN_MISMATCH = 'pattern_mismatch', // User's estimate doesn't match their history
}
