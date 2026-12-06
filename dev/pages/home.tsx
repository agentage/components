import { DS_VERSION } from '../lib/version';
import { Badge, Button, Kbd, StatCard } from '../../src';
import { Heading } from '../components/heading';
import { Code } from '../components/code';
import { Link, useRoute } from '../lib/router';
import { ALL_COMPONENTS, COMPONENT_CATEGORIES } from '../registry';
import { COMPONENT_PROPS } from '../generated/props';

const documented = new Set(
  ALL_COMPONENTS.flatMap(({ component }) => component.exports).filter(
    (name) => name in COMPONENT_PROPS
  )
).size;

export const HomePage = () => {
  const { inShell } = useRoute();
  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <Heading
          as="h1"
          description="OKLCH design tokens and React components, shared by every app and site in the product line."
        >
          Agentage Components
        </Heading>
        <Badge variant="secondary" className="mt-1 shrink-0 font-mono">
          v{DS_VERSION}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Components" value={ALL_COMPONENTS.length} hint="Documented pages" />
        <StatCard title="Categories" value={COMPONENT_CATEGORIES.length} hint="Browse by area" />
        <StatCard
          title="Prop tables"
          value={documented}
          hint="Generated from the sources at build time"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link to="/install">
          <Button>Get started</Button>
        </Link>
        <Link to="/components/patterns">
          <Button variant="outline">Patterns</Button>
        </Link>
        <Link to="/theming">
          <Button variant="outline">Theming</Button>
        </Link>
        <span className="text-sm text-muted-foreground">
          or press{' '}
          {inShell ? (
            <Kbd>Ctrl K</Kbd>
          ) : (
            <>
              <Kbd>⌘</Kbd> <Kbd>K</Kbd>
            </>
          )}{' '}
          to jump to any component
        </span>
      </div>

      <Code language="bash" code="npm install @agentage/components" />

      <section className="space-y-4" data-section="Categories">
        <h2 className="border-b border-border pb-2 text-lg font-semibold text-foreground">
          Categories
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {COMPONENT_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              to={`/components/${category.slug}`}
              className="rounded-lg border border-border bg-sidebar p-5 transition-colors hover:border-muted-foreground"
            >
              <p className="font-semibold text-foreground">{category.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                {category.components.length} components
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
