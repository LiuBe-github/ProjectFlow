import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { ProjectDTO, ProjectInput, TagDTO } from '@shared/types';

export function useProjects(filter?: { status?: string; tag?: string; keyword?: string }) {
  const params = new URLSearchParams();
  if (filter?.status) params.set('status', filter.status);
  if (filter?.tag) params.set('tag', filter.tag);
  if (filter?.keyword) params.set('keyword', filter.keyword);
  const qs = params.toString();
  return useQuery<ProjectDTO[]>({
    queryKey: ['projects', filter],
    queryFn: () => api.get<ProjectDTO[]>(`/projects${qs ? `?${qs}` : ''}`),
  });
}

export function useProject(id: number) {
  return useQuery<ProjectDTO>({
    queryKey: ['project', id],
    queryFn: () => api.get<ProjectDTO>(`/projects/${id}`),
    enabled: !!id,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => api.post<ProjectDTO>('/projects', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: number } & Partial<ProjectInput>) =>
      api.patch<ProjectDTO>(`/projects/${id}`, input),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['project', vars.id] });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.del(`/projects/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useTags() {
  return useQuery<TagDTO[]>({
    queryKey: ['tags'],
    queryFn: () => api.get<TagDTO[]>('/tags'),
  });
}

export function useCreateTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => api.post<TagDTO>('/tags', { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tags'] }),
  });
}

export function useDeleteTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.del(`/tags/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tags'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useMergeTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { sourceId: number; targetName: string }) =>
      api.post('/tags/merge', vars),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tags'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
