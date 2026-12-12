import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';

async function loadFreshUiStore() { localStorage.clear(); vi.resetModules(); const mod = await import('./ui.store.js'); await mod.useUiStore.persist.rehydrate(); return mod.useUiStore; }
async function loadReloadedUiStore() { vi.resetModules(); const mod = await import('./ui.store.js'); await mod.useUiStore.persist.rehydrate(); return mod.useUiStore; }
async function loadUiStoreWithSavedViewMode(savedViewMode: 'card' | 'list' | 'magazine') { const fresh = await loadFreshUiStore(); fresh.getState().setViewMode(savedViewMode); return loadReloadedUiStore(); }
async function loadUiStoreWithRawPersisted(raw: string) { localStorage.clear(); localStorage.setItem('lede-ui', raw); vi.resetModules(); const mod = await import('./ui.store.js'); await mod.useUiStore.persist.rehydrate(); return mod.useUiStore; }

describe('factory viewMode fallback holdout edge cases', () => {
  beforeEach(() => { localStorage.clear(); });

  it('AC1: an empty persisted state object falls back to Card view', async () => {
    const useUiStore = await loadUiStoreWithRawPersisted(JSON.stringify({ state: {}, version: 0 }));
    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC1: persisted state without a viewMode field falls back to Card view', async () => {
    const useUiStore = await loadUiStoreWithRawPersisted(JSON.stringify({ state: { theme: 'dark', sidebarOpen: false }, version: 0 }));
    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC1: removing the saved preference after selecting List falls back to Card on reload', async () => {
    const fresh = await loadFreshUiStore();
    fresh.getState().setViewMode('list');
    localStorage.removeItem('lede-ui');
    const reloaded = await loadReloadedUiStore();
    expect(reloaded.getState().viewMode).toBe('card');
  });

  it('AC2: a previously saved Card preference is preserved on reload', async () => {
    const useUiStore = await loadUiStoreWithSavedViewMode('card');
    expect(useUiStore.getState().viewMode).toBe('card');
  });

  it('AC2: a previously saved List preference survives repeated reloads', async () => {
    const first = await loadUiStoreWithSavedViewMode('list');
    expect(first.getState().viewMode).toBe('list');
    const second = await loadReloadedUiStore();
    expect(second.getState().viewMode).toBe('list');
  });

  it('AC3: repeated and idempotent selection from the Card default keeps the chosen view active', async () => {
    const useUiStore = await loadFreshUiStore();
    expect(useUiStore.getState().viewMode).toBe('card');
    useUiStore.getState().setViewMode('card');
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

  it('AC5: selecting List writes the existing lede-ui persistence entry and reload retains List', async () => {
    const fresh = await loadFreshUiStore();
    fresh.getState().setViewMode('list');
    const savedRaw = localStorage.getItem('lede-ui');
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw as string) as { state: { viewMode: string } };
    expect(saved.state.viewMode).toBe('list');
    const reloaded = await loadReloadedUiStore();
    expect(reloaded.getState().viewMode).toBe('list');
  });

  it('AC4: backend and shared entry files remain present and the store keeps its frontend persistence wiring', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const repoRoot = resolve(here, '../../../..');
    expect(existsSync(resolve(repoRoot, 'packages/backend/src/routes/articles.routes.ts'))).toBe(true);
    expect(existsSync(resolve(repoRoot, 'packages/shared/src/index.ts'))).toBe(true);
    const source = readFileSync(resolve(here, 'ui.store.ts'), 'utf8');
    expect(source).toContain('lede-ui');
    expect(source).toContain('partialize');
    expect(source).not.toContain('packages/backend');
  });
});
