import apiClient from './axios'

export async function generateTaskBreakdown(
  goal: string,
): Promise<string[]> {
  const response = await apiClient.post<{ tasks: string[] }>(
    '/ai/task-breakdown',
    { goal },
  )
  return response.data.tasks
}
