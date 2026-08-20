import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { GitStatus, GitLogResult } from '@shared/types';

export function useGitStatus(projectId: number) {
  return useQuery<GitStatus>({
    queryKey: ['gitStatus', projectId],
    queryFn: () => api.get<GitStatus>(`/projects/${projectId}/git/status`),
    enabled: !!projectId,
  });
}

export function useGitLog(projectId: number, max = 10) {
  return useQuery<GitLogResult>({
    queryKey: ['gitLog', projectId, max],
    queryFn: () => api.get<GitLogResult>(`/projects/${projectId}/git/log?max=${max}`),
    enabled: !!projectId,
  });
}

export function useGitRefresh(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<{ ok: boolean }>(`/projects/${projectId}/git/refresh`, {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['gitStatus', projectId] });
      qc.invalidateQueries({ queryKey: ['gitLog', projectId] });
    },
  });
}
