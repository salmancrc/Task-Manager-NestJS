import { useMutation } from '@tanstack/react-query'
import { generateTaskBreakdown } from '../api/ai'

export function useTaskBreakdown() {
  return useMutation({
    mutationFn: generateTaskBreakdown,
  })
}
