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

function getViewModeButtons(): HTMLElement[] {
  return screen.getAllByRole('button').filter((button) => {
    const label = button.getAttribute('aria-label')?.toLowerCase();
    return label === 'magazine' || label === 'card' || label === 'list';
  });
}

function displayLabel(button: HTMLElement): string {
  const label = button.getAttribute('aria-label') ?? '';
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
}

describe('Header view mode toggle order', () => {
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
      user: null,
      logout: logoutMock,
    });
  });

  it('AC1: renders view-mode toggle labels in DOM order Magazine, Card, List', () => {
    render(<Header />);

    expect(getViewModeButtons().map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);
  });

  it('AC2: keeps each existing view-mode label and icon exactly once after reorder', () => {
    render(<Header />);

    const buttons = getViewModeButtons();
    expect(buttons.map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);
    expect(new Set(buttons.map(displayLabel)).size).toBe(3);

    expect(buttons[0]!.querySelector('svg')).not.toBeNull();
    expect(buttons[0]!.querySelectorAll('rect').length).toBe(3);

    expect(buttons[1]!.querySelector('svg')).not.toBeNull();
    expect(buttons[1]!.querySelectorAll('rect').length).toBe(4);

    expect(buttons[2]!.querySelector('svg')).not.toBeNull();
    expect(buttons[2]!.querySelectorAll('line').length).toBe(6);
  });

  it('AC3: clicking each reordered toggle invokes setViewMode with its mode', () => {
    render(<Header />);

    const buttons = getViewModeButtons();
    expect(buttons.map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);

    fireEvent.click(buttons[0]!);
    expect(setViewModeMock).toHaveBeenLastCalledWith('magazine');

    fireEvent.click(buttons[1]!);
    expect(setViewModeMock).toHaveBeenLastCalledWith('card');

    fireEvent.click(buttons[2]!);
    expect(setViewModeMock).toHaveBeenLastCalledWith('list');
  });

  it('AC3: keeps the selected state on the active mode after the reorder', () => {
    const base = {
      theme: 'light',
      toggleTheme: toggleThemeMock,
      toggleSidebar: toggleSidebarMock,
      setViewMode: setViewModeMock,
    };

    useUiStoreMock.mockReturnValue({ ...base, viewMode: 'magazine' });
    const { rerender } = render(<Header />);

    let buttons = getViewModeButtons();
    expect(buttons.map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);
    expect(buttons[0]!.className).toContain('bg-surface');
    expect(buttons[1]!.className).not.toContain('bg-surface');
    expect(buttons[2]!.className).not.toContain('bg-surface');

    useUiStoreMock.mockReturnValue({ ...base, viewMode: 'card' });
    rerender(<Header />);
    buttons = getViewModeButtons();
    expect(buttons[0]!.className).not.toContain('bg-surface');
    expect(buttons[1]!.className).toContain('bg-surface');
    expect(buttons[2]!.className).not.toContain('bg-surface');

    useUiStoreMock.mockReturnValue({ ...base, viewMode: 'list' });
    rerender(<Header />);
    buttons = getViewModeButtons();
    expect(buttons[0]!.className).not.toContain('bg-surface');
    expect(buttons[1]!.className).not.toContain('bg-surface');
    expect(buttons[2]!.className).toContain('bg-surface');
  });
});
