import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Header } from './Header.js';

const toggleThemeMock = vi.fn();
const toggleSidebarMock = vi.fn();
const setViewModeMock = vi.fn();
const logoutMock = vi.fn();
const apiLogoutMock = vi.fn();
const useUiStoreMock = vi.fn();
const useAuthStoreMock = vi.fn();

vi.mock('../../stores/index.js', () => ({
  useUiStore: () => useUiStoreMock(),
  useAuthStore: () => useAuthStoreMock(),
}));

vi.mock('../../api/index.js', () => ({
  authApi: {
    logout: () => apiLogoutMock(),
  },
}));

function renderHeader(overrides: Partial<Parameters<typeof Header>[0]> = {}) {
  const handlers = {
    onOpenSettings: vi.fn(),
    onOpenRules: vi.fn(),
    onOpenDigest: vi.fn(),
    onOpenStats: vi.fn(),
    onOpenKeyboardShortcuts: vi.fn(),
    ...overrides,
  };
  render(<Header {...handlers} />);
  return handlers;
}

describe('Header settings tooltip', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiLogoutMock.mockResolvedValue(undefined);
    useUiStoreMock.mockReturnValue({
      theme: 'light',
      toggleTheme: toggleThemeMock,
      toggleSidebar: toggleSidebarMock,
      viewMode: 'list',
      setViewMode: setViewModeMock,
    });
    useAuthStoreMock.mockReturnValue({
      user: { id: 'user-1', email: 'user@example.com' },
      logout: logoutMock,
    });
  });

  it('AC1: adds a native title tooltip to the Settings button', () => {
    renderHeader();

    expect(screen.getByRole('button', { name: 'Settings' })).toHaveAttribute('title', 'Settings');
  });

  it('AC2: invokes onOpenSettings when the Settings button is clicked', () => {
    const handlers = renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    expect(handlers.onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it('AC3: leaves the Reading Stats tooltip unchanged', () => {
    renderHeader();

    expect(screen.getByRole('button', { name: 'Reading Stats' })).toHaveAttribute('title', 'Reading Stats');
  });

  it('AC4: leaves the Morning Briefing tooltip unchanged', () => {
    renderHeader();

    expect(screen.getByRole('button', { name: 'Morning Briefing' })).toHaveAttribute('title', 'Morning Briefing');
  });

  it('AC5: leaves the Rules tooltip unchanged', () => {
    renderHeader();

    expect(screen.getByRole('button', { name: 'Rules' })).toHaveAttribute('title', 'Rules');
  });

  it('AC6: preserves the other header controls labels and order', () => {
    renderHeader();

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((button) => button.getAttribute('aria-label') ?? button.textContent?.trim())).toEqual([
      'Toggle sidebar',
      'list',
      'card',
      'magazine',
      'Toggle theme',
      'Reading Stats',
      'Morning Briefing',
      'Rules',
      'Settings',
      'Keyboard shortcuts',
      'Logout',
    ]);
  });

  it('AC6: preserves the other header controls click handlers', () => {
    const handlers = renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(toggleSidebarMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(toggleThemeMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'list' }));
    fireEvent.click(screen.getByRole('button', { name: 'card' }));
    fireEvent.click(screen.getByRole('button', { name: 'magazine' }));
    expect(setViewModeMock).toHaveBeenNthCalledWith(1, 'list');
    expect(setViewModeMock).toHaveBeenNthCalledWith(2, 'card');
    expect(setViewModeMock).toHaveBeenNthCalledWith(3, 'magazine');

    fireEvent.click(screen.getByRole('button', { name: 'Reading Stats' }));
    expect(handlers.onOpenStats).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Morning Briefing' }));
    expect(handlers.onOpenDigest).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Rules' }));
    expect(handlers.onOpenRules).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Keyboard shortcuts' }));
    expect(handlers.onOpenKeyboardShortcuts).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(apiLogoutMock).toHaveBeenCalledTimes(1);
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it('AC6: preserves the other header controls tooltips', () => {
    renderHeader();

    expect(screen.getByRole('button', { name: 'Reading Stats' })).toHaveAttribute('title', 'Reading Stats');
    expect(screen.getByRole('button', { name: 'Morning Briefing' })).toHaveAttribute('title', 'Morning Briefing');
    expect(screen.getByRole('button', { name: 'Rules' })).toHaveAttribute('title', 'Rules');
    expect(screen.getByRole('button', { name: 'Keyboard shortcuts' })).toHaveAttribute('title', 'Keyboard shortcuts (?)');

    expect(screen.getByRole('button', { name: 'Toggle sidebar' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'Toggle theme' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'list' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'card' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'magazine' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'Logout' })).not.toHaveAttribute('title');
  });
});