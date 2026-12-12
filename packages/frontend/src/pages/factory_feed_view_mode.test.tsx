import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import type { PropsWithChildren, ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  useArticlesInfiniteMock: vi.fn(),
  useSearchMock: vi.fn(),
  useMarkReadMock: vi.fn(),
  useMarkUnreadMock: vi.fn(),
  useStarArticleMock: vi.fn(),
  useKeyboardNavMock: vi.fn(),
  markAllReadApiMock: vi.fn(),
  refreshAllApiMock: vi.fn(),
}));

vi.mock('../hooks/use-articles-infinite.js', () => ({
  useArticlesInfinite: (...args: unknown[]) => mocks.useArticlesInfiniteMock(...args),
}));

vi.mock('../hooks/use-search.js', () => ({
  useSearch: (...args: unknown[]) => mocks.useSearchMock(...args),
}));

vi.mock('../hooks/use-articles.js', () => ({
  useMarkRead: () => mocks.useMarkReadMock(),
  useMarkUnread: () => mocks.useMarkUnreadMock(),
  useStarArticle: () => mocks.useStarArticleMock(),
}));

vi.mock('../hooks/use-keyboard-nav.js', () => ({
  useKeyboardNav: (...args: unknown[]) => mocks.useKeyboardNavMock(...args),
}));

vi.mock('../api/index.js', () => ({
  articlesApi: {
    markAllRead: mocks.markAllReadApiMock,
  },
  feedsApi: {
    refreshAll: mocks.refreshAllApiMock,
  },
}));

vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({
        index,
        start: index * 96,
      })),
    getTotalSize: () => count * 96,
    measureElement: vi.fn(),
  }),
}));

vi.mock('../components/articles/ArticleCard.js', () => ({
  ArticleCard: ({
    article,
    onClick,
    onStar,
    onToggleRead,
    isFocused,
  }: {
    article: { id: string; title: string };
    onClick: () => void;
    onStar: () => void;
    onToggleRead: () => void;
    isFocused: boolean;
  }) => (
    <div data-testid={`card-${article.id}`} data-focused={String(isFocused)}>
      <button type="button" onClick={onClick}>{article.title}</button>
      <button type="button" onClick={onStar}>Star {article.id}</button>
      <button type="button" onClick={onToggleRead}>Toggle read {article.id}</button>
    </div>
  ),
}));

vi.mock('../components/articles/ArticleMagazineItem.js', () => ({
  ArticleMagazineItem: ({
    article,
    onClick,
    onStar,
    onToggleRead,
    isFeatured,
    isFocused,
  }: {
    article: { id: string; title: string };
    onClick: () => void;
    onStar: () => void;
    onToggleRead: () => void;
    isFeatured: boolean;
    isFocused: boolean;
  }) => (
    <div data-testid={`magazine-${article.id}`} data-featured={String(isFeatured)} data-focused={String(isFocused)}>
      <button type="button" onClick={onClick}>{article.title}</button>
      <button type="button" onClick={onStar}>Star magazine {article.id}</button>
      <button type="button" onClick={onToggleRead}>Toggle read magazine {article.id}</button>
    </div>
  ),
}));

vi.mock('../components/articles/ArticleListItem.js', () => ({
  ArticleListItem: ({
    article,
    onClick,
    onStar,
    onToggleRead,
    isFocused,
    isSelected,
  }: {
    article: { id: string; title: string };
    onClick: () => void;
    onStar: () => void;
    onToggleRead: () => void;
    isFocused: boolean;
    isSelected: boolean;
  }) => (
    <div data-testid={`list-item-${article.id}`} data-focused={String(isFocused)} data-selected={String(isSelected)}>
      <button type="button" onClick={onClick}>{article.title}</button>
      <button type="button" onClick={onStar}>Star list {article.id}</button>
      <button type="button" onClick={onToggleRead}>Toggle read list {article.id}</button>
    </div>
  ),
}));

vi.mock('../components/layout/Sidebar.js', () => ({
  Sidebar: (_props: { onOpenAddSources?: () => void }) => <div data-testid="sidebar" />,
}));

vi.mock('../components/articles/ArticleReader.js', () => ({
  ArticleReader: () => <div data-testid="article-reader" />,
}));

vi.mock('../hooks/use-document-title.js', () => ({
  useUnreadTitle: vi.fn(),
}));

function createClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function renderWithClient(ui: ReactElement) {
  const client = createClient();
  const Wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(ui, { wrapper: Wrapper });
}

function article(overrides: Record<string, unknown> = {}) {
  return {
    id: 'article-1',
    title: 'Article One',
    isRead: false,
    isStarred: false,
    feedTitle: 'Feed',
    summary: 'Summary',
    tags: [],
    publishedAt: '2026-06-05T10:00:00.000Z',
    imageUrl: null,
    ...overrides,
  };
}

