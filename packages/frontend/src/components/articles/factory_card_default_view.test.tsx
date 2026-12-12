import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArticleList } from './ArticleList.js';
import { useUiStore } from '../../stores/index.js';

const mocks = vi.hoisted(() => ({ useArticlesInfiniteMock: vi.fn(), useSearchMock: vi.fn(), useKeyboardNavMock: vi.fn(), markAllReadApiMock: vi.fn(), refreshAllApiMock: vi.fn(), virtualItemsMock: vi.fn(), markReadMutate: vi.fn(), markUnreadMutate: vi.fn(), starMutate: vi.fn() }));

vi.mock('../../hooks/use-articles-infinite.js', () => ({ useArticlesInfinite: (...args: unknown[]) => mocks.useArticlesInfiniteMock(...args) }));
vi.mock('../../hooks/use-search.js', () => ({ useSearch: (...args: unknown[]) => mocks.useSearchMock(...args) }));
vi.mock('../../hooks/use-articles.js', () => ({ useMarkRead: () => ({ mutate: mocks.markReadMutate }), useMarkUnread: () => ({ mutate: mocks.markUnreadMutate }), useStarArticle: () => ({ mutate: mocks.starMutate }) }));
vi.mock('../../hooks/use-keyboard-nav.js', () => ({ useKeyboardNav: (...args: unknown[]) => mocks.useKeyboardNavMock(...args) }));
vi.mock('../../api/index.js', () => ({ articlesApi: { markAllRead: mocks.markAllReadApiMock }, feedsApi: { refreshAll: mocks.refreshAllApiMock } }));
vi.mock('@tanstack/react-virtual', () => ({ useVirtualizer: ({ count, getScrollElement, estimateSize }: { count: number; getScrollElement: () => unknown; estimateSize: () => number }) => { getScrollElement(); estimateSize(); return { getVirtualItems: () => mocks.virtualItemsMock({ count }) ?? Array.from({ length: count }, (_, index) => ({ index, start: index * 96 })), getTotalSize: () => count * 96, measureElement: vi.fn() }; } }));
vi.mock('./ArticleCard.js', () => ({ ArticleCard: ({ article, onClick, onStar, onToggleRead, isFocused }: { article: { id: string; title: string }; onClick: () => void; onStar: () => void; onToggleRead: () => void; isFocused: boolean }) => (<div data-testid={`card-${article.id}`} data-focused={String(isFocused)}><button type={'button'} onClick={onClick}>{article.title}</button><button type={'button'} onClick={onStar}>Star {article.id}</button><button type={'button'} onClick={onToggleRead}>Toggle read {article.id}</button></div>) }));
vi.mock('./ArticleMagazineItem.js', () => ({ ArticleMagazineItem: ({ article, onClick, onStar, onToggleRead, isFeatured, isFocused }: { article: { id: string; title: string }; onClick: () => void; onStar: () => void; onToggleRead: () => void; isFeatured: boolean; isFocused: boolean }) => (<div data-testid={`magazine-${article.id}`} data-featured={String(isFeatured)} data-focused={String(isFocused)}><button type={'button'} onClick={onClick}>{article.title}</button><button type={'button'} onClick={onStar}>Star magazine {article.id}</button><button type={'button'} onClick={onToggleRead}>Toggle read magazine {article.id}</button></div>) }));
vi.mock('./ArticleListItem.js', () => ({ ArticleListItem: ({ article, onClick, onStar, onToggleRead, isFocused, isSelected }: { article: { id: string; title: string }; onClick: () => void; onStar: () => void; onToggleRead: () => void; isFocused: boolean; isSelected: boolean }) => (<div data-testid={`list-item-${article.id}`} data-focused={String(isFocused)} data-selected={String(isSelected)}><button type={'button'} onClick={onClick}>{article.title}</button><button type={'button'} onClick={onStar}>Star list {article.id}</button><button type={'button'} onClick={onToggleRead}>Toggle read list {article.id}</button></div>) }));

const freshViewMode = useUiStore.getState().viewMode;

function article(overrides: Record<string, unknown> = {}) { return { id: 'article-1', title: 'Article One', isRead: false, isStarred: false, feedTitle: 'Feed', summary: 'Summary', tags: [], publishedAt: '2026-06-05T10:00:00.000Z', imageUrl: null, ...overrides }; }

function infiniteState() { return { data: { pages: [{ items: [article(), article({ id: 'article-2', title: 'Article Two', isRead: true, isStarred: true })], total: 2 }] }, isLoading: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn() }; }

function renderList() { const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); const Wrapper = ({ children }: PropsWithChildren) => (<QueryClientProvider client={client}>{children}</QueryClientProvider>); return render(<ArticleList />, { wrapper: Wrapper }); }

describe('factory Card fallback rendering in ArticleList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useArticlesInfiniteMock.mockReturnValue(infiniteState());
    mocks.useSearchMock.mockReturnValue({ data: undefined, isLoading: false });
    mocks.useKeyboardNavMock.mockReturnValue(undefined);
    mocks.markAllReadApiMock.mockResolvedValue({ marked: 2 });
    mocks.refreshAllApiMock.mockResolvedValue(undefined);
    useUiStore.setState({ viewMode: freshViewMode, selectedFeedId: null, selectedFolderId: null, selectedTagId: null, selectedArticleId: null, focusedArticleIndex: 0, searchQuery: '', isSearching: false, showStarred: false, readFilter: 'unread', articleOrder: [], toasts: [] });
  });

  it('AC1: with no saved preference (fresh Card default) articles render via ArticleCard in Card view, not List', () => {
    expect(useUiStore.getState().viewMode).toBe('card');
    renderList();
    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();
    expect(screen.getByTestId('card-article-2')).toBeInTheDocument();
    expect(screen.queryByTestId('list-item-article-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('magazine-article-1')).not.toBeInTheDocument();
  });

  it('AC2: with a saved List preference articles render in List view, not Card', () => {
    act(() => { useUiStore.getState().setViewMode('list'); });
    renderList();
    expect(screen.getByTestId('list-item-article-1')).toBeInTheDocument();
    expect(screen.getByTestId('list-item-article-2')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
  });

  it('AC2: with a saved Magazine preference articles render in Magazine view, not Card', () => {
    act(() => { useUiStore.getState().setViewMode('magazine'); });
    renderList();
    expect(screen.getByTestId('magazine-article-1')).toBeInTheDocument();
    expect(screen.getByTestId('magazine-article-2')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
  });

  it('AC3: from the Card default selecting List switches to List, Magazine switches to Magazine, then Card switches back', () => {
    expect(useUiStore.getState().viewMode).toBe('card');
    renderList();
    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();
    act(() => { useUiStore.getState().setViewMode('list'); });
    expect(screen.getByTestId('list-item-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
    act(() => { useUiStore.getState().setViewMode('magazine'); });
    expect(screen.getByTestId('magazine-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('list-item-article-1')).not.toBeInTheDocument();
    act(() => { useUiStore.getState().setViewMode('card'); });
    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('magazine-article-1')).not.toBeInTheDocument();
  });
});
