import apiClient from './axios'
import type { Reminder } from '../types/reminder'

export async function getUnreadReminders(): Promise<Reminder[]> {
  const response = await apiClient.get<Reminder[]>('/reminders')
  return response.data
}

export async function markReminderRead(id: number): Promise<Reminder> {
  const response = await apiClient.patch<Reminder>(`/reminders/${id}/read`)
  return response.data
}

export async function markAllRemindersRead(): Promise<{ count: number }> {
  const response = await apiClient.patch<{ count: number }>('/reminders/read-all')
  return response.data
}
