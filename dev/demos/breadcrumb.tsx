'use client';
import { Fragment } from 'react';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../src';
import { Block } from '../components/demo';

export const Example = () => (
  <Block caption="Links lead back up the hierarchy; the last item is the current page.">
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Dashboard</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Reports</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Quarterly summary</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </Block>
);

export const Variants = () => (
  <Block caption="The path variant shows mono segments and scrolls sideways when it is too long.">
    <Breadcrumb variant="path" className="max-w-xs">
      <BreadcrumbList>
        {['workspace', 'documents', 'release-notes', 'drafts'].map((seg) => (
          <Fragment key={seg}>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{seg}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>summary.md</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </Block>
);

const Crumbs = ({ parts, collapse }: { parts: string[]; collapse?: boolean }) => {
  const shown = collapse ? [parts[0], null, ...parts.slice(-2)] : parts;
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {shown.map((p, i) => (
          <Fragment key={p ?? 'more'}>
            {i > 0 && <BreadcrumbSeparator>/</BreadcrumbSeparator>}
            {p === null ? (
              <BreadcrumbEllipsis />
            ) : (
              <BreadcrumbItem>
                {i === shown.length - 1 ? (
                  <BreadcrumbPage>{p}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href="#">{p}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
            )}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

const LONG = ['demo', 'projects', 'agentage-platform-shell', 'desktop-layout-notes', 'regions.md'];

export const States = () => (
  <div className="space-y-5">
    <Block caption="The app shell crumbs: slash separators, a 28 px hover fill on each link, the current page in the foreground colour.">
      <Crumbs parts={['demo', 'people', 'alex.md']} />
    </Block>
    <Block caption="Too narrow: every item truncates with an ellipsis, the current page last and least; the hover fill stays whole.">
      <div className="w-64 rounded-lg border border-dashed border-border px-1">
        <Crumbs parts={LONG} />
      </div>
    </Block>
    <Block caption="Truncation from the middle: show the first and the last two, BreadcrumbEllipsis stands for the rest.">
      <Crumbs parts={LONG} collapse />
    </Block>
  </div>
);
