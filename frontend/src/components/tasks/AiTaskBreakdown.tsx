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
    <section className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-white">Plan with AI</h2>
        <p className="mt-1 text-sm text-gray-400">
          Describe a goal. Review the suggestions before adding them to your tasks.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="flex flex-col gap-3 sm:flex-row">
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
          className="min-h-12 flex-1 resize-y rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
          disabled={isPending}
        />
        <Button
          type="submit"
          disabled={!goal.trim() || goal.length > 500 || isPending}
          className="self-end sm:self-stretch"
        >
          {breakdown.isPending ? 'Generating...' : 'Suggest tasks'}
        </Button>
      </form>

      <p className="mt-1 text-right text-xs text-gray-500">{goal.length}/500</p>

      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      {suggestions.length > 0 && (
        <div className="mt-5 border-t border-gray-800 pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-200">
              Choose and edit the tasks to add:
            </p>
            <Button
              variant="primary"
              onClick={handleSaveSelected}
              disabled={selectedTitles.length === 0 || isPending}
              className="!px-3 !py-1.5 text-xs"
            >
              {isSaving ? 'Saving...' : `Add selected (${selectedTitles.length})`}
            </Button>
          </div>

          <ul className="flex flex-col gap-2">
            {suggestions.map((suggestion, index) => (
              <li key={`${index}-${suggestion}`} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selected.includes(index)}
                  onChange={() => toggleSelected(index)}
                  aria-label={`Select suggestion ${index + 1}`}
                  className="h-4 w-4 shrink-0 accent-indigo-500"
                  disabled={isPending}
                />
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
                  className="min-w-0 flex-1 rounded-lg border border-gray-800 bg-gray-900/70 px-3 py-2 text-sm text-gray-200 outline-none focus:border-indigo-500"
                  disabled={isPending}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
