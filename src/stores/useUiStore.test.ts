import { beforeEach, describe, expect, it } from 'vitest';
import { useUiStore } from './useUiStore';

describe('useUiStore', () => {
  beforeEach(() => {
    useUiStore.setState({
      viewMode: 'list',
      modalSpotId: null,
      spinnerOpen: false,
      devPanelOpen: false,
    });
  });

  it('updates viewMode, modalSpotId, spinnerOpen, and toggles devPanelOpen', () => {
    useUiStore.getState().setViewMode('rankings');
    expect(useUiStore.getState().viewMode).toBe('rankings');

    useUiStore.getState().setModalSpotId('b-2');
    expect(useUiStore.getState().modalSpotId).toBe('b-2');

    useUiStore.getState().setSpinnerOpen(true);
    expect(useUiStore.getState().spinnerOpen).toBe(true);

    useUiStore.getState().toggleDevPanel();
    expect(useUiStore.getState().devPanelOpen).toBe(true);
    useUiStore.getState().toggleDevPanel();
    expect(useUiStore.getState().devPanelOpen).toBe(false);
  });
});