function mutationMock() {
  return { mutate: vi.fn(), mutateAsync: vi.fn() };
}

async function importFeedPage() {
  vi.resetModules();
  const [{ FeedPage }, { useUiStore }] = await Promise.all([
    import('./FeedPage.js'),
    import('../stores/ui.store.js'),
  ]);
  return { FeedPage, useUiStore };
}

describe('FeedPage view mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mocks.useArticlesInfiniteMock.mockReturnValue({
      data: { pages: [{ items: [article()], total: 1 }] },
      isLoading: false,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    });
    mocks.useSearchMock.mockReturnValue({ data: undefined, isLoading: false });
    mocks.useMarkReadMock.mockReturnValue(mutationMock());
    mocks.useMarkUnreadMock.mockReturnValue(mutationMock());
    mocks.useStarArticleMock.mockReturnValue(mutationMock());
    mocks.useKeyboardNavMock.mockReturnValue(undefined);
    mocks.markAllReadApiMock.mockResolvedValue({ marked: 1 });
    mocks.refreshAllApiMock.mockResolvedValue(undefined);
  });

  it('AC1: with no saved viewMode, FeedPage renders the default card view', async () => {
    const { FeedPage, useUiStore } = await importFeedPage();

    expect(useUiStore.getState().viewMode).toBe('card');

    renderWithClient(<FeedPage />);

    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('list-item-article-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('magazine-article-1')).not.toBeInTheDocument();
  });

  it('AC2: a saved list view survives a remount and renders ArticleListItem', async () => {
    const first = await importFeedPage();
    expect(first.useUiStore.getState().viewMode).toBe('card');

    act(() => first.useUiStore.getState().setViewMode('list'));

    const remounted = await importFeedPage();
    expect(remounted.useUiStore.getState().viewMode).toBe('list');

    renderWithClient(<remounted.FeedPage />);

    expect(screen.getByTestId('list-item-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
  });

  it('AC3: a saved magazine view survives a remount and renders ArticleMagazineItem', async () => {
    const first = await importFeedPage();
    expect(first.useUiStore.getState().viewMode).toBe('card');

    act(() => first.useUiStore.getState().setViewMode('magazine'));

    const remounted = await importFeedPage();
    expect(remounted.useUiStore.getState().viewMode).toBe('magazine');

    renderWithClient(<remounted.FeedPage />);

    expect(screen.getByTestId('magazine-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
  });

  it('AC4: selecting List from the default Card view renders ArticleListItem', async () => {
    const { FeedPage, useUiStore } = await importFeedPage();
    expect(useUiStore.getState().viewMode).toBe('card');

    renderWithClient(<FeedPage />);
    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();

    act(() => useUiStore.getState().setViewMode('list'));

    expect(screen.getByTestId('list-item-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
  });

  it('AC4: selecting Magazine from the default Card view renders ArticleMagazineItem', async () => {
    const { FeedPage, useUiStore } = await importFeedPage();
    expect(useUiStore.getState().viewMode).toBe('card');

    renderWithClient(<FeedPage />);
    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();

    act(() => useUiStore.getState().setViewMode('magazine'));

    expect(screen.getByTestId('magazine-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('card-article-1')).not.toBeInTheDocument();
  });

  it('AC4: selecting Card after List returns to ArticleCard', async () => {
    const { FeedPage, useUiStore } = await importFeedPage();
    expect(useUiStore.getState().viewMode).toBe('card');

    renderWithClient(<FeedPage />);

    act(() => useUiStore.getState().setViewMode('list'));
    expect(screen.getByTestId('list-item-article-1')).toBeInTheDocument();

    act(() => useUiStore.getState().setViewMode('card'));

    expect(screen.getByTestId('card-article-1')).toBeInTheDocument();
    expect(screen.queryByTestId('list-item-article-1')).not.toBeInTheDocument();
  });

  it('AC5: after selecting List from default Card, a remount keeps List and its layout', async () => {
    const first = await importFeedPage();
    expect(first.useUiStore.getState().viewMode).toBe('card');

    act(() => first.useUiStore.getState().setViewMode('list'));

    const remounted = await importFeedPage();
    expect(remounted.useUiStore.getState().viewMode).toBe('list');

    renderWithClient(<remounted.FeedPage />);
    expect(screen.getByTestId('list-item-article-1')).toBeInTheDocument();
  });

  it('AC5: after selecting Magazine from default Card, a remount keeps Magazine and its layout', async () => {
    const first = await importFeedPage();
    expect(first.useUiStore.getState().viewMode).toBe('card');

    act(() => first.useUiStore.getState().setViewMode('magazine'));

    const remounted = await importFeedPage();
    expect(remounted.useUiStore.getState().viewMode).toBe('magazine');

    renderWithClient(<remounted.FeedPage />);
    expect(screen.getByTestId('magazine-article-1')).toBeInTheDocument();
  });
});