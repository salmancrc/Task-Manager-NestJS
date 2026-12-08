import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { TaskFilters } from '../components/tasks/TaskFilters'
import { TaskList } from '../components/tasks/TaskList'
import { Pagination } from '../components/tasks/Pagination'
import { TaskModal } from '../components/tasks/TaskModal'
import { AiTaskBreakdown } from '../components/tasks/AiTaskBreakdown'
import { useTasks } from '../hooks/useTasks'
import { useDeleteTask } from '../hooks/useDeleteTask'
import { useDeletedTasks } from '../hooks/useDeletedTasks'
import { useRestoreTask } from '../hooks/useRestoreTask'
import { useToast } from '../context/toast'
import type { Task, GetTasksParams } from '../types/task'

export function HomePage() {
  const [filters, setFilters] = useState<GetTasksParams>({
    search: '',
    status: '',
    priority: '',
    page: 1,
    limit: 10,
  })

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [showTrash, setShowTrash] = useState(false)

  const { showToast } = useToast()

  // Fetch tasks using React Query
  const { data: tasks, isLoading, isError } = useTasks(filters)
  const { data: deletedTasks, isLoading: isTrashLoading, isError: isTrashError } = useDeletedTasks(filters, showTrash)
  
  // Delete mutation
  const deleteTask = useDeleteTask()
  const restoreTask = useRestoreTask()

  const handleDelete = async (task: Task) => {
    if (!window.confirm(`Are you sure you want to delete "${task.title}"?`)) return
    
    try {
      await deleteTask.mutateAsync(task.id)
      showToast('Task deleted successfully', 'success')
      
      // If we deleted the last item on the page, go back a page
      if (tasks?.data.length === 1 && filters.page! > 1) {
        setFilters((prev) => ({ ...prev, page: prev.page! - 1 }))
      }
    } catch {
      showToast('Failed to delete task', 'error')
    }
  }

  const handleRestore = async (task: Task) => {
    try {
      await restoreTask.mutateAsync(task.id)
      showToast('Task restored successfully')
      if (deletedTasks?.data.length === 1 && filters.page! > 1) {
        setFilters((prev) => ({ ...prev, page: prev.page! - 1 }))
      }
    } catch {
      showToast('Failed to restore task', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header section with filters and New Task button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{showTrash ? 'Trash' : 'Your Tasks'}</h1>
          <p className="mt-1 text-sm text-gray-500">{showTrash ? 'Restore tasks you deleted recently.' : 'Keep your work organized and moving.'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => {
            setShowTrash((current) => !current)
            setFilters((prev) => ({ ...prev, page: 1 }))
          }}>
            {showTrash ? 'Back to tasks' : 'Trash'}
          </Button>
          {!showTrash && (
            <Button onClick={() => setIsModalOpen(true)}>
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Task
            </Button>
          )}
        </div>
      </div>

      {!showTrash && <AiTaskBreakdown />}

      {!showTrash && <TaskFilters filters={filters} onChange={setFilters} />}

      {/* Main task list */}
      <TaskList
        tasks={showTrash ? deletedTasks?.data : tasks?.data}
        isLoading={showTrash ? isTrashLoading : isLoading}
        isError={showTrash ? isTrashError : isError}
        onEdit={(task) => {
          setEditingTask(task)
          setIsModalOpen(true)
        }}
        onDelete={handleDelete}
        onRestore={showTrash ? handleRestore : undefined}
      />

      {/* Pagination controls */}
      {showTrash &&
        !isTrashLoading &&
        !isTrashError &&
        deletedTasks &&
        deletedTasks.totalPages > 0 && (
        <Pagination
          page={deletedTasks.page}
          totalPages={deletedTasks.totalPages}
          onChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        />
      )}
      {!showTrash && !isLoading && !isError && tasks && tasks.totalPages > 0 && (
        <Pagination
          page={tasks.page}
          totalPages={tasks.totalPages}
          onChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        />
      )}

      {/* Create / Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        task={editingTask}
        onClose={() => {
          setIsModalOpen(false)
          // Delay clearing the editing state slightly so the modal exit animation is smooth
          setTimeout(() => setEditingTask(null), 300)
        }}
        onSuccess={(msg) => showToast(msg, 'success')}
        onError={(msg) => showToast(msg, 'error')}
      />

    </div>
  )
}
