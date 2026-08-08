import { create } from "zustand";

interface CompareState {
  compareIds: string[];
  isCompareOpen: boolean;
  addTool: (id: string) => boolean;
  removeTool: (id: string) => void;
  toggleTool: (id: string) => boolean;
  clearCompare: () => void;
  setCompareOpen: (open: boolean) => void;
}

export const useCompareStore = create<CompareState>((set, get) => ({
  compareIds: [],
  isCompareOpen: false,

  addTool: (id: string) => {
    const current = get().compareIds;
    if (current.includes(id)) return true;
    if (current.length >= 3) return false;
    set({ compareIds: [...current, id] });
    return true;
  },

  removeTool: (id: string) => {
    set({ compareIds: get().compareIds.filter((item) => item !== id) });
  },

  toggleTool: (id: string) => {
    const current = get().compareIds;
    if (current.includes(id)) {
      get().removeTool(id);
      return false;
    } else {
      return get().addTool(id);
    }
  },

  clearCompare: () => {
    set({ compareIds: [] });
  },

  setCompareOpen: (open: boolean) => {
    set({ isCompareOpen: open });
  },
}));
