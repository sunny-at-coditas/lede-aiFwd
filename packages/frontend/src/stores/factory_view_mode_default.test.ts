import { beforeEach, describe, expect, it, vi } from 'vitest';

async function loadFreshUiStore() {
  localStorage.clear();
  vi.resetModules();
  const mod = await import('./ui.store.js');
  await mod.useUiStore.persist.rehydrate();
  return mod.useUiStore;
}

async function loadReloadedUiStore() {
  vi.resetModules();
  const mod = await import('./ui.store.js');
  await mod.useUiStore.persist.rehydrate();
  return mod.useUiStore;
}

async function loadUiStoreWithSavedViewMode(savedViewMode: 'card' | 'list' | 'magazine') {
  const fresh = await loadFreshUiStore();
  fresh.getState().setViewMode(savedViewMode);
  return loadReloadedUiStore();
}

describe('factory viewMode fallback default (Card)', () => {
  beforeEach(() => { localStorage.clear(); });

  it('AC1: with no saved preference the fresh store defaults to Card view', async () => {
    const useUiStore = await loadFreshUiStore();
    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC2: a previously saved List preference is preserved on reload', async () => {
    const useUiStore = await loadUiStoreWithSavedViewMode('list');
    expect(useUiStore.getState().viewMode).toBe('list');
  });

  it('AC2: a previously saved Magazine preference is preserved on reload', async () => {
    const useUiStore = await loadUiStoreWithSavedViewMode('magazine');
    expect(useUiStore.getState().viewMode).toBe('magazine');
  });

  it('AC3: from the Card default selecting List, then Magazine, then Card switches the active view', async () => {
    const useUiStore = await loadFreshUiStore();
    expect(useUiStore.getState().viewMode).toBe('card');
    useUiStore.getState().setViewMode('list');
    expect(useUiStore.getState().viewMode).toBe('list');
    useUiStore.getState().setViewMode('magazine');
    expect(useUiStore.getState().viewMode).toBe('magazine');
    useUiStore.getState().setViewMode('card');
    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC5: a selected view persists under the existing lede-ui key and survives reload', async () => {
    const fresh = await loadFreshUiStore();
    expect(fresh.getState().viewMode).toBe('card');
    fresh.getState().setViewMode('magazine');
    const savedRaw = localStorage.getItem('lede-ui');
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw as string) as { state: { viewMode: string } };
    expect(saved.state.viewMode).toBe('magazine');
    const reloaded = await loadReloadedUiStore();
    expect(reloaded.getState().viewMode).toBe('magazine');
  });
});
