import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { LinkDTO, LinkInput } from '@shared/types';

export function useLinks(projectId: number) {
  return useQuery<LinkDTO[]>({
    queryKey: ['links', projectId],
    queryFn: () => api.get<LinkDTO[]>(`/projects/${projectId}/links`),
    enabled: !!projectId,
  });
}

export function useCreateLink(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LinkInput) => api.post<LinkDTO>(`/projects/${projectId}/links`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['links', projectId] }),
  });
}

export function useUpdateLink(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: number } & Partial<LinkInput>) =>
      api.patch<LinkDTO>(`/projects/${projectId}/links/${id}`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['links', projectId] }),
  });
}

export function useDeleteLink(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (linkId: number) => api.del(`/projects/${projectId}/links/${linkId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['links', projectId] }),
  });
}
