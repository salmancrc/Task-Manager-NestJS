import { useState } from 'react'
import { useCreateTask } from '../../hooks/useCreateTask'
import { useTaskBreakdown } from '../../hooks/useTaskBreakdown'
import { useToast } from '../../context/toast'
import { Button } from '../ui/Button'

export function AiTaskBreakdown() {
  const [goal, setGoal] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [error, setError] = useState<string>('')
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const breakdown = useTaskBreakdown()
  const createTask = useCreateTask()
  const { showToast } = useToast()

  const handleGenerate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuggestions([])
    setSelected([])

    try {
      const tasks = await breakdown.mutateAsync(goal.trim())
      setSuggestions(tasks)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not generate task suggestions.',
      )
    }
  }

  const toggleSelected = (index: number) => {
    setSelected((current) =>
      current.includes(index)
        ? current.filter((selectedIndex) => selectedIndex !== index)
        : [...current, index],
    )
  }

  const handleSaveSelected = async () => {
    const selectedTasks = selected
      .map((index) => ({ index, title: suggestions[index]?.trim() }))
      .filter(
        (task): task is { index: number; title: string } =>
          Boolean(task.title && task.title.length <= 200),
      )

    if (selectedTasks.length === 0) {
      setError('Select at least one task with a title to save.')
      return
    }

    setIsSaving(true)
    const results = await Promise.allSettled(
      selectedTasks.map(({ title }) => createTask.mutateAsync({ title })),
    )
    setIsSaving(false)
    const successfulIndexes = new Set(
      results.flatMap((result, index) =>
        result.status === 'fulfilled' ? [selectedTasks[index].index] : [],
      ),
    )
    const failedIndexes = results.flatMap((result, index) =>
      result.status === 'rejected' ? [selectedTasks[index].index] : [],
    )
    const createdCount = successfulIndexes.size

    if (failedIndexes.length === 0) {
      setSuggestions([])
      setSelected([])
      setGoal('')
      setError('')
      showToast(
        `Added ${createdCount} task${createdCount === 1 ? '' : 's'}.`,
        'success',
      )
      return
    }

    if (createdCount > 0) {
      const remaining = suggestions.flatMap((task, index) =>
        successfulIndexes.has(index) ? [] : [{ index, task }],
      )
      setSuggestions(remaining.map(({ task }) => task))
      setSelected(
        remaining.flatMap(({ index }, nextIndex) =>
          failedIndexes.includes(index) ? [nextIndex] : [],
        ),
      )
      showToast(
        `Added ${createdCount} task${createdCount === 1 ? '' : 's'}.`,
        'success',
      )
    }

    setError(
      createdCount > 0
        ? `Added ${createdCount} task(s). Some could not be saved; try again.`
        : 'Could not save the selected tasks. Please try again.',
    )
  }

  const isPending = breakdown.isPending || createTask.isPending || isSaving
  const selectedTitles = selected
    .map((index) => suggestions[index]?.trim() ?? '')
    .filter((title) => title.length > 0 && title.length <= 200)

  return (
    <section
      aria-labelledby="ai-task-heading"
      className="relative isolate overflow-hidden rounded-2xl border border-indigo-400/20 bg-gray-900 shadow-xl shadow-black/20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl"
      />
      <div className="relative p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"
              />
              <path
                strokeLinecap="round"
                d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-300">
                AI task planner
              </span>
              <span className="rounded-full border border-gray-700 bg-gray-800/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-400">
                Assistant
              </span>
            </div>
            <h2
              id="ai-task-heading"
              className="text-lg font-semibold tracking-tight text-white sm:text-xl"
            >
              Turn a goal into a clear plan
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-400">
              Describe what you want to accomplish. Review and edit the suggested
              tasks before adding them to your list.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleGenerate}
          className="rounded-xl border border-gray-700/80 bg-gray-950/60 p-2 shadow-inner shadow-black/20 transition-colors focus-within:border-indigo-500/60"
        >
          <label className="sr-only" htmlFor="ai-task-goal">
            Describe your goal
          </label>
          <textarea
            id="ai-task-goal"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            maxLength={500}
            required
            rows={2}
            placeholder="e.g. Prepare for my biology exam next week"
            className="min-h-20 w-full resize-y bg-transparent px-3 py-2 text-sm leading-6 text-white placeholder-gray-500 outline-none disabled:opacity-60"
            disabled={isPending}
          />
          <div className="flex flex-col gap-2 border-t border-gray-800 px-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Be specific for more useful suggestions.
              <span className="ml-2 tabular-nums text-gray-600">
                {goal.length}/500
              </span>
            </p>
            <Button
              type="submit"
              disabled={!goal.trim() || goal.length > 500 || isPending}
              className="justify-center sm:min-w-36"
            >
              {breakdown.isPending ? (
                <>
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 0 1 8-8V1C5.9 1 1 5.9 1 12h3Zm2.3 5.7A8 8 0 0 1 4 12H1c0 3 1.2 5.7 3.3 7.7l2-2Z"
                    />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 5v14m7-7H5"
                    />
                  </svg>
                  Suggest tasks
                </>
              )}
            </Button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-200"
          >
            <svg
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-11.5a.75.75 0 0 0-1.5 0v4a.75.75 0 0 0 1.5 0v-4ZM10 14a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"
                clipRule="evenodd"
              />
            </svg>
            <p>{error}</p>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="mt-6 border-t border-gray-800 pt-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Suggested tasks
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Select the tasks you want and edit anything before saving.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={handleSaveSelected}
                disabled={selectedTitles.length === 0 || isPending}
                className="justify-center !px-3 !py-2 text-xs"
              >
                {isSaving ? (
                  'Saving...'
                ) : (
                  <>
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m5 12 4 4L19 6"
                      />
                    </svg>
                    Add selected ({selectedTitles.length})
                  </>
                )}
              </Button>
            </div>

            <ul className="flex flex-col gap-2">
              {suggestions.map((suggestion, index) => {
                const isSelected = selected.includes(index)

                return (
                  <li
                    key={`${index}-${suggestion}`}
                    className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                      isSelected
                        ? 'border-indigo-500/40 bg-indigo-500/[0.07]'
                        : 'border-gray-800 bg-gray-950/30 hover:border-gray-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelected(index)}
                      aria-label={`Select suggestion ${index + 1}`}
                      className="h-4 w-4 shrink-0 cursor-pointer accent-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                      disabled={isPending}
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums ${
                        isSelected
                          ? 'bg-indigo-500/15 text-indigo-300'
                          : 'bg-gray-800 text-gray-500'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={suggestion}
                      maxLength={200}
                      aria-label={`Edit suggested task ${index + 1}`}
                      onChange={(event) =>
                        setSuggestions((current) =>
                          current.map((task, taskIndex) =>
                            taskIndex === index ? event.target.value : task,
                          ),
                        )
                      }
                      className="min-w-0 flex-1 bg-transparent py-1 text-sm text-gray-200 outline-none placeholder:text-gray-600 focus:text-white"
                      disabled={isPending}
                    />
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 text-xs text-gray-600">
              AI suggestions are drafts. You can edit them before adding.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
