'use client';

import * as React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../lib/utils';
import { LINK_IMAGE_COMPONENTS, MARKDOWN_COMPONENTS } from './markdown.parts';

const REMARK = [remarkGfm];

export interface MarkdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The markdown text. Raw HTML in it shows as text; it is never rendered. */
  children: string;
  /** sm (default): a chat answer at 13 px, 14 px headings; md: a note page at 13.5 px, 18 and 15 px headings, dense tables. */
  size?: 'sm' | 'md';
  /** render (default): images load. link: each image is a link with its alt text (or URL); nothing loads. */
  images?: 'render' | 'link';
}

const NOTE = cn(
  'gap-2.5 text-row leading-[1.6]',
  '[&_h2]:mt-3.5 [&_h2]:text-lg [&_h2]:leading-[1.35] [&_h3]:mt-2 [&_h3]:text-[15px] [&_h4]:text-row',
  '[&_:is(pre,code)]:text-xs [&_:is(td,th)]:h-[26px] [&_:is(td,th)]:py-0 [&_:is(td,th)]:pl-2.5 [&_:is(td,th)]:text-xs'
);

/**
 * A markdown answer: headings, lists, inline code, links, tables and fenced code highlighted by
 * its language. Safe to re-render with a growing string while it streams.
 */
export const Markdown = React.forwardRef<HTMLDivElement, MarkdownProps>(
  ({ children, size = 'sm', images = 'render', className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex min-w-0 flex-col gap-2 text-ui leading-[1.55] text-foreground [overflow-wrap:anywhere]',
        size === 'md' && NOTE,
        className
      )}
      data-slot="markdown"
      {...props}
    >
      <ReactMarkdown
        remarkPlugins={REMARK}
        components={images === 'link' ? LINK_IMAGE_COMPONENTS : MARKDOWN_COMPONENTS}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
);
Markdown.displayName = 'Markdown';
