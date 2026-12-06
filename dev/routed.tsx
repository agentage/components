import { EmptyState } from '../src';
import { useRoute } from './lib/router';
import { CatalogIndex } from './pages/catalog-index';
import { CategoryPage } from './pages/category-page';
import { ComponentPage } from './pages/component-page';
import { HomePage } from './pages/home';
import { InstallPage } from './pages/install';
import { ThemingPage } from './pages/theming';
import { CATEGORIES, findComponent } from './registry';

const NotFound = ({ path }: { path: string }) => {
  const { inShell } = useRoute();
  return (
    <EmptyState
      title="No such page"
      description={`Nothing is routed at ${path}. Press ${inShell ? 'Ctrl K' : '⌘K'} to search, or start from the components index.`}
    />
  );
};

/** The page of the current route; the SPA shell and the extension app part both render it. */
export const Routed = () => {
  const { path } = useRoute();
  const [, root, categorySlug, componentSlug] = path.split('/');

  if (path === '/') return <HomePage />;
  if (root === 'install') return <InstallPage />;
  if (root === 'theming') return <ThemingPage />;
  if (root === 'components') {
    if (!categorySlug) return <CatalogIndex />;
    const category = CATEGORIES.find((c) => c.slug === categorySlug);
    if (!category) return <NotFound path={path} />;
    if (!componentSlug) return <CategoryPage category={category} />;
    const resolved = findComponent(categorySlug, componentSlug);
    return resolved ? <ComponentPage {...resolved} /> : <NotFound path={path} />;
  }
  return <NotFound path={path} />;
};
