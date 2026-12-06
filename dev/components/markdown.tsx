'use client';

import ReactMarkdown, { type Options as ReactMarkdownOptions } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prose, type ProseProps } from '../../src';

export type MarkdownComponents = ReactMarkdownOptions['components'];

export interface MarkdownRendererProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  children: string;
  /** Per-node renderers forwarded to react-markdown. */
  components?: MarkdownComponents;
  /** Prose size: md (default) or sm, 13 px for panes and cards. */
  size?: ProseProps['size'];
}

export const MarkdownRenderer = ({
  children,
  className,
  components,
  ...props
}: MarkdownRendererProps): React.JSX.Element => (
  <Prose className={className} data-slot="markdown-renderer" {...props}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  </Prose>
);
