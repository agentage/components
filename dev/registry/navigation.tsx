import type { CategoryEntry } from '../registry';
import { sections } from './sections';
import * as Breadcrumb from '../demos/breadcrumb';
import * as NavList from '../demos/nav-list';
import * as NavRow from '../demos/nav-row';
import * as Outline from '../demos/outline';
import * as Page from '../demos/page';
import * as PageHeader from '../demos/page-header';
import * as SectionIndex from '../demos/section-index';
import * as Sidebar from '../demos/sidebar';
import * as TabStrip from '../demos/tab-strip';
import * as Tabs from '../demos/tabs';
import * as TreeView from '../demos/tree-view';

export const NAVIGATION: CategoryEntry = {
  slug: 'navigation',
  label: 'Navigation',
  description: 'Trees, tabs, paths and page headers.',
  components: [
    {
      slug: 'nav-list',
      name: 'NavList and NavItem',
      core: true,
      description:
        'The 30 px app shell nav row as a link or button: current, trailing meta, hover action, expand chevron, section heading.',
      exports: ['NavList', 'NavItem', 'NavHeading', 'NavSeparator'],
      parts: ['IconButton', 'DisclosureChevron'],
      demos: sections(NavList),
    },
    {
      slug: 'tree-view',
      name: 'TreeView',
      core: true,
      description:
        'A data-driven file tree (WAI-ARIA tree view): 30 or 26 px rows, 14 px a level, counts, selected and current.',
      exports: ['TreeView'],
      parts: ['DisclosureChevron'],
      demos: sections(TreeView),
    },
    {
      slug: 'nav-row',
      name: 'NavRow and NavTree',
      core: true,
      description: 'The 28 px navigation row and the keyboard tree built from it.',
      exports: ['NavTree', 'NavRow'],
      parts: ['rowVariants', 'DisclosureChevron', 'useRovingFocus'],
      demos: sections(NavRow),
    },
    {
      slug: 'sidebar',
      name: 'Sidebar',
      description: 'App shell navigation with grouped rows, header and footer.',
      exports: [
        'Sidebar',
        'SidebarHeader',
        'SidebarContent',
        'SidebarGroup',
        'SidebarGroupLabel',
        'SidebarFooter',
      ],
      parts: [],
      demos: sections(Sidebar),
    },
    {
      slug: 'tabs',
      name: 'Tabs',
      core: true,
      description: 'Two looks: `line` (38 px list, amber bar) and `pill` (28 px pills in a tray).',
      exports: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'],
      parts: ['Count'],
      demos: sections(Tabs),
    },
    {
      slug: 'tab-strip',
      name: 'TabStrip',
      core: true,
      description:
        'Closable 28 px tabs with icons: arrows and Delete, sideways scroll that keeps the active tab in view, start and end slots.',
      exports: ['TabStrip'],
      parts: ['IconButton'],
      demos: sections(TabStrip),
    },
    {
      slug: 'breadcrumb',
      name: 'Breadcrumb',
      core: true,
      description:
        'The ancestor trail ending in the current page: 28 px links with a hover fill, truncation per item or from the middle.',
      exports: [
        'Breadcrumb',
        'BreadcrumbList',
        'BreadcrumbEllipsis',
        'BreadcrumbItem',
        'BreadcrumbLink',
        'BreadcrumbPage',
        'BreadcrumbSeparator',
      ],
      parts: [],
      demos: sections(Breadcrumb),
    },
    {
      slug: 'section-index',
      name: 'SectionIndex',
      description: 'An on-page index that follows the scroll position.',
      exports: ['SectionIndex', 'useScrollSpy'],
      parts: [],
      demos: sections(SectionIndex),
    },
    {
      slug: 'outline',
      name: 'Outline',
      description:
        'The contents of a note: heading rows by level, the heading in view marked, roving focus.',
      exports: ['Outline'],
      parts: [],
      demos: sections(Outline),
    },
    {
      slug: 'page',
      name: 'Page',
      description:
        'The main area of an app: the standard padding, a scroll box or a fill layout, an optional max width and a heading slot.',
      exports: ['Page'],
      parts: [],
      demos: sections(Page),
    },
    {
      slug: 'page-header',
      name: 'PageHeader',
      description: 'Title, description, meta and actions at the top of a page.',
      exports: ['PageHeader'],
      parts: [],
      demos: sections(PageHeader),
    },
  ],
};
