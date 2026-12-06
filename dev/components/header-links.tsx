'use client';
import { CopyButton } from '../../src';
import { GitHubIcon, NpmIcon } from '../lib/icons';

const INSTALL_CMD = 'npm i @agentage/components';

const EXTERNAL_LINKS = [
  { href: 'https://www.npmjs.com/package/@agentage/components', label: 'npm', Icon: NpmIcon },
  { href: 'https://github.com/agentage/components', label: 'GitHub', Icon: GitHubIcon },
];

/** The npm and GitHub links, shared by the SPA header and the shell actions; `install` adds the command box. */
export const HeaderLinks = ({ install = false }: { install?: boolean }) => (
  <div className={install ? 'contents' : 'flex h-8 flex-nowrap items-center gap-x-3'}>
    {install && (
      <div className="hidden items-center gap-1 rounded-md border border-border bg-sidebar py-1 pl-3 pr-1 xl:flex">
        <code className="whitespace-nowrap font-mono text-xs text-muted-foreground">
          {INSTALL_CMD}
        </code>
        <CopyButton
          text={INSTALL_CMD}
          iconOnly
          size="icon-sm"
          variant="ghost"
          label="Copy install command"
        />
      </div>
    )}
    {EXTERNAL_LINKS.map(({ href, label, Icon }) => (
      <a
        key={href}
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={label}
        title={label}
        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Icon />
      </a>
    ))}
  </div>
);
