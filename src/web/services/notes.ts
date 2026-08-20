import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { NoteDTO, NoteInput } from '@shared/types';

export function useNotes(projectId: number) {
  return useQuery<NoteDTO[]>({
    queryKey: ['notes', projectId],
    queryFn: () => api.get<NoteDTO[]>(`/projects/${projectId}/notes`),
    enabled: !!projectId,
  });
}

export function useNote(projectId: number, noteId: number | null) {
  return useQuery<NoteDTO>({
    queryKey: ['note', noteId],
    queryFn: () => api.get<NoteDTO>(`/projects/${projectId}/notes/${noteId}`),
    enabled: !!noteId,
  });
}

export function useCreateNote(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NoteInput) => api.post<NoteDTO>(`/projects/${projectId}/notes`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes', projectId] }),
  });
}

export function useUpdateNote(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: number } & Partial<NoteInput>) =>
      api.patch<NoteDTO>(`/projects/${projectId}/notes/${id}`, input),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['notes', projectId] });
      qc.invalidateQueries({ queryKey: ['note', vars.id] });
    },
  });
}

export function useDeleteNote(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (noteId: number) => api.del(`/projects/${projectId}/notes/${noteId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes', projectId] }),
  });
}
