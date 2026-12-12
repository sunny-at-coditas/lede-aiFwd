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

describe('Header settings tooltip holdout', () => {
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

  it('AC1: keeps the Settings title exact after clicking the button', () => {
    renderHeader();
    const settings = screen.getByRole('button', { name: 'Settings' });

    expect(settings).toHaveAttribute('title', 'Settings');
    fireEvent.click(settings);
    expect(settings).toHaveAttribute('title', 'Settings');
  });

  it('AC2: invokes onOpenSettings for every click', () => {
    const handlers = renderHeader();
    const settings = screen.getByRole('button', { name: 'Settings' });

    fireEvent.click(settings);
    fireEvent.click(settings);

    expect(handlers.onOpenSettings).toHaveBeenCalledTimes(2);
  });

  it('AC3: keeps the Reading Stats tooltip when only its handler is supplied', () => {
    render(<Header onOpenStats={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Reading Stats' })).toHaveAttribute('title', 'Reading Stats');
  });

  it('AC4: keeps the Morning Briefing tooltip when only its handler is supplied', () => {
    render(<Header onOpenDigest={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Morning Briefing' })).toHaveAttribute('title', 'Morning Briefing');
  });

  it('AC5: keeps the Rules tooltip when only its handler is supplied', () => {
    render(<Header onOpenRules={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Rules' })).toHaveAttribute('title', 'Rules');
  });

  it('AC6: does not add or remove tooltips on other header controls', () => {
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