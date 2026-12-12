import { beforeEach, describe, expect, it, vi } from 'vitest';

async function importStore() {
  vi.resetModules();
  const { useUiStore } = await import('./ui.store.js');
  return useUiStore;
}

describe('ui store view mode holdout', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('AC1: a persisted state without viewMode falls back to card', async () => {
    localStorage.setItem('lede-ui', JSON.stringify({ state: { theme: 'dark' }, version: 0 }));

    const useUiStore = await importStore();

    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC2: saved list preference survives a remount after the default card view is observed', async () => {
    let useUiStore = await importStore();
    expect(useUiStore.getState().viewMode).toBe('card');

    useUiStore.getState().setViewMode('list');
    useUiStore = await importStore();

    expect(useUiStore.getState().viewMode).toBe('list');
  });

  it('AC3: saved magazine preference survives a remount after the default card view is observed', async () => {
    let useUiStore = await importStore();
    expect(useUiStore.getState().viewMode).toBe('card');

    useUiStore.getState().setViewMode('magazine');
    useUiStore = await importStore();

    expect(useUiStore.getState().viewMode).toBe('magazine');
  });

  it('AC4: repeated selections cycle list, magazine, and card without losing the final mode', async () => {
    const useUiStore = await importStore();
    expect(useUiStore.getState().viewMode).toBe('card');

    useUiStore.getState().setViewMode('list');
    useUiStore.getState().setViewMode('list');
    expect(useUiStore.getState().viewMode).toBe('list');

    useUiStore.getState().setViewMode('magazine');
    expect(useUiStore.getState().viewMode).toBe('magazine');

    useUiStore.getState().setViewMode('card');
    useUiStore.getState().setViewMode('card');
    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC5: a selected magazine view remains after repeated remounts', async () => {
    let useUiStore = await importStore();
    expect(useUiStore.getState().viewMode).toBe('card');

    useUiStore.getState().setViewMode('magazine');

    useUiStore = await importStore();
    expect(useUiStore.getState().viewMode).toBe('magazine');

    useUiStore = await importStore();
    expect(useUiStore.getState().viewMode).toBe('magazine');
  });
});