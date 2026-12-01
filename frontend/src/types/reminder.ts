export type ReminderType = 'DUE_SOON' | 'OVERDUE'

export interface Reminder {
  id: number
  type: ReminderType
  dueAt: string
  readAt: string | null
  createdAt: string
  task: {
    id: number
    title: string
    dueDate: string | null
  }
}
