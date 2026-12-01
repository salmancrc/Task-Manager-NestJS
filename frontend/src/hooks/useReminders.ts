import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getUnreadReminders,
  markAllRemindersRead,
  markReminderRead,
} from '../api/reminders'

export const remindersQueryKey = ['reminders'] as const

export function useReminders(enabled: boolean) {
  const queryClient = useQueryClient()

  const reminders = useQuery({
    queryKey: remindersQueryKey,
    queryFn: getUnreadReminders,
    enabled,
    refetchInterval: enabled ? 30_000 : false,
  })

  const markRead = useMutation({
    mutationFn: markReminderRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: remindersQueryKey }),
  })

  const markAllRead = useMutation({
    mutationFn: markAllRemindersRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: remindersQueryKey }),
  })

  return { reminders, markRead, markAllRead }
}
