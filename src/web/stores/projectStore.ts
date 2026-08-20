import { create } from 'zustand';

interface ProjectFilter {
  status?: string;
  tag?: string;
  keyword?: string;
}

interface ProjectStore {
  filter: ProjectFilter;
  setFilter: (filter: Partial<ProjectFilter>) => void;
  clearFilter: () => void;
}

export const useProjectStore = create<ProjectStore>((set) => ({
  filter: {},
  setFilter: (partial) => set((state) => ({ filter: { ...state.filter, ...partial } })),
  clearFilter: () => set({ filter: {} }),
}));