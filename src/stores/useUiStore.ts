import { create } from 'zustand';
import type { ViewMode } from '../types/wing';

interface UiState {
  viewMode: ViewMode;
  modalSpotId: string | null;
  spinnerOpen: boolean;
  devPanelOpen: boolean;
  setViewMode: (mode: ViewMode) => void;
  setModalSpotId: (id: string | null) => void;
  setSpinnerOpen: (open: boolean) => void;
  setDevPanelOpen: (open: boolean) => void;
  toggleDevPanel: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  viewMode: 'list',
  modalSpotId: null,
  spinnerOpen: false,
  devPanelOpen: false,
  setViewMode: (viewMode) => set({ viewMode }),
  setModalSpotId: (modalSpotId) => set({ modalSpotId }),
  setSpinnerOpen: (spinnerOpen) => set({ spinnerOpen }),
  setDevPanelOpen: (devPanelOpen) => set({ devPanelOpen }),
  toggleDevPanel: () => set((state) => ({ devPanelOpen: !state.devPanelOpen })),
}));
