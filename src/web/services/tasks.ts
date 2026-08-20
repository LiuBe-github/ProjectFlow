import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { TaskDTO, TaskInput, TaskReorderItem } from '@shared/types';

export function useTasks(projectId: number) {
  return useQuery<TaskDTO[]>({
    queryKey: ['tasks', projectId],
    queryFn: () => api.get<TaskDTO[]>(`/projects/${projectId}/tasks`),
    enabled: !!projectId,
  });
}

export function useCreateTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => api.post<TaskDTO>(`/projects/${projectId}/tasks`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', projectId] }),
  });
}

export function useUpdateTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: number } & Partial<TaskInput>) =>
      api.patch<TaskDTO>(`/projects/${projectId}/tasks/${id}`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', projectId] }),
  });
}

export function useDeleteTask(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: number) => api.del(`/projects/${projectId}/tasks/${taskId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', projectId] }),
  });
}

export function useReorderTasks(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: TaskReorderItem[]) =>
      api.patch(`/projects/${projectId}/tasks/reorder`, { items }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', projectId] }),
  });
}
