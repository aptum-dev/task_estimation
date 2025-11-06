import { db } from '../storage/db'
import type { Task, TaskStatus, TaskType } from '@/types'
import { v4 as uuidv4 } from 'uuid'

/**
 * Repository for Task CRUD operations
 * Abstracts IndexedDB access to make future API migration easier
 */
export class TaskRepository {
  /**
   * Create a new task
   */
  async create(taskData: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    const task: Task = {
      ...taskData,
      id: uuidv4(),
      createdAt: new Date(),
      postponementCount: 0,
    }

    await db.tasks.add(task)
    return task
  }

  /**
   * Get task by ID
   */
  async getById(id: string): Promise<Task | undefined> {
    return await db.tasks.get(id)
  }

  /**
   * Get all tasks for a user
   */
  async getAllByUser(userId: string): Promise<Task[]> {
    return await db.tasks.where('userId').equals(userId).toArray()
  }

  /**
   * Get tasks by status
   */
  async getByStatus(userId: string, status: TaskStatus): Promise<Task[]> {
    return await db.tasks.where({ userId, status }).toArray()
  }

  /**
   * Get tasks by type
   */
  async getByType(userId: string, taskType: TaskType): Promise<Task[]> {
    return await db.tasks.where({ userId, taskType }).toArray()
  }

  /**
   * Get tasks scheduled for a specific date range
   */
  async getByDateRange(userId: string, start: Date, end: Date): Promise<Task[]> {
    return await db.tasks
      .where('userId')
      .equals(userId)
      .and(task => {
        if (!task.scheduledStart) return false
        const taskDate = new Date(task.scheduledStart)
        return taskDate >= start && taskDate <= end
      })
      .toArray()
  }

  /**
   * Get tasks by tags
   */
  async getByTags(userId: string, tags: string[]): Promise<Task[]> {
    return await db.tasks
      .where('userId')
      .equals(userId)
      .and(task => tags.some(tag => task.tags.includes(tag)))
      .toArray()
  }

  /**
   * Update a task
   */
  async update(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    await db.tasks.update(id, updates)
    return await this.getById(id)
  }

  /**
   * Mark task as postponed
   */
  async postpone(id: string): Promise<void> {
    const task = await this.getById(id)
    if (task) {
      await db.tasks.update(id, {
        postponementCount: task.postponementCount + 1,
        lastPostponedAt: new Date(),
      })
    }
  }

  /**
   * Delete a task
   */
  async delete(id: string): Promise<void> {
    await db.tasks.delete(id)
  }

  /**
   * Get similar tasks based on type and tags
   */
  async getSimilarTasks(
    userId: string,
    taskType: TaskType,
    tags: string[],
    limit: number = 10
  ): Promise<Task[]> {
    // Get completed tasks of the same type
    const tasks = await db.tasks
      .where({ userId, taskType })
      .and(task => task.status === 'completed')
      .toArray()

    // Sort by tag overlap (simple similarity score)
    const scored = tasks.map(task => ({
      task,
      score: tags.filter(tag => task.tags.includes(tag)).length,
    }))

    scored.sort((a, b) => b.score - a.score)

    return scored.slice(0, limit).map(item => item.task)
  }

  /**
   * Get tasks completed in a date range
   */
  async getCompletedInRange(userId: string, start: Date, end: Date): Promise<Task[]> {
    // Get task IDs that were completed in range
    const executions = await db.taskExecutions
      .where('userId')
      .equals(userId)
      .and(exec => {
        const execDate = new Date(exec.actualEnd)
        return execDate >= start && execDate <= end
      })
      .toArray()

    const taskIds = [...new Set(executions.map(exec => exec.taskId))]

    // Fetch the tasks
    return await db.tasks.bulkGet(taskIds).then(tasks => tasks.filter(Boolean) as Task[])
  }

  /**
   * Search tasks by title or description
   */
  async search(userId: string, query: string): Promise<Task[]> {
    const lowerQuery = query.toLowerCase()
    return await db.tasks
      .where('userId')
      .equals(userId)
      .and(
        task =>
          task.title.toLowerCase().includes(lowerQuery) ||
          task.description?.toLowerCase().includes(lowerQuery) ||
          false
      )
      .toArray()
  }
}

// Singleton instance
export const taskRepository = new TaskRepository()
