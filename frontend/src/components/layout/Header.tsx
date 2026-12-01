import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../context/auth'
import { useToast } from '../../context/toast'
import { useNavigate } from 'react-router-dom'
import { useReminders, remindersQueryKey } from '../../hooks/useReminders'

export function Header() {
  const { logout, isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isReminderPanelOpen, setIsReminderPanelOpen] = useState(false)
  const { reminders, markRead, markAllRead } = useReminders(isAuthenticated)
  const unreadReminders = reminders.data ?? []

  const handleLogout = async () => {
    try {
      await logout()
      showToast('Logged out successfully', 'success')
    } catch {
      showToast('Logged out locally, but the server could not be reached.', 'error')
    } finally {
      queryClient.removeQueries({ queryKey: remindersQueryKey })
      navigate('/signin')
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          {/* Logo icon */}
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-lg shadow-indigo-500/20">
            <svg
              className="h-5 w-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Taskify</span>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications, ${unreadReminders.length} unread`}
                aria-expanded={isReminderPanelOpen}
                aria-controls="reminder-panel"
                onClick={() => setIsReminderPanelOpen((open) => !open)}
                className="relative rounded-lg border border-gray-800 bg-gray-900/50 p-2 text-gray-300 transition hover:bg-gray-800 hover:text-white"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 00-4-5.7V5a2 2 0 00-4 0v.3A6 6 0 006 11v3.2a2 2 0 01-.6 1.4L4 17h5m6 0a3 3 0 01-6 0m6 0H9"
                  />
                </svg>
                {unreadReminders.length > 0 && (
                  <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-rose-500 px-1 text-center text-xs font-semibold leading-5 text-white">
                    {unreadReminders.length > 99 ? '99+' : unreadReminders.length}
                  </span>
                )}
              </button>

              {isReminderPanelOpen && (
                <section
                  id="reminder-panel"
                  aria-label="Unread reminders"
                  className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-800 bg-gray-900 shadow-2xl shadow-black/40"
                >
                  <div className="flex items-center justify-between border-b border-gray-800 px-4 py-3">
                    <h2 className="font-semibold text-white">Reminders</h2>
                    <button
                      type="button"
                      onClick={() => markAllRead.mutate()}
                      disabled={
                        unreadReminders.length === 0 ||
                        markAllRead.isPending ||
                        markRead.isPending
                      }
                      className="text-xs font-medium text-indigo-300 hover:text-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {markAllRead.isPending ? 'Marking...' : 'Mark all read'}
                    </button>
                  </div>

                  {reminders.isLoading ? (
                    <p className="px-4 py-6 text-center text-sm text-gray-400">
                      Loading reminders...
                    </p>
                  ) : reminders.isError ? (
                    <div className="px-4 py-6 text-center">
                      <p className="text-sm text-gray-400">Couldn’t load reminders.</p>
                      <button
                        type="button"
                        onClick={() => void reminders.refetch()}
                        className="mt-2 text-sm text-indigo-300 hover:text-indigo-200"
                      >
                        Try again
                      </button>
                    </div>
                  ) : unreadReminders.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-gray-400">
                      You’re all caught up.
                    </p>
                  ) : (
                    <ul className="max-h-96 divide-y divide-gray-800 overflow-y-auto">
                      {unreadReminders.map((reminder) => (
                        <li key={reminder.id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-white">
                                {reminder.task.title}
                              </p>
                              <p
                                className={`mt-1 text-xs ${
                                  reminder.type === 'OVERDUE'
                                    ? 'text-rose-300'
                                    : 'text-amber-300'
                                }`}
                              >
                                {reminder.type === 'OVERDUE'
                                  ? 'Overdue'
                                  : 'Due within 24 hours'}
                                {' · '}
                                {new Date(reminder.dueAt).toLocaleString()}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => markRead.mutate(reminder.id)}
                              disabled={markRead.isPending || markAllRead.isPending}
                              className="shrink-0 text-xs font-medium text-gray-400 hover:text-white disabled:opacity-50"
                            >
                              Mark read
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800 hover:text-white"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
