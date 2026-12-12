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

describe('Header view mode toggle order holdout', () => {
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

  it('AC1: keeps exactly three view-mode toggles in Magazine, Card, List order across rerenders', () => {
    const { rerender } = render(<Header />);

    const firstLabels = getViewModeButtons().map(displayLabel);
    expect(firstLabels).toEqual(['Magazine', 'Card', 'List']);
    expect(firstLabels).toHaveLength(3);
    expect(firstLabels.filter((label) => label === 'Magazine')).toHaveLength(1);
    expect(firstLabels.filter((label) => label === 'Card')).toHaveLength(1);
    expect(firstLabels.filter((label) => label === 'List')).toHaveLength(1);

    rerender(<Header />);
    expect(getViewModeButtons().map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);
  });

  it('AC2: does not pick up unrelated header controls and keeps an icon on every view-mode toggle', () => {
    render(<Header />);

    const buttons = getViewModeButtons();
    expect(buttons).toHaveLength(3);
    expect(buttons.map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);

    for (const button of buttons) {
      expect(button.querySelector('svg')).not.toBeNull();
    }

    expect(buttons[0]!.querySelectorAll('rect').length).toBe(3);
    expect(buttons[1]!.querySelectorAll('rect').length).toBe(4);
    expect(buttons[2]!.querySelectorAll('line').length).toBe(6);
  });

  it('AC3: repeated clicks on reordered toggles invoke the handler every time', () => {
    render(<Header />);

    const buttons = getViewModeButtons();
    expect(buttons.map(displayLabel)).toEqual(['Magazine', 'Card', 'List']);

    fireEvent.click(buttons[0]!);
    fireEvent.click(buttons[0]!);
    fireEvent.click(buttons[2]!);

    expect(setViewModeMock).toHaveBeenNthCalledWith(1, 'magazine');
    expect(setViewModeMock).toHaveBeenNthCalledWith(2, 'magazine');
    expect(setViewModeMock).toHaveBeenNthCalledWith(3, 'list');
  });

  it('AC3: selected state follows the active mode at the first and last reordered positions', () => {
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
    expect(buttons[2]!.className).not.toContain('bg-surface');

    useUiStoreMock.mockReturnValue({ ...base, viewMode: 'list' });
    rerender(<Header />);
    buttons = getViewModeButtons();
    expect(buttons[0]!.className).not.toContain('bg-surface');
    expect(buttons[2]!.className).toContain('bg-surface');
  });
});
